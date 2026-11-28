import { 
  createRazorpayOrder, 
  verifyRazorpayPayment, 
  getRazorpayKeyId, 
  isRazorpayConfigured 
} from '../services/razorpay.service.js';
import User from '../models/user.model.js';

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
    const { amount, purpose = 'BOOKING', referenceId, metadata = {} } = req.body;

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid payment amount is required.'
      });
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

    const receipt = `RCPT-${purpose.slice(0, 4)}-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await createRazorpayOrder({
      amount: Number(amount),
      currency: 'INR',
      receipt,
      notes: {
        userId: req.user._id.toString(),
        userEmail: req.user.email,
        purpose,
        referenceId: referenceId || '',
        ...metadata
      }
    });

    res.status(200).json({
      success: true,
      data: order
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
