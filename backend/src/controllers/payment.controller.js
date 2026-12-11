import { 
  createRazorpayOrder, 
  verifyRazorpayPayment, 
  getRazorpayKeyId, 
  isRazorpayConfigured 
} from '../services/razorpay.service.js';
import User from '../models/user.model.js';
import Room from '../models/room.model.js';
import Booking from '../models/booking.model.js';
import PaymentOrder from '../models/paymentOrder.model.js';
import mongoose from 'mongoose';
import { computeStayAmount, computeExtensionAmount } from '../services/pricing.service.js';

// @desc    Get public Razorpay configuration for client checkout
// @route   GET /api/v1/payments/config
// @access  Private
export const getPaymentConfig = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        keyId: getRazorpayKeyId(),
        isConfigured: isRazorpayConfigured(),
        currency: 'INR'
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new Razorpay checkout order
// @route   POST /api/v1/payments/create-order
// @access  Private
export const createPaymentOrder = async (req, res, next) => {
  try {
    const { purpose = 'BOOKING', referenceId, metadata = {} } = req.body;

    if (!['BOOKING', 'EXTENSION'].includes(purpose)) {
      return res.status(400).json({ success: false, message: 'Unsupported payment purpose.' });
    }

    // Check mandatory resident verification before creating booking payment order
    if (purpose === 'BOOKING' && req.user?._id) {
      const user = await User.findById(req.user._id);
      if (user && user.role === 'TENANT') {
        const missing = [];
        if (!user.isPhoneVerified) missing.push('Mobile OTP Verification (WhatsApp)');
        if (user.kycStatus !== 'VERIFIED') missing.push('Government ID (Aadhaar / Passport) Verification');

        if (missing.length > 0) {
          return res.status(403).json({
            success: false,
            code: 'MANDATORY_VERIFICATION_REQUIRED',
            message: `Mandatory resident verification required before booking: ${missing.join(' and ')}. Please complete your verification to proceed.`,
            missingChecks: missing,
            verificationUrl: '/verify-identity'
          });
        }
      }
    }

    // The amount is always computed on the server from the stored room price.
    // Any `amount` sent by the client is ignored.
    let orderRecord;
    if (purpose === 'BOOKING') {
      const { roomId, checkInDate, checkOutDate } = metadata;
      if (!roomId || !mongoose.Types.ObjectId.isValid(roomId) || !checkInDate || !checkOutDate) {
        return res.status(400).json({ success: false, message: 'Room and stay dates are required.' });
      }
      const room = await Room.findById(roomId);
      if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

      let price;
      try {
        price = computeStayAmount(room, checkInDate, checkOutDate);
      } catch {
        return res.status(400).json({ success: false, message: 'Invalid stay dates or room price.' });
      }

      orderRecord = {
        purpose,
        amount: price.total,
        property: room.property,
        room: room._id,
        checkInDate: new Date(checkInDate),
        checkOutDate: new Date(checkOutDate)
      };
    } else {
      const bookingId = referenceId || metadata.bookingId;
      const { newCheckOutDate } = metadata;
      if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId) || !newCheckOutDate) {
        return res.status(400).json({ success: false, message: 'Booking and new check-out date are required.' });
      }
      const booking = await Booking.findById(bookingId).populate('room');
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      if (booking.tenant.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
      }
      if (!['CHECKED_IN', 'CONFIRMED'].includes(booking.status)) {
        return res.status(400).json({ success: false, message: 'Stay extension is only available for active or confirmed stays.' });
      }

      let ext;
      try {
        ext = computeExtensionAmount(booking.room, booking, newCheckOutDate);
      } catch {
        return res.status(400).json({ success: false, message: 'New check-out date must be later than your current check-out date.' });
      }

      orderRecord = {
        purpose,
        amount: ext.additionalAmount,
        property: booking.property,
        room: booking.room?._id,
        booking: booking._id,
        checkInDate: booking.checkInDate,
        checkOutDate: ext.targetCheckOut
      };
    }

    const receipt = `RCPT-${purpose.slice(0, 4)}-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await createRazorpayOrder({
      amount: orderRecord.amount,
      currency: 'INR',
      receipt,
      notes: {
        userId: req.user._id.toString(),
        purpose,
        referenceId: (orderRecord.booking || orderRecord.room || '').toString()
      }
    });

    await PaymentOrder.create({
      ...orderRecord,
      orderId: order.id,
      user: req.user._id,
      currency: 'INR',
      isSimulated: !!order.isSimulated
    });

    res.status(200).json({
      success: true,
      data: { ...order, amountInr: orderRecord.amount }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/v1/payments/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and Payment ID are required for verification.'
      });
    }

    const isValid = verifyRazorpayPayment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid cryptographic signature.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment signature verified successfully.',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id
      }
    });
  } catch (error) {
    next(error);
  }
};
