import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, AlertTriangle, CheckCircle2, 
  XCircle, ArrowRight, Lock, Mail, Phone, 
  FileCheck, X 
} from 'lucide-react';

const OwnerVerificationWarningModal = ({ 
  isOpen, 
  onClose, 
  onProceedToOnboarding, 
  user 
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isEmailVerified = !!user?.isEmailVerified;
  const isPhoneVerified = !!(user?.isPhoneVerified || (user?.phone && user.phone.length >= 10));
  const isKycVerified = user?.kycStatus === 'VERIFIED';
  const hasKycSubmitted = isKycVerified || user?.kycStatus === 'PENDING' || (user?.kycDocuments && user.kycDocuments.length > 0);

  const handleGoToVerification = () => {
    onClose();
    navigate('/verify-identity');
  };

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-[99999] overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="bg-subtle border border-amber-600/40 rounded-2xl w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient warning accent */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/15 rounded-full blur-[70px] pointer-events-none"></div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-subtle hover:bg-muted text-ink-muted hover:text-ink rounded-xl transition cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Warning Icon & Header */}
        <div className="flex items-start gap-4">
          <div className="p-3.5 bg-amber-50 border border-amber-600/50 text-amber-700 rounded-2xl shrink-0">
            <ShieldAlert size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Identity Compliance Required
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
              Account Verification Warning
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              You must verify your identity before switching to a Landlord / PG Owner account.
            </p>
          </div>
        </div>

        {/* Warning Notice Box */}
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3 text-amber-200">
          <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed">
            Under Nestify's Co-Living Security Guidelines &amp; Anti-Fraud Compliance, unverified users cannot publish PG room listings, handle guest deposits, or execute rental agreements.
          </p>
        </div>

        {/* Verification Requirements Checklist */}
        <div className="space-y-2.5">
          <span className="text-[10px] font-semibold uppercase text-ink-muted tracking-wider block">
            Verification Prerequisites for Landlords
          </span>

          {/* 1. Email Verification */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            isEmailVerified 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            <div className="flex items-center gap-2.5">
              <Mail size={15} className={isEmailVerified ? 'text-emerald-600' : 'text-red-600'} />
              <span className="font-bold">Email Address Verification</span>
            </div>
            <span className="text-[10px] font-semibold uppercase flex items-center gap-1 font-mono">
              {isEmailVerified ? (
                <><CheckCircle2 size={13} className="text-emerald-600" /> Verified</>
              ) : (
                <><XCircle size={13} className="text-red-600" /> Required</>
              )}
            </span>
          </div>

          {/* 2. Phone Verification */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            isPhoneVerified 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            <div className="flex items-center gap-2.5">
              <Phone size={15} className={isPhoneVerified ? 'text-emerald-600' : 'text-red-600'} />
              <span className="font-bold">10-Digit Mobile Number (WhatsApp / Mobile OTP)</span>
            </div>
            <span className="text-[10px] font-semibold uppercase flex items-center gap-1 font-mono">
              {isPhoneVerified ? (
                <><CheckCircle2 size={13} className="text-emerald-600" /> Verified</>
              ) : (
                <><XCircle size={13} className="text-red-600" /> Required</>
              )}
            </span>
          </div>

          {/* 3. Government Identity (KYC) */}
          <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
            hasKycSubmitted 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
              : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            <div className="flex items-center gap-2.5">
              <FileCheck size={15} className={hasKycSubmitted ? 'text-emerald-600' : 'text-red-600'} />
              <span className="font-bold">Government ID (Aadhaar / PAN / Passport)</span>
            </div>
            <span className="text-[10px] font-semibold uppercase flex items-center gap-1 font-mono">
              {hasKycSubmitted ? (
                <><CheckCircle2 size={13} className="text-emerald-600" /> Submitted</>
              ) : (
                <><XCircle size={13} className="text-red-600" /> Required</>
              )}
            </span>
          </div>
        </div>

        {/* Action Options */}
        <div className="space-y-3 pt-2 border-t border-line">
          {onProceedToOnboarding && (
            <div className="p-3.5 bg-subtle border border-amber-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  Recommended • All-in-One Setup
                </span>
                <span className="text-[10px] text-ink-muted font-mono font-bold">Fast-Track</span>
              </div>
              <p className="text-xs text-ink-soft leading-relaxed">
                Provide your Bank Details for rent payouts, PAN number for tax compliance, and upload your ID document directly to switch immediately.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToOnboarding();
                }}
                className="w-full btn-executive py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <span>Fill Onboarding Form &amp; Upload ID Directly</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          <div className="p-3.5 bg-subtle rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                Alternative • Platform Security Hub
              </span>
              <span className="text-[10px] text-ink-muted font-mono font-bold">5-Pillar KYC</span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Verify your personal account with WhatsApp OTP, Aadhaar, and Live Selfie on the trust hub first before adding banking details.
            </p>
            <button
              type="button"
              onClick={handleGoToVerification}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-ink hover:text-ink bg-subtle hover:bg-muted transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Complete Verification in Hub</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-[11px] font-bold text-ink-muted hover:text-ink-soft transition text-center cursor-pointer"
          >
            Stay as Resident for Now
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default OwnerVerificationWarningModal;

