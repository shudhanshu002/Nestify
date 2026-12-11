import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import axios from 'axios';

import User from '../src/models/user.model.js';
import Room from '../src/models/room.model.js';
import Booking from '../src/models/booking.model.js';
import Conversation from '../src/models/conversation.model.js';
import Message from '../src/models/message.model.js';
import PaymentOrder from '../src/models/paymentOrder.model.js';

import { createOrAccessChat } from '../src/services/chat.service.js';
import { fetchMessages, sendMessage, markAsRead } from '../src/controllers/chat.controller.js';
import { authenticateSocket } from '../src/socket.js';
import { verifyGoogleIdentity } from '../src/controllers/auth.controller.js';
import { verifyIdentity } from '../src/controllers/user.controller.js';
import { createPaymentOrder } from '../src/controllers/payment.controller.js';
import { createBooking } from '../src/controllers/booking.controller.js';
import { verifyRazorpayPayment, isRazorpayConfigured, createRazorpayOrder } from '../src/services/razorpay.service.js';
import { claimPaymentOrder } from '../src/services/paymentOrder.service.js';
import {
  computeStayAmount,
  computeExtensionAmount,
  countNights,
  BOOKING_SERVICE_FEE
} from '../src/services/pricing.service.js';

const oid = () => new mongoose.Types.ObjectId();
const mockRes = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  statusCode: 200
});

