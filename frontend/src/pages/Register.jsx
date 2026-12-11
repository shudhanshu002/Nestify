import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/client';
import { AuthContext } from '../context/AuthContext';
import { 
  User, ShieldCheck, Mail, Lock, UserPlus, 
  Loader2, Eye, EyeOff, CheckCircle2, AlertCircle, 
  KeyRound, ArrowLeft, RefreshCw 
} from 'lucide-react';
import Logo from '../components/Logo';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';
import { checkPasswordStrength } from '../utils/passwordValidator';

const Register = () => {
  const [step, setStep] = useState('FORM'); // 'FORM' | 'OTP'
  const [role, setRole] = useState('TENANT');
  const [formData, setFormData] = useState({ 
    firstName: '', 
    lastName: '', 
    email: '', 
    password: '',
    confirmPassword: ''
  });
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { setUser, refreshWishlist } = useContext(AuthContext);
  const navigate = useNavigate();
  const passwordStrength = checkPasswordStrength(formData.password);

  // Resend Countdown Timer
  useEffect(() => {
    let interval = null;
    if (step === 'OTP' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Step 1: Send Registration OTP to Email
  const handleInitiateRegistration = async (e) => {
    e.preventDefault();
    setError('');

    if (!passwordStrength.isValid) {
      setError('Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special character.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreeTerms) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/auth/send-register-otp', {
        email: formData.email.trim(),
        firstName: formData.firstName.trim()
      });


      setStep('OTP');
      setResendTimer(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch verification code. Please check your email.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Resend OTP
  const handleResendOTP = async () => {
    if (resendTimer > 0 || resending) return;
    setResending(true);
    setError('');
    try {
      const { data } = await API.post('/auth/resend-register-otp', {
        email: formData.email.trim(),
        firstName: formData.firstName.trim()
      });


      setResendTimer(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
  };

  // Step 3: Verify OTP and finalize Account Creation
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', { 
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role,
        otp: otp.trim()
      });

      // Auto sign-in if token is returned
      if (data.token) {
        localStorage.setItem('token', data.token);
        setUser(data.user || data);
        refreshWishlist && refreshWishlist();
        navigate(role === 'OWNER' ? '/owner/dashboard' : '/');
      } else {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please check your code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSuccess = (userData) => {
    setUser(userData);
    refreshWishlist && refreshWishlist();
    navigate(userData.role === 'OWNER' ? '/owner/dashboard' : '/');
  };

  return (
    <div className="flex min-h-[90vh] items-center justify-center px-4 py-8 sm:py-12 text-ink">
      <div className="w-full max-w-xl space-y-6 bg-surface p-7 sm:p-9 rounded-2xl shadow-[var(--shadow-card)] border border-line text-ink relative overflow-hidden">
        
        {/* Brand Header */}
        <div className="text-center relative z-10 flex flex-col items-center">
          <div className="mb-3">
            <Logo size="lg" />
          </div>
          <h2 className="text-2xl font-bold text-ink tracking-tight">
            {step === 'FORM' ? 'Create your Nestify account' : 'Email Verification'}
          </h2>
          <p className="mt-1 text-ink-muted text-xs sm:text-sm">
            {step === 'FORM' 
              ? 'Zero brokerage, verified residences, and escrow move-in protection' 
              : 'Verify your email to secure your account'}
          </p>
        </div>

        {step === 'FORM' ? (
          <>
            {/* Role Selector Cards */}
            <div className="grid grid-cols-2 gap-2.5 p-1.5 bg-subtle rounded-xl ">
              <button 
                type="button"
                onClick={() => setRole('TENANT')}
                className={`flex flex-col items-center sm:flex-row sm:items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  role === 'TENANT' 
                    ? 'bg-brand text-white shadow-sm' 
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <User size={17} />
                <span>I'm a Resident</span>
              </button>
              
              <button 
                type="button"
                onClick={() => setRole('OWNER')}
                className={`flex flex-col items-center sm:flex-row sm:items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  role === 'OWNER' 
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm' 
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <ShieldCheck size={17} />
                <span>I'm a Property Owner</span>
              </button>
            </div>

            {/* Social Authentication: Google */}
            <div className="space-y-2">
              <SocialAuthButtons 
                role={role}
                onSuccess={handleSocialSuccess}
                onError={(msg) => setError(msg)}
              />
            </div>

            {/* Divider */}
            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-line"></span>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-surface px-3 text-ink-muted font-medium">
                  Or register with email
                </span>
              </div>
            </div>

            {/* Error Notification Banner */}
            {error && (
              <div className="p-3.5 bg-red-50 text-red-600 rounded-xl text-xs sm:text-sm border border-red-200 font-medium flex items-start gap-2.5 animate-in fade-in">
                <AlertCircle size={16} className="text-brand shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleInitiateRegistration} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-soft ml-0.5 block">
                  First Name
                </label>
                <input 
                  type="text"
                  required 
                  value={formData.firstName}
                  className="w-full rounded-xl bg-subtle border border-line py-2.5 px-3.5 text-sm text-ink placeholder-ink-faint focus:ring-1 focus:ring-brand focus:border-brand outline-none" 
                  placeholder="First name" 
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-soft ml-0.5 block">
                  Last Name
                </label>
                <input 
                  type="text"
                  required 
                  value={formData.lastName}
                  className="w-full rounded-xl bg-subtle border border-line py-2.5 px-3.5 text-sm text-ink placeholder-ink-faint focus:ring-1 focus:ring-brand focus:border-brand outline-none" 
                  placeholder="Last name" 
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} 
                />
              </div>

              <div className="col-span-1 sm:col-span-2 space-y-1.5">
                <label className="text-xs font-medium text-ink-soft ml-0.5 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 text-ink-muted" size={16} />
                  <input 
                    type="email" 
                    required 
                    value={formData.email}
                    className="w-full rounded-xl bg-subtle border border-line py-2.5 pl-10 pr-4 text-sm text-ink placeholder-ink-faint focus:ring-1 focus:ring-brand focus:border-brand outline-none" 
                    placeholder="name@company.com" 
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-soft ml-0.5 block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 text-ink-muted" size={16} />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    required 
                    value={formData.password}
                    className="w-full rounded-xl bg-subtle border border-line py-2.5 pl-10 pr-10 text-sm text-ink placeholder-ink-faint focus:ring-1 focus:ring-brand focus:border-brand outline-none" 
                    placeholder="••••••••" 
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-ink-muted hover:text-ink transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-soft ml-0.5 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 text-ink-muted" size={16} />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    required 
                    value={formData.confirmPassword}
                    className="w-full rounded-xl bg-subtle border border-line py-2.5 pl-10 pr-4 text-sm text-ink placeholder-ink-faint focus:ring-1 focus:ring-brand focus:border-brand outline-none" 
                    placeholder="••••••••" 
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} 
                  />
                </div>
              </div>

              {/* Password Requirements Checklist */}
              {formData.password && (
                <div className="col-span-1 sm:col-span-2 p-3 bg-subtle rounded-xl space-y-1.5 animate-in fade-in">
                  <div className="text-[11px] font-semibold uppercase text-ink-muted tracking-wider">
                    Password Requirements (Min 8 Characters)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {passwordStrength.rules.map((rule, idx) => (
                      <div 
                        key={idx} 
                        className={`flex items-center gap-1.5 text-xs transition-colors ${
                          rule.met ? 'text-green-600 font-medium' : 'text-ink-faint'
                        }`}
                      >
                        {rule.met ? (
                          <CheckCircle2 size={13} className="text-green-600 shrink-0" />
                        ) : (
                          <div className="w-3 h-3 rounded-full border border-line shrink-0"></div>
                        )}
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Terms Agreement Checkbox */}
              <div className="col-span-1 sm:col-span-2 px-1 pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-ink-soft font-medium select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-line bg-subtle text-primary focus:ring-primary accent-primary cursor-pointer shrink-0"
                  />
                  <span>
                    I agree to the <Link to="/help" className="text-primary hover:underline">Terms of Service</Link>, Resident Grievance Policy, and Escrow Move-in Guarantee.
                  </span>
                </label>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className={`col-span-1 sm:col-span-2 py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 text-white cursor-pointer ${
                  role === 'OWNER' 
                    ? 'bg-emerald-600 hover:bg-emerald-500' 
                    : 'btn-executive'
                }`}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />}
                <span>Verify Email & Continue</span>
              </button>
            </form>
          </>
        ) : (
          /* STEP 2: EMAIL OTP VERIFICATION SCREEN */
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <button
                type="button"
                onClick={() => {
                  setStep('FORM');
                  setError('');
                }}
                className="flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition cursor-pointer"
              >
                <ArrowLeft size={15} /> Edit Details
              </button>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-subtle text-ink-soft ">
                Step 2 of 2
              </span>
            </div>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-brand/10 border border-brand/30 flex items-center justify-center text-brand mx-auto">
                <KeyRound size={24} />
              </div>
              <h3 className="text-xl font-bold text-ink">
                Verify Your Email
              </h3>
              <p className="text-xs text-ink-muted max-w-sm mx-auto leading-relaxed">
                We sent a 6-digit verification code to:
                <br />
                <span className="text-ink font-semibold text-sm">{formData.email}</span>
              </p>
            </div>

            {/* Error Notification Banner in OTP Step */}
            {error && (
              <div className="p-3.5 bg-red-50 text-red-600 rounded-xl text-xs sm:text-sm border border-red-200 font-medium flex items-start gap-2.5 animate-in fade-in">
                <AlertCircle size={16} className="text-brand shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOTP} className="space-y-5">
              <div className="space-y-2 text-center">
                <label className="text-xs font-medium text-ink-muted">
                  Enter 6-Digit Verification Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={otp}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setOtp(val);
                  }}
                  className="w-full text-center tracking-[0.4em] sm:tracking-[0.6em] font-mono font-semibold text-2xl sm:text-3xl rounded-xl bg-subtle border border-line-strong focus:border-brand focus:ring-1 focus:ring-brand py-3.5 text-ink outline-none transition"
                  placeholder="••••••"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-ink-muted px-1">
                <span>Didn't receive the email?</span>
                {resendTimer > 0 ? (
                  <span className="font-medium text-ink-faint tabular-nums">Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resending}
                    className="text-brand font-medium hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={12} className={resending ? "animate-spin" : ""} />
                    <span>Resend Code</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  role === 'OWNER' 
                    ? 'bg-emerald-600 hover:bg-emerald-500' 
                    : 'btn-executive'
                }`}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                <span>Verify & Create {role === 'OWNER' ? 'Owner' : 'Resident'} Account</span>
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-xs sm:text-sm text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-brand font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
