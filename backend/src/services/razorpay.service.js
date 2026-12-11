import Razorpay from 'razorpay';
import crypto from 'crypto';

/**
 * Returns whether Razorpay has been configured with live/test API keys
 */
export const isRazorpayConfigured = () => {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const secret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  // Placeholder values such as "your_razorpay_key_id" do not count as configured.
  return keyId.startsWith('rzp_') && secret.length > 0 && !secret.startsWith('your');
};

/**
 * Simulated (mock) payments are a developer convenience only. They are never
 * accepted in production, and never when real Razorpay keys are configured.
 */
export const isSandboxAllowed = () => {
  return !isRazorpayConfigured() && process.env.NODE_ENV !== 'production';
};

/**
 * Lazy-load Razorpay client instance
 */
let razorpayInstance = null;
export const getRazorpayInstance = () => {
  if (!isRazorpayConfigured()) return null;
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
  return razorpayInstance;
};

/**
 * Returns public Key ID for client checkout
 */
export const getRazorpayKeyId = () => {
  return process.env.RAZORPAY_KEY_ID || 'rzp_test_nestify_sandbox';
};

/**
 * Creates an authorized Razorpay Order
 * @param {Object} params
 * @param {number} params.amount - Amount in INR (will be converted to paise)
 * @param {string} [params.currency='INR'] - Currency code
 * @param {string} [params.receipt] - Unique internal receipt reference
 * @param {Object} [params.notes] - Custom metadata
 */
export const createRazorpayOrder = async ({ amount, currency = 'INR', receipt, notes = {} }) => {
  const amountInPaise = Math.round(Number(amount) * 100);
  if (!amountInPaise || amountInPaise <= 0) {
    throw new Error('Invalid payment amount. Amount must be greater than 0.');
  }

  const receiptRef = receipt || `rcpt_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
  const instance = getRazorpayInstance();

  if (instance) {
    // Live / Sandbox Razorpay API call
    const order = await instance.orders.create({
      amount: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: receiptRef.slice(0, 40), // Razorpay limits receipt to 40 chars
      notes
    });

    return {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      keyId: getRazorpayKeyId(),
      isSimulated: false
    };
  }

  if (!isSandboxAllowed()) {
    throw new Error('Payment gateway is not configured.');
  }

  // Developer Fallback Sandbox Mode when API keys are not yet configured in .env
  const mockOrderId = `order_mock_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
  return {
    id: mockOrderId,
    amount: amountInPaise,
    currency: currency.toUpperCase(),
    receipt: receiptRef,
    keyId: getRazorpayKeyId(),
    isSimulated: true
  };
};

/**
 * Cryptographically verifies Razorpay payment signature using HMAC SHA256
 * @param {Object} params
 * @param {string} params.razorpay_order_id
 * @param {string} params.razorpay_payment_id
 * @param {string} params.razorpay_signature
 */
export const verifyRazorpayPayment = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
  if (!razorpay_order_id || !razorpay_payment_id) {
    return false;
  }

  // If real keys are present, verify HMAC SHA256 signature
  if (isRazorpayConfigured()) {
    if (!razorpay_signature) return false;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
    const signatureBuffer = Buffer.from(razorpay_signature, 'utf-8');

    if (expectedBuffer.length !== signatureBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
  }

  // Sandbox fallback (development only): accept simulated mock orders. The
  // order itself must still exist as a server-created PaymentOrder for a
  // booking to be confirmed.
  if (
    isSandboxAllowed() &&
    razorpay_order_id.startsWith('order_mock_') &&
    razorpay_payment_id.startsWith('pay_mock_')
  ) {
    return true;
  }

  return false;
};
