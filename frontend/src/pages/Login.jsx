import { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Mail, Lock, Loader2, LogIn, Eye, EyeOff 
} from 'lucide-react';
import Logo from '../components/Logo';
import SocialAuthButtons from '../components/auth/SocialAuthButtons';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login, setUser, refreshWishlist } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await login(formData.email.trim(), formData.password);
      navigate(user.role === 'OWNER' ? '/owner/dashboard' : from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialSuccess = (userData) => {
    setUser(userData);
    refreshWishlist && refreshWishlist();
    navigate(userData.role === 'OWNER' ? '/owner/dashboard' : from, { replace: true });
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-8 sm:py-12 text-white">
      <div className="w-full max-w-md space-y-6 bg-[#15181E] p-7 sm:p-9 rounded-2xl shadow-2xl border border-white/[0.08] text-white relative overflow-hidden">
        
        {/* Brand Header */}
        <div className="text-center relative z-10 flex flex-col items-center">
          <div className="mb-3">
            <Logo size="lg" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Sign in to Nestify
          </h2>
          <p className="mt-1 text-gray-400 text-xs sm:text-sm">
            Manage your leases, escrow stays, and requests
          </p>
        </div>

        {/* Direct Social Authentication: Google */}
        <div className="space-y-2">
          <SocialAuthButtons 
            role="TENANT"
            onSuccess={handleSocialSuccess}
            onError={(msg) => setError(msg)}
          />
        </div>

        {/* Divider */}
        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/[0.08]"></span>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-[#15181E] px-3 text-gray-400 font-medium">
              Or continue with email
            </span>
          </div>
        </div>

        {/* Error Notification Banner */}
        {error && (
          <div className="p-3.5 bg-red-950/40 text-red-300 rounded-xl text-xs sm:text-sm border border-red-800/40 font-medium flex items-start gap-2.5 animate-in fade-in">
            <div className="w-1.5 h-1.5 rounded-full bg-[#D91E2A] mt-1.5 shrink-0"></div>
            <span>{error}</span>
          </div>
        )}

        {/* Standard Email/Password Form */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-300 ml-0.5 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 text-gray-400" size={17} />
              <input
                type="email"
                required
                value={formData.email}
                className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-2.5 pl-10 pr-4 text-white text-sm placeholder-gray-500 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition"
                placeholder="name@company.com"
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center px-0.5">
              <label className="text-xs font-medium text-gray-300">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-xs font-medium text-[#E63946] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-gray-400" size={17} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                className="w-full rounded-xl bg-[#0E1014] border border-white/[0.1] py-2.5 pl-10 pr-11 text-white text-sm placeholder-gray-500 focus:ring-1 focus:ring-[#D91E2A] focus:border-[#D91E2A] outline-none transition"
                placeholder="••••••••"
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-gray-400 hover:text-white transition cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between px-0.5">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-white/20 bg-[#0E1014] text-[#D91E2A] focus:ring-[#D91E2A] accent-[#D91E2A] cursor-pointer"
              />
              <span>Keep me signed in</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-executive py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />}
            <span>Sign In</span>
          </button>
        </form>

        {/* Bottom Switch Link */}
        <p className="text-center text-xs sm:text-sm text-gray-400">
          New to Nestify?{' '}
          <Link to="/register" className="text-[#E63946] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
