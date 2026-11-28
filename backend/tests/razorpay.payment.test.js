import crypto from 'crypto';
import { 
  createRazorpayOrder, 
  verifyRazorpayPayment, 
  getRazorpayKeyId,
  isRazorpayConfigured 
} from '../src/services/razorpay.service.js';

describe('Razorpay Payment Gateway Suite', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('Order Creation & Amount Normalization', () => {
    it('should throw error if amount is 0 or negative', async () => {
      await expect(createRazorpayOrder({ amount: 0 })).rejects.toThrow('Invalid payment amount');
      await expect(createRazorpayOrder({ amount: -500 })).rejects.toThrow('Invalid payment amount');
    });

    it('should convert INR amount into paise and return order structure', async () => {
      const order = await createRazorpayOrder({ amount: 1500, currency: 'INR' });
      expect(order).toBeDefined();
      expect(order.amount).toBe(150000); // 1500 * 100 paise
      expect(order.currency).toBe('INR');
      expect(order.id).toBeDefined();
      expect(order.receipt).toBeDefined();
    });

    it('should support custom receipts and metadata notes', async () => {
      const customReceipt = 'RCPT-TEST-12345';
      const order = await createRazorpayOrder({ 
        amount: 2500.50, 
        receipt: customReceipt, 
        notes: { bookingId: 'b_123' } 
      });
      expect(order.amount).toBe(250050);
      expect(order.receipt).toBe(customReceipt);
    });
  });

  describe('Cryptographic Signature Verification', () => {
    it('should reject verification if order_id or payment_id is missing', () => {
      expect(verifyRazorpayPayment({ razorpay_order_id: '', razorpay_payment_id: 'pay_123' })).toBe(false);
      expect(verifyRazorpayPayment({ razorpay_order_id: 'order_123', razorpay_payment_id: '' })).toBe(false);
    });

    it('should verify simulated orders and mock IDs in developer sandbox mode', () => {
      const isSimValid = verifyRazorpayPayment({
        razorpay_order_id: 'order_mock_test_12345',
        razorpay_payment_id: 'pay_mock_test_67890',
        razorpay_signature: 'sig_mock_valid'
      });
      expect(isSimValid).toBe(true);
    });

    it('should cryptographically verify HMAC SHA256 signature when secret is configured', () => {
      const testSecret = 'secret_test_xyz_987654321';
      process.env.RAZORPAY_KEY_ID = 'rzp_test_key123';
      process.env.RAZORPAY_KEY_SECRET = testSecret;

      const orderId = 'order_DA28392103';
      const paymentId = 'pay_DA28392103_PAY';
      const validSignature = crypto
        .createHmac('sha256', testSecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      const isVerified = verifyRazorpayPayment({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: validSignature
      });
      expect(isVerified).toBe(true);

      const isTampered = verifyRazorpayPayment({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: 'tampered_invalid_hex_signature_3829103'
      });
      expect(isTampered).toBe(false);
    });
  });

  describe('Configuration & Key Discovery', () => {
    it('should return fallback sandbox key if not configured in environment', () => {
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      expect(isRazorpayConfigured()).toBe(false);
      expect(getRazorpayKeyId()).toBe('rzp_test_nestify_sandbox');
    });

    it('should report true when both key ID and secret are set', () => {
      process.env.RAZORPAY_KEY_ID = 'rzp_live_abc123';
      process.env.RAZORPAY_KEY_SECRET = 'secret_live_456def';
      expect(isRazorpayConfigured()).toBe(true);
      expect(getRazorpayKeyId()).toBe('rzp_live_abc123');
    });
  });
});
