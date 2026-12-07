import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/client';
import { 
  Mail, Lock, KeyRound, Loader2, Eye, EyeOff, 
  CheckCircle2, AlertCircle, ArrowLeft, RefreshCw, ShieldCheck 
} from 'lucide-react';
import Logo from '../components/Logo';
import { checkPasswordStrength } from '../utils/passwordValidator';

const ForgotPassword = () => {
  const [step, setStep] = useState('EMAIL'); // 'EMAIL' | 'OTP' | 'SUCCESS'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();
  const passwordStrength = checkPasswordStrength(newPassword);

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval = null;
    if (step === 'OTP' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Step 1: Dispatch Password Reset OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/auth/forgot-password/request', { email: cleanEmail });
      setSuccessMsg(data.message || 'Verification code sent to your email.');
      setStep('OTP');
      setResendTimer(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to dispatch password reset code. Please verify the email and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (resendTimer > 0 || resending) return;
    setResending(true);
    setError('');
    try {
      const { data } = await API.post('/auth/forgot-password/resend', { email: email.trim().toLowerCase() });
      setSuccessMsg(data.message || 'A fresh verification code was sent.');
      setResendTimer(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend verification code.');
    } finally {
      setResending(false);
    }
  };

  // Step 2: Verify OTP and Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp.trim() || otp.trim().length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    if (!passwordStrength.isValid) {
      setError('Password does not satisfy all security requirements.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/auth/forgot-password/reset', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
        confirmPassword
      });

      setStep('SUCCESS');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please check your verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md bg-[#15181E] border border-white/[0.08] p-6 sm:p-8 rounded-2xl shadow-2xl relative overflow-hidden space-y-6">
        
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#D91E2A]"></div>

        {/* Brand Header */}
        <div className="text-center flex flex-col items-center">
          <div className="mb-3">
            <Logo size="lg" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {step === 'SUCCESS' ? 'Password Reset Complete' : 'Reset Password'}
          </h2>
          <p className="mt-1 text-gray-400 text-xs sm:text-sm">
            {step === 'EMAIL' && 'Enter your registered email to receive a recovery code'}
            {step === 'OTP' && `Verification code sent to ${email}`}
            {step === 'SUCCESS' && 'Your credentials have been securely updated'}
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-3.5 bg-red-950/40 text-red-300 rounded-xl text-xs sm:text-sm border border-red-800/40 font-medium flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-[#D91E2A] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Email Input Form */}
        {step === 'EMAIL' && (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300 ml-0.5 block">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 text-gray-400" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-2.5 pl-10 pr-4 text-white text-sm placeholder-gray-500 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition"
                  placeholder="name@company.com"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-executive py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <KeyRound size={18} />}
              <span>Send Verification Code</span>
            </button>

            <div className="text-center pt-2">
              <Link 
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition font-medium"
              >
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </form>
        )}

        {/* Step 2: Verification Code & Strong Password Reset Form */}
        {step === 'OTP' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            
            {/* 6-Digit OTP */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-xs font-medium text-gray-300">
                  Verification Code (OTP)
                </label>
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={resendTimer > 0 || resending}
                  className="text-xs font-medium text-[#E63946] hover:underline disabled:text-gray-500 flex items-center gap-1 cursor-pointer tabular-nums"
                >
                  <RefreshCw size={11} className={resending ? 'animate-spin' : ''} />
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                </button>
              </div>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-3 pl-10 pr-4 text-white text-base tracking-[0.35em] font-mono placeholder-gray-600 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition font-semibold"
                  placeholder="••••••"
                  autoFocus
                />
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300 ml-0.5 block">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 text-gray-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-2.5 pl-10 pr-10 text-white text-sm placeholder-gray-500 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition"
                  placeholder="Create strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-white transition cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Live Password Strength Criteria Checklist */}
            {newPassword && (
              <div className="p-3 bg-[#111116] border border-[#22222d] rounded-2xl space-y-1.5 animate-in fade-in">
                <div className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                  Password Requirements
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {passwordStrength.rules.map((rule, idx) => (
                    <div 
                      key={idx} 
                      className={`flex items-center gap-2 text-xs transition-colors ${
                        rule.met ? 'text-green-400 font-medium' : 'text-gray-500'
                      }`}
                    >
                      {rule.met ? (
                        <CheckCircle2 size={13} className="text-green-400 shrink-0" />
                      ) : (
                        <div className="w-3 h-3 rounded-full border border-gray-600 shrink-0"></div>
                      )}
                      <span>{rule.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confirm New Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-300 ml-0.5 block">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 text-gray-400" size={16} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-2.5 pl-10 pr-10 text-white text-sm placeholder-gray-500 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition"
                  placeholder="Re-enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-white transition cursor-pointer"
                  title={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-red-400 font-medium px-0.5">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !passwordStrength.isValid || newPassword !== confirmPassword}
              className="w-full btn-executive py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
              <span>Reset &amp; Save Password</span>
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setStep('EMAIL'); setError(''); }}
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition font-medium cursor-pointer"
              >
                <ArrowLeft size={14} /> Change Email
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success Screen */}
        {step === 'SUCCESS' && (
          <div className="text-center space-y-6 py-4 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 size={30} />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Password Updated</h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-xs mx-auto">
                Your password has been reset successfully. You can now sign in with your new credentials.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full btn-executive py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer"
            >
              Sign In Now
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default ForgotPassword;

