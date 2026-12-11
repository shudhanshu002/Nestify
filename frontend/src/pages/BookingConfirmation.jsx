import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { 
  ShieldCheck, Calendar, Loader2, CheckCircle, Home, ArrowLeft, 
  AlertTriangle, RefreshCw, BookmarkCheck, ExternalLink, Sparkles,
  Smartphone, Award, Lock, ArrowRight, CheckCircle2, ShieldAlert
} from 'lucide-react';
import API from '../api/client';
import { useState, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { launchRazorpayCheckout } from '../utils/razorpay';
import { toast } from '../context/ToastContext';

const BookingConfirmation = () => {
  const { propertyId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [conflictData, setConflictData] = useState(null);
  const [verificationMissing, setVerificationMissing] = useState(null);
  const { user } = useContext(AuthContext);

  // Generate persistent idempotency key per checkout session
  const idempotencyKeyRef = useRef(
    `book_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
  );

  // Determine verification status
  const isTenant = !user?.role || user?.role === 'TENANT';
  const isPhoneVerified = !!(user?.isPhoneVerified);
  const isKycVerified = user?.kycStatus === 'VERIFIED';
  const isFullyVerified = !isTenant || (isPhoneVerified && isKycVerified);

  // Safety check for direct URL access without state
  if (!state || !state.room) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#15181E] border border-white/[0.08] flex items-center justify-center text-[#D91E2A]">
          <Calendar size={26} />
        </div>
        <p className="font-semibold text-gray-400 uppercase tracking-wider text-xs">Session Expired or Missing Details</p>
        <button 
          onClick={() => navigate(propertyId ? `/property/${propertyId}` : '/')} 
          className="bg-[#15181E] hover:bg-[#1C2028] text-white px-6 py-3 rounded-xl font-medium transition border border-white/[0.1] flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={16} /> Return to Property
        </button>
      </div>
    );
  }

  const { property, room, checkIn, checkOut, days } = state;
  const grandTotal = (room.basePrice * days) + 149;

  const handleBookingError = (err) => {
    const status = err.response?.status;
    const data = err.response?.data;
    const code = data?.code;
    const msg = data?.message || "Booking request failed.";

    if (status === 403 || code === 'MANDATORY_VERIFICATION_REQUIRED') {
      const missing = data?.missingChecks || ['Mobile Phone OTP (WhatsApp)', 'Government ID (Aadhaar / ID)'];
      setVerificationMissing({
        missingChecks: missing,
        message: msg
      });
      toast.warning(`Verification Required: ${missing.join(' and ')} must be completed before booking.`);
      document.getElementById('verification-card')?.scrollIntoView({ behavior: 'smooth' });
    } else if (status === 409 || code === 'DUAL_BOOKING_CONFLICT') {
      setConflictData({
        code: 'DUAL_BOOKING_CONFLICT',
        message: 'Dual Booking Conflict: You already have an active stay reservation for this room during these selected dates.',
        conflict: data?.conflict || null
      });
      toast.warning('Dual Booking Detected: You already have an active reservation for this room.');
    } else if (code === 'ROOM_OVERBOOKING_CONFLICT') {
      setConflictData({
        code: 'ROOM_OVERBOOKING_CONFLICT',
        message: data?.message || 'Selected room is no longer available for these dates.',
        conflict: null
      });
      toast.error('Room Unavailable: All rooms of this type are booked for these dates.');
    } else if (code === 'CONCURRENT_REQUEST_IN_FLIGHT') {
      toast.info("A duplicate booking request is currently being processed. Please wait a moment.");
    } else {
      toast.error(msg || "Unable to confirm booking. Please try again.");
    }
  };

  const handleFinalizeBooking = async () => {
    if (isProcessing) return; // Prevent double clicks

    // Proactive Pre-Check: Do not proceed to payment gateway if verification is missing
    if (!isFullyVerified) {
      const missing = [];
      if (!isPhoneVerified) missing.push('Mobile Phone Verification (WhatsApp OTP)');
      if (!isKycVerified) {
        missing.push(user?.kycStatus === 'SUBMITTED' ? 'Govt ID Approval (Pending Admin Review)' : 'Government ID (Aadhaar / Passport)');
      }
      setVerificationMissing({
        missingChecks: missing,
        message: `Mandatory verification required: ${missing.join(' and ')}. Please complete your verification to proceed.`
      });
      toast.warning(`Verification Required: Please complete ${missing.join(' and ')} before booking.`);
      document.getElementById('verification-card')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setIsProcessing(true);
    setConflictData(null);
    setVerificationMissing(null);

    try {
      // 1. Create Razorpay Payment Order on Backend
      // The server computes the amount from the room price and dates.
      const orderRes = await API.post('/payments/create-order', {
        purpose: 'BOOKING',
        metadata: {
          propertyId: property._id,
          roomId: room._id,
          checkInDate: checkIn,
          checkOutDate: checkOut
        }
      });

      const orderData = orderRes.data?.data;
      if (!orderData) {
        throw new Error('Could not initialize payment order. Please try again.');
      }

      // 2. Launch Razorpay Checkout Modal
      await launchRazorpayCheckout({
        order: orderData,
        user,
        name: 'Nestify Co-Living',
        description: `${room.roomType || 'Standard'} Room at ${property.title}`,
        onSuccess: async (paymentResponse) => {
          try {
            // 3. Confirm Booking Atomically on Backend with verified transaction signature
            await API.post('/bookings', {
              property: property._id,
              room: room._id,
              checkInDate: checkIn,
              checkOutDate: checkOut,
              idempotencyKey: idempotencyKeyRef.current,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature
            }, {
              headers: {
                'Idempotency-Key': idempotencyKeyRef.current
              }
            });

            toast.success('🎉 Booking confirmed & payment verified! Welcome to your new home.');
            navigate('/booking/success');
          } catch (bookingErr) {
            handleBookingError(bookingErr);
          } finally {
            setIsProcessing(false);
          }
        },
        onDismiss: () => {
          setIsProcessing(false);
          toast.info('Payment window closed. Your room selection remains held — click Pay & Confirm whenever you are ready.');
        },
        onError: (payErr) => {
          setIsProcessing(false);
          toast.error(payErr?.description || payErr?.message || 'Payment processing was interrupted. Please try again.');
        }
      });
    } catch (err) {
      handleBookingError(err);
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-6">
      {/* Back button */}
      <button 
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer"
      >
        <ArrowLeft size={16} /> Back to details
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr,1fr] gap-10">
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D91E2A]">
              <Sparkles size={13} /> Step 2 of 2 • Secure Checkout
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Review your stay</h1>
          </div>

          {/* CONFLICT MANAGEMENT BANNER */}
          {conflictData && (
            <div className="p-6 rounded-2xl bg-[#15181E] border border-amber-500/40 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-amber-400 shrink-0 mt-0.5" size={22} />
                <div className="space-y-1">
                  <h4 className="font-semibold text-amber-300 text-base">
                    {conflictData.code === 'DUAL_BOOKING_CONFLICT' ? 'Dual Booking Detected' : 'Booking Conflict Detected'}
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {conflictData.message}
                  </p>
                </div>
              </div>

              {conflictData.code === 'DUAL_BOOKING_CONFLICT' ? (
                <div className="flex flex-wrap gap-3 pt-2">
                  <button 
                    onClick={() => navigate('/my-bookings')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <BookmarkCheck size={14} /> View My Active Bookings
                  </button>
                  <button 
                    onClick={() => navigate(`/property/${property._id}`)}
                    className="px-4 py-2 rounded-xl bg-[#1C2028] hover:bg-[#252A34] text-white font-medium text-xs transition border border-white/[0.1] flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw size={14} /> Choose Different Dates
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3 pt-2">
                  <button 
                    onClick={() => navigate(`/property/${property._id}`)}
                    className="px-4 py-2 rounded-xl btn-executive text-white font-semibold text-xs transition flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw size={14} /> View Available Rooms
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MANDATORY RESIDENT VERIFICATION CARD */}
          {(!isFullyVerified || verificationMissing) ? (
            <div 
              id="verification-card" 
              className="p-6 rounded-2xl bg-[#15181E] border border-amber-500/35 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-200"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="text-amber-400 shrink-0 mt-0.5" size={22} />
                <div className="space-y-1">
                  <h4 className="font-semibold text-amber-300 text-base">
                    Verification Required Before Booking
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    To maintain community safety and prevent booking fraud, Nestify requires verified residents prior to checkout.
                  </p>
                </div>
              </div>

              {/* Checklist Items */}
              <div className="space-y-3 pt-1">
                {/* 1. Mobile Phone Check */}
                <div className="p-3.5 rounded-xl bg-[#0E1014] border border-white/[0.08] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Smartphone className={isPhoneVerified ? "text-emerald-400 shrink-0" : "text-amber-400 shrink-0"} size={19} />
                    <div>
                      <p className="text-xs font-semibold text-white">Mobile Phone (WhatsApp OTP)</p>
                      <p className="text-[11px] text-gray-400">
                        {isPhoneVerified 
                          ? `Verified ${user?.phone ? `(${user.phone})` : 'successfully'}` 
                          : 'Receive instant verification OTP on WhatsApp'}
                      </p>
                    </div>
                  </div>
                  {isPhoneVerified ? (
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium flex items-center gap-1 shrink-0">
                      <CheckCircle2 size={12} /> Verified
                    </span>
                  ) : (
                    <Link
                      to="/verify-identity?tab=mobile"
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center gap-1 shrink-0"
                    >
                      Verify via WhatsApp <ArrowRight size={13} />
                    </Link>
                  )}
                </div>

                {/* 2. Government ID Check */}
                <div className="p-3.5 rounded-xl bg-[#0E1014] border border-white/[0.08] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Award className={isKycVerified ? "text-emerald-400 shrink-0" : "text-amber-400 shrink-0"} size={19} />
                    <div>
                      <p className="text-xs font-semibold text-white">Government ID (Aadhaar / Passport)</p>
                      <p className="text-[11px] text-gray-400">
                        {isKycVerified 
                          ? 'ID verified and approved for all property bookings'
                          : user?.kycStatus === 'SUBMITTED'
                            ? 'Document submitted — pending quick admin review'
                            : 'Upload Aadhaar, Passport, or Voter ID for verified trust badge'}
                      </p>
                    </div>
                  </div>
                  {isKycVerified ? (
                    <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium flex items-center gap-1 shrink-0">
                      <CheckCircle2 size={12} /> Verified
                    </span>
                  ) : user?.kycStatus === 'SUBMITTED' ? (
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-medium shrink-0">
                      Pending Review
                    </span>
                  ) : (
                    <Link
                      to="/verify-identity?tab=identity"
                      className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition flex items-center gap-1 shrink-0"
                    >
                      Verify Govt ID <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#15181E] border border-emerald-500/30 flex items-center gap-3">
              <CheckCircle2 className="text-emerald-400 shrink-0" size={19} />
              <p className="text-xs text-gray-300">
                <strong className="text-emerald-400 font-semibold">Resident Verification Complete:</strong> Your mobile number and government ID are verified. You are pre-approved for instant booking.
              </p>
            </div>
          )}

          {/* STAY DETAILS CARD */}
          <div className="bg-[#15181E] p-6 sm:p-7 rounded-2xl border border-white/[0.08] shadow-xl flex flex-col sm:flex-row gap-6">
            <img 
              src={property.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'} 
              alt={property.title}
              className="w-full sm:w-40 h-40 rounded-xl object-cover border border-white/[0.08]" 
            />
            <div className="space-y-2 flex-1">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#E63946] px-2.5 py-0.5 rounded-md bg-[#D91E2A]/10 border border-[#D91E2A]/20">
                {room.roomType || 'Standard'} Room
              </span>
              <h3 className="text-2xl font-bold text-white">{property.title}</h3>
              <p className="text-gray-400 font-medium text-xs tabular-nums">
                {new Date(checkIn).toLocaleDateString()} — {new Date(checkOut).toLocaleDateString()} ({days} {days === 1 ? 'Night' : 'Nights'})
              </p>
              
              <div className="mt-4 p-3.5 bg-[#0E1014] rounded-xl border border-white/[0.06] flex gap-3 items-center">
                 <ShieldCheck className="text-emerald-400 shrink-0" size={19}/>
                 <p className="text-xs text-gray-400 leading-tight">
                   Protected by Nestify Concurrency Guard & Move-in Escrow Guarantee.
                 </p>
              </div>
            </div>
          </div>
        </div>

        {/* BILLING SIDEBAR */}
        <div className="bg-[#15181E] p-6 sm:p-8 rounded-2xl border border-white/[0.08] shadow-xl space-y-6 h-fit">
          <h4 className="font-semibold text-lg text-white">Billing Summary</h4>
          
          <div className="space-y-3.5 border-b border-white/[0.08] pb-5 text-sm">
             <div className="flex justify-between text-gray-400">
               <span>Base Rent ({days} × ₹{room.basePrice})</span>
               <span className="text-white font-semibold tabular-nums">₹{room.basePrice * days}</span>
             </div>
             <div className="flex justify-between text-gray-400">
               <span>Platform Service Fee</span>
               <span className="text-white font-semibold tabular-nums">₹149</span>
             </div>
             <div className="flex justify-between text-gray-400">
               <span>Occupancy Assurance</span>
               <span className="text-emerald-400 font-semibold">Included</span>
             </div>
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-gray-400 font-medium text-xs uppercase tracking-wider">Grand Total</span>
            <span className="text-3xl font-bold text-white tabular-nums tracking-tight">₹{grandTotal}</span>
          </div>

          {!isFullyVerified ? (
            <button 
              type="button"
              disabled={isProcessing}
              onClick={handleFinalizeBooking}
              className="w-full py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer bg-amber-500 hover:bg-amber-400 text-black"
            >
              <Lock size={16} />
              Verify to Pay & Confirm
            </button>
          ) : (
            <button 
              type="button"
              disabled={isProcessing}
              onClick={handleFinalizeBooking}
              className={`w-full py-3.5 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer ${
                isProcessing 
                  ? 'bg-[#1C2028] text-gray-400 cursor-not-allowed' 
                  : 'btn-executive text-white'
              }`}
            >
              {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
              {isProcessing ? 'Connecting Gateway...' : 'Pay & Confirm'}
            </button>
          )}

          <p className="text-[11px] text-center text-gray-500 font-medium">
            {!isFullyVerified 
              ? 'Complete WhatsApp OTP & ID verification to unlock payment' 
              : 'Zero Double-Booking Guarantee • Instant Escrow Protection'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;