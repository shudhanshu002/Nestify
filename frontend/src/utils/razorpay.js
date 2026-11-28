/**
 * Utility to load the official Razorpay Checkout SDK dynamically
 */
export const loadRazorpaySDK = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('Failed to load Razorpay Checkout script from CDN.');
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

/**
 * Triggers Razorpay Checkout modal with automatic fallback handling
 * @param {Object} options
 * @param {Object} options.order - Order object returned by /payments/create-order
 * @param {Object} options.user - Current authenticated user
 * @param {string} [options.name='Nestify Co-Living']
 * @param {string} [options.description='Room Booking Payment']
 * @param {Function} options.onSuccess - Callback with { razorpay_payment_id, razorpay_order_id, razorpay_signature }
 * @param {Function} [options.onDismiss]
 * @param {Function} [options.onError]
 */
export const launchRazorpayCheckout = async ({
  order,
  user,
  name = 'Nestify Co-Living',
  description = 'Room Booking Payment',
  onSuccess,
  onDismiss,
  onError
}) => {
  if (!order || !order.id) {
    throw new Error('Invalid Razorpay order details.');
  }

  // 1. If in simulated mode (e.g. no live Razorpay API keys in .env yet)
  if (order.isSimulated || order.id.startsWith('order_mock_')) {
    const mockPaymentId = `pay_mock_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
    const mockSignature = `sig_mock_${Date.now().toString(36)}`;
    
    // Simulate brief network delay for authentic gateway feel
    await new Promise(r => setTimeout(r, 600));

    if (onSuccess) {
      onSuccess({
        razorpay_payment_id: mockPaymentId,
        razorpay_order_id: order.id,
        razorpay_signature: mockSignature,
        isSimulated: true
      });
    }
    return;
  }

  // 2. Load official Razorpay Checkout script
  const isLoaded = await loadRazorpaySDK();
  if (!isLoaded || !window.Razorpay) {
    const error = new Error('Razorpay payment gateway could not be loaded. Please check your network connection.');
    if (onError) onError(error);
    else throw error;
    return;
  }

  const razorpayOptions = {
    key: order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: order.amount,
    currency: order.currency || 'INR',
    name,
    description,
    order_id: order.id,
    prefill: {
      name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Resident',
      email: user?.email || '',
      contact: user?.phone || ''
    },
    theme: {
      color: '#E50914' // Nestify Brand Red
    },
    modal: {
      ondismiss: () => {
        if (onDismiss) onDismiss();
      }
    },
    handler: function (response) {
      if (onSuccess) onSuccess(response);
    }
  };

  const rzp = new window.Razorpay(razorpayOptions);
  rzp.on('payment.failed', function (response) {
    if (onError) onError(response.error);
  });
  rzp.open();
};