describe('Security fixes', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  // ------------------------------------------------------------------
  describe('Support chat never auto-creates an admin account', () => {
    it('throws ADMIN_NOT_FOUND and does not create a user when no admin exists', async () => {
      jest.spyOn(User, 'findOne').mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
      const createSpy = jest.spyOn(User, 'create');

      await expect(createOrAccessChat(oid(), 'ADMIN_ROLE_ID')).rejects.toThrow('ADMIN_NOT_FOUND');
      expect(createSpy).not.toHaveBeenCalled();
    });

    it('only routes support chats to an active (non-suspended) admin', async () => {
      const findOne = jest.spyOn(User, 'findOne').mockReturnValue({ sort: jest.fn().mockResolvedValue(null) });
      await expect(createOrAccessChat(oid(), 'support')).rejects.toThrow('ADMIN_NOT_FOUND');
      expect(findOne).toHaveBeenCalledWith({ role: 'ADMIN', adminSuspended: { $ne: true } });
    });
  });

  // ------------------------------------------------------------------
  describe('Chat history is only readable by participants', () => {
    it('returns 404 and no messages for a user outside the conversation', async () => {
      jest.spyOn(Conversation, 'findOne').mockResolvedValue(null);
      const findMessages = jest.spyOn(Message, 'find');
      const req = { params: { chatId: oid().toString() }, user: { _id: oid() } };
      const res = mockRes();

      await fetchMessages(req, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(404);
      expect(findMessages).not.toHaveBeenCalled();
    });

    it('scopes the conversation lookup to the requesting user', async () => {
      const userId = oid();
      const chatId = oid().toString();
      const findOne = jest.spyOn(Conversation, 'findOne').mockResolvedValue(null);

      await fetchMessages({ params: { chatId }, user: { _id: userId } }, mockRes(), jest.fn());

      expect(findOne).toHaveBeenCalledWith({ _id: chatId, participants: userId });
    });

    it('refuses to post into a conversation the sender is not part of', async () => {
      jest.spyOn(Conversation, 'findOne').mockResolvedValue(null);
      const createMsg = jest.spyOn(Message, 'create');
      const req = {
        body: { conversationId: oid().toString(), text: 'hi', status: 'READ' },
        user: { _id: oid() }
      };
      const res = mockRes();

      await sendMessage(req, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(404);
      expect(createMsg).not.toHaveBeenCalled();
    });

    it('refuses to mark another conversation as read', async () => {
      jest.spyOn(Conversation, 'findOne').mockResolvedValue(null);
      const update = jest.spyOn(Message, 'updateMany');
      const res = mockRes();

      await markAsRead({ params: { chatId: oid().toString() }, user: { _id: oid() } }, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(404);
      expect(update).not.toHaveBeenCalled();
    });
  });

  // ------------------------------------------------------------------
  describe('Socket.IO handshake authentication', () => {
    beforeEach(() => {
      process.env.JWT_SECRET = 'socket_test_secret';
    });

    it('rejects a connection without a token', async () => {
      const next = jest.fn();
      await authenticateSocket({ handshake: { auth: {} }, data: {} }, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('rejects a token signed with another secret', async () => {
      const token = jwt.sign({ id: oid().toString() }, 'wrong_secret');
      const next = jest.fn();
      await authenticateSocket({ handshake: { auth: { token } }, data: {} }, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('accepts a valid token and pins the socket to that user', async () => {
      const userId = oid();
      jest.spyOn(User, 'findById').mockReturnValue({ select: jest.fn().mockResolvedValue({ _id: userId }) });
      const token = jwt.sign({ id: userId.toString() }, 'socket_test_secret');
      const socket = { handshake: { auth: { token } }, data: {} };
      const next = jest.fn();

      await authenticateSocket(socket, next);

      expect(next).toHaveBeenCalledWith();
      expect(socket.data.userId).toBe(userId.toString());
    });

    it('rejects a valid token for a deleted user', async () => {
      jest.spyOn(User, 'findById').mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
      const token = jwt.sign({ id: oid().toString() }, 'socket_test_secret');
      const next = jest.fn();
      await authenticateSocket({ handshake: { auth: { token } }, data: {} }, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  // ------------------------------------------------------------------
  describe('Google login cannot be faked', () => {
    it('refuses Google login when CLIENT_ID_GOOGLE is not configured', async () => {
      delete process.env.CLIENT_ID_GOOGLE;
      delete process.env.GOOGLE_CLIENT_ID;
      const forged = jwt.sign({ sub: '1', email: 'victim@example.com' }, 'anything');

      await expect(verifyGoogleIdentity({ idToken: forged })).rejects.toMatchObject({ statusCode: 503 });
    });

    it('rejects an access token issued to a different Google app', async () => {
      process.env.CLIENT_ID_GOOGLE = 'our-client.apps.googleusercontent.com';
      jest.spyOn(axios, 'get').mockResolvedValue({
        data: { aud: 'other-app.apps.googleusercontent.com', azp: 'other-app', sub: '42' }
      });

      await expect(verifyGoogleIdentity({ accessToken: 'ya29.foreign' })).rejects.toMatchObject({ statusCode: 401 });
    });

    it('rejects an unverified Google email', async () => {
      process.env.CLIENT_ID_GOOGLE = 'our-client.apps.googleusercontent.com';
      jest.spyOn(axios, 'get')
        .mockResolvedValueOnce({ data: { aud: 'our-client.apps.googleusercontent.com', sub: '42' } })
        .mockResolvedValueOnce({ data: { sub: '42', email: 'a@b.com', email_verified: false } });

      await expect(verifyGoogleIdentity({ accessToken: 'ya29.ours' })).rejects.toMatchObject({ statusCode: 401 });
    });

    it('accepts an access token issued to our client', async () => {
      process.env.CLIENT_ID_GOOGLE = 'our-client.apps.googleusercontent.com';
      jest.spyOn(axios, 'get')
        .mockResolvedValueOnce({ data: { aud: 'our-client.apps.googleusercontent.com', sub: '42' } })
        .mockResolvedValueOnce({
          data: { sub: '42', email: 'Asha@Example.com', email_verified: true, given_name: 'Asha', family_name: 'K' }
        });

      const identity = await verifyGoogleIdentity({ accessToken: 'ya29.ours' });
      expect(identity).toMatchObject({ googleId: '42', email: 'asha@example.com', given_name: 'Asha' });
    });
  });

  // ------------------------------------------------------------------
  describe('KYC is reviewed by an admin, not self-approved', () => {
    const makeUser = () => ({
      _id: oid(),
      firstName: 'Riya',
      lastName: 'Shah',
      role: 'TENANT',
      kycStatus: 'NOT_SUBMITTED',
      kycDocuments: [],
      save: jest.fn().mockResolvedValue(true),
      toObject() { return { ...this }; }
    });

    it('rejects a submission with only the consent checkbox', async () => {
      const user = makeUser();
      jest.spyOn(User, 'findById').mockResolvedValue(user);
      const res = mockRes();

      await verifyIdentity({ body: { consent: true, fullName: 'Riya Shah' }, user: { _id: user._id } }, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(400);
      expect(user.kycStatus).toBe('NOT_SUBMITTED');
      expect(user.save).not.toHaveBeenCalled();
    });

    it('puts a document submission into PENDING review instead of VERIFIED', async () => {
      const user = makeUser();
      jest.spyOn(User, 'findById').mockResolvedValue(user);
      const res = mockRes();

      await verifyIdentity({
        body: { consent: true, fullName: 'Riya Shah', idNumber: '123412341234', docType: 'AADHAAR' },
        file: { path: 'https://cdn.example/kyc.png' },
        user: { _id: user._id }
      }, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(200);
      expect(user.kycStatus).toBe('PENDING');
      expect(user.kycDocuments).toHaveLength(1);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({ kycStatus: 'PENDING' })
      }));
    });
  });

  // ------------------------------------------------------------------
  describe('Server-side pricing', () => {
    it('counts nights between dates', () => {
      expect(countNights('2026-03-01', '2026-03-31')).toBe(30);
      expect(countNights('2026-03-05', '2026-03-05')).toBe(0);
    });

    it('computes the stay total from the room price plus the service fee', () => {
      const price = computeStayAmount({ basePrice: 500 }, '2026-03-01', '2026-03-04');
      expect(price.total).toBe(500 * 3 + BOOKING_SERVICE_FEE);
    });

    it('rejects zero-night stays and unpriced rooms', () => {
      expect(() => computeStayAmount({ basePrice: 500 }, '2026-03-04', '2026-03-04')).toThrow('INVALID_DATES');
      expect(() => computeStayAmount({ basePrice: 0 }, '2026-03-01', '2026-03-04')).toThrow('INVALID_ROOM_PRICE');
    });

    it('computes extension cost from the current check-out date', () => {
      const ext = computeExtensionAmount(
        { basePrice: 400 },
        { checkOutDate: new Date('2026-03-31'), totalAmount: 12000 },
        '2026-04-05'
      );
      expect(ext.additionalDays).toBe(5);
      expect(ext.additionalAmount).toBe(2000);
    });
  });

  // ------------------------------------------------------------------
  describe('Razorpay sandbox is development-only', () => {
    it('treats placeholder keys as not configured', () => {
      process.env.RAZORPAY_KEY_ID = 'your_razorpay_key_id';
      process.env.RAZORPAY_KEY_SECRET = 'your_razorpay_key_secret';
      expect(isRazorpayConfigured()).toBe(false);
    });

    it('rejects mock payments in production', () => {
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      process.env.NODE_ENV = 'production';
      expect(verifyRazorpayPayment({
        razorpay_order_id: 'order_mock_1',
        razorpay_payment_id: 'pay_mock_1',
        razorpay_signature: 'sig'
      })).toBe(false);
    });

    it('refuses to create simulated orders in production', async () => {
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      process.env.NODE_ENV = 'production';
      await expect(createRazorpayOrder({ amount: 100 })).rejects.toThrow('Payment gateway is not configured.');
    });

    it('no longer accepts any non-empty signature when keys are missing', () => {
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      process.env.NODE_ENV = 'development';
      expect(verifyRazorpayPayment({
        razorpay_order_id: 'order_real_looking',
        razorpay_payment_id: 'pay_real_looking',
        razorpay_signature: 'anything'
      })).toBe(false);
    });
  });

  // ------------------------------------------------------------------
  describe('Payment orders are server-priced and single-use', () => {
    const payment = { razorpay_order_id: 'order_mock_a', razorpay_payment_id: 'pay_mock_a', razorpay_signature: 's' };

    beforeEach(() => {
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      process.env.NODE_ENV = 'test';
    });

    it('requires a payment', async () => {
      const r = await claimPaymentOrder({ userId: oid(), purpose: 'BOOKING', payment: {} });
      expect(r).toMatchObject({ ok: false, status: 402 });
    });

    it('rejects an order the server never created for this user', async () => {
      jest.spyOn(PaymentOrder, 'findOne').mockResolvedValue(null);
      const r = await claimPaymentOrder({ userId: oid(), purpose: 'BOOKING', payment });
      expect(r).toMatchObject({ ok: false, status: 400 });
    });

    it('rejects an order already used', async () => {
      jest.spyOn(PaymentOrder, 'findOne').mockResolvedValue({ _id: oid(), status: 'CONSUMED' });
      const r = await claimPaymentOrder({ userId: oid(), purpose: 'BOOKING', payment });
      expect(r).toMatchObject({ ok: false, status: 409 });
    });

    it('rejects an order paid for a different room or dates', async () => {
      jest.spyOn(PaymentOrder, 'findOne').mockResolvedValue({ _id: oid(), status: 'CREATED' });
      const r = await claimPaymentOrder({ userId: oid(), purpose: 'BOOKING', payment, matches: () => false });
      expect(r).toMatchObject({ ok: false, status: 400 });
    });

    it('claims a matching order exactly once', async () => {
      const order = { _id: oid(), status: 'CREATED', amount: 1649 };
      jest.spyOn(PaymentOrder, 'findOne').mockResolvedValue(order);
      const update = jest.spyOn(PaymentOrder, 'findOneAndUpdate').mockResolvedValue({ ...order, status: 'CONSUMED' });

      const r = await claimPaymentOrder({ userId: oid(), purpose: 'BOOKING', payment, matches: () => true });

      expect(r.ok).toBe(true);
      expect(update).toHaveBeenCalledWith(
        { _id: order._id, status: 'CREATED' },
        expect.objectContaining({ $set: expect.objectContaining({ status: 'CONSUMED' }) }),
        { new: true }
      );
    });

    it('create-order ignores the client amount and charges the server price', async () => {
      const userId = oid();
      const roomId = oid();
      jest.spyOn(User, 'findById').mockResolvedValue({ role: 'TENANT', isPhoneVerified: true, kycStatus: 'VERIFIED' });
      jest.spyOn(Room, 'findById').mockResolvedValue({ _id: roomId, property: oid(), basePrice: 500 });
      const saveOrder = jest.spyOn(PaymentOrder, 'create').mockResolvedValue({});
      const res = mockRes();

      await createPaymentOrder({
        user: { _id: userId, email: 't@example.com' },
        body: {
          amount: 1,
          purpose: 'BOOKING',
          metadata: { roomId: roomId.toString(), checkInDate: '2026-03-01', checkOutDate: '2026-03-03' }
        }
      }, res, jest.fn());

      const expected = 500 * 2 + BOOKING_SERVICE_FEE;
      expect(saveOrder).toHaveBeenCalledWith(expect.objectContaining({ amount: expected, user: userId, purpose: 'BOOKING' }));
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({ amount: expected * 100, amountInr: expected })
      }));
    });

    it('create-order rejects unknown purposes', async () => {
      const res = mockRes();
      await createPaymentOrder({ user: { _id: oid() }, body: { amount: 10, purpose: 'TIP' } }, res, jest.fn());
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('createBooking without a payment returns 402 and saves nothing', async () => {
      const roomId = oid();
      jest.spyOn(User, 'findById').mockResolvedValue({ role: 'TENANT', isPhoneVerified: true, kycStatus: 'VERIFIED' });
      jest.spyOn(Booking, 'findOne').mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
      jest.spyOn(Booking, 'find').mockReturnValue({ select: jest.fn().mockResolvedValue([]) });
      jest.spyOn(Room, 'findById').mockReturnValue({
        populate: jest.fn().mockResolvedValue({ _id: roomId, property: oid(), totalInventory: 3, basePrice: 500 })
      });
      const create = jest.spyOn(Booking, 'create');
      const res = mockRes();

      await createBooking({
        headers: {},
        user: { _id: oid() },
        body: { room: roomId.toString(), checkInDate: '2026-03-01', checkOutDate: '2026-03-03', totalAmount: 1 }
      }, res, jest.fn());

      expect(res.status).toHaveBeenCalledWith(402);
      expect(create).not.toHaveBeenCalled();
    });
  });
});

// ----------------------------------------------------------------------
describe('Security review fixes (round 2)', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('OTP: wrong guesses are counted and the code is discarded after 5', async () => {
    const { verifyOTP, MAX_OTP_ATTEMPTS } = await import('../src/services/otp.service.js');
    const { default: Verification } = await import('../src/models/verification.model.js');
    const record = { _id: oid(), otp: '482913', attempts: MAX_OTP_ATTEMPTS - 1 };
    jest.spyOn(Verification, 'findOne').mockReturnValue({ sort: jest.fn().mockResolvedValue(record) });
    const del = jest.spyOn(Verification, 'deleteOne').mockResolvedValue({});

    await expect(verifyOTP('a@b.com', '000000', 'PASSWORD_RESET')).resolves.toBe(false);
    expect(del).toHaveBeenCalledWith({ _id: record._id });
  });

  it('OTP: a wrong guess below the limit increments attempts', async () => {
    const { verifyOTP } = await import('../src/services/otp.service.js');
    const { default: Verification } = await import('../src/models/verification.model.js');
    const record = { _id: oid(), otp: '482913', attempts: 1 };
    jest.spyOn(Verification, 'findOne').mockReturnValue({ sort: jest.fn().mockResolvedValue(record) });
    const upd = jest.spyOn(Verification, 'updateOne').mockResolvedValue({});

    await expect(verifyOTP('a@b.com', '111111', 'PASSWORD_RESET')).resolves.toBe(false);
    expect(upd).toHaveBeenCalledWith({ _id: record._id }, { $set: { attempts: 2 } });
  });

  it('OTP: the right code verifies once', async () => {
    const { verifyOTP } = await import('../src/services/otp.service.js');
    const { default: Verification } = await import('../src/models/verification.model.js');
    jest.spyOn(Verification, 'findOne').mockReturnValue({ sort: jest.fn().mockResolvedValue({ _id: oid(), otp: '482913' }) });
    jest.spyOn(Verification, 'deleteOne').mockResolvedValue({});
    await expect(verifyOTP('a@b.com', '482913', 'PASSWORD_RESET')).resolves.toBe(true);
  });

  it('visits: a visitor cannot approve their own visit', async () => {
    const { updateVisitStatus } = await import('../src/controllers/visit.controller.js');
    const { default: PropertyVisit } = await import('../src/models/visit.model.js');
    const visitor = oid();
    const visit = { owner: oid(), visitor, status: 'PENDING', save: jest.fn() };
    jest.spyOn(PropertyVisit, 'findById').mockResolvedValue(visit);
    const res = mockRes();

    await updateVisitStatus({ params: { id: oid() }, body: { status: 'APPROVED' }, user: { _id: visitor } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
    expect(visit.save).not.toHaveBeenCalled();
  });

  it('maintenance: only the ticket tenant can rate it', async () => {
    const { rateMaintenanceTicket } = await import('../src/controllers/maintenance.controller.js');
    const { default: Maintenance } = await import('../src/models/maintenance.model.js');
    const ticket = { tenant: oid(), status: 'RESOLVED', save: jest.fn() };
    jest.spyOn(Maintenance, 'findById').mockResolvedValue(ticket);
    const res = mockRes();

    await rateMaintenanceTicket({ params: { id: oid() }, body: { rating: 1 }, user: { _id: oid() } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
    expect(ticket.save).not.toHaveBeenCalled();
  });

  it('error handler never returns stack traces outside development', async () => {
    const { errorHandler } = await import('../src/middlewares/error.middleware.js');
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'staging';
    const res = mockRes();
    errorHandler(new Error('boom'), {}, res, jest.fn());
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ stack: null }));
    process.env.NODE_ENV = prev;
  });
});
