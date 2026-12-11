import PaymentOrder from '../models/paymentOrder.model.js';
import { verifyRazorpayPayment } from './razorpay.service.js';

/**
 * Verifies a Razorpay payment and claims the matching server-created
 * PaymentOrder so it can be used exactly once.
 *
 * @param {Object} params
 * @param {string} params.userId - the authenticated user
 * @param {'BOOKING'|'EXTENSION'} params.purpose
 * @param {Object} params.payment - { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * @param {(order) => boolean} params.matches - checks the order is for this room/dates/booking
 * @returns {Promise<{ok: true, order} | {ok: false, status: number, body: Object}>}
 */
export const claimPaymentOrder = async ({ userId, purpose, payment = {}, matches }) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payment;

  if (!razorpay_order_id || !razorpay_payment_id) {
    return {
      ok: false,
      status: 402,
      body: { success: false, code: 'PAYMENT_REQUIRED', message: 'Payment is required to confirm this request.' }
    };
  }

  if (!verifyRazorpayPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature })) {
    return {
      ok: false,
      status: 400,
      body: { success: false, code: 'INVALID_PAYMENT_SIGNATURE', message: 'Invalid payment signature. Request cannot be confirmed.' }
    };
  }

  const order = await PaymentOrder.findOne({ orderId: razorpay_order_id, user: userId, purpose });
  if (!order) {
    return {
      ok: false,
      status: 400,
      body: { success: false, code: 'PAYMENT_ORDER_NOT_FOUND', message: 'Payment order not found for this account.' }
    };
  }

  if (order.status !== 'CREATED') {
    return {
      ok: false,
      status: 409,
      body: { success: false, code: 'PAYMENT_ALREADY_USED', message: 'This payment has already been used.' }
    };
  }

  if (matches && !matches(order)) {
    return {
      ok: false,
      status: 400,
      body: { success: false, code: 'PAYMENT_MISMATCH', message: 'This payment does not match the selected room or dates.' }
    };
  }

  // Atomic claim: only one request can move CREATED -> CONSUMED.
  const claimed = await PaymentOrder.findOneAndUpdate(
    { _id: order._id, status: 'CREATED' },
    { $set: { status: 'CONSUMED', consumedAt: new Date(), paymentId: razorpay_payment_id } },
    { new: true }
  );
  if (!claimed) {
    return {
      ok: false,
      status: 409,
      body: { success: false, code: 'PAYMENT_ALREADY_USED', message: 'This payment has already been used.' }
    };
  }

  return { ok: true, order: claimed };
};

/** Puts a claimed order back if the booking could not be saved afterwards. */
export const releasePaymentOrder = async (order) => {
  if (!order?._id) return;
  await PaymentOrder.updateOne(
    { _id: order._id },
    { $set: { status: 'CREATED' }, $unset: { consumedAt: 1, paymentId: 1 } }
  ).catch(() => {});
};
