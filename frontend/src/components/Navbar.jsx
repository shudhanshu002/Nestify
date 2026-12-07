import { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { 
  User, LogOut, LayoutDashboard, Home as HomeIcon, Heart, ShieldCheck, 
  HelpCircle, ChevronDown, Bell, MessageSquare, Menu, X, PlusCircle,
  FileText, BarChart3, Building2, Flame
} from 'lucide-react';
import API from '../api/client';
import Logo from './Logo';
import OwnerOnboardingModal from './modals/OwnerOnboardingModal';
import OwnerVerificationWarningModal from './modals/OwnerVerificationWarningModal';

const Navbar = () => {
  const { user, logout, wishlistIds, activeMode, toggleActiveMode, switchRole } = useContext(AuthContext);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const { isChatOpen, setIsChatOpen, socket, openChatWithAdmin } = useChat();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  // Auto-close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setMobileMenuOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Notification count logic with real-time socket
  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const { data } = await API.get('/notifications/unread-count');
        setUnreadCount(data.count || 0);
      } catch (err) { 
        console.error("Notif Fetch Error", err); 
      }
    };

    if (user) fetchNotifs();

    const handleCountEvent = (e) => {
      if (typeof e.detail === 'number') {
        setUnreadCount(e.detail);
      } else {
        fetchNotifs();
      }
    };
    window.addEventListener('notification_count_updated', handleCountEvent);

    if (!socket) {
      return () => {
        window.removeEventListener('notification_count_updated', handleCountEvent);
      };
    }

    const handleNewNotif = () => setUnreadCount(prev => prev + 1);
    const handleRefreshCount = () => fetchNotifs();

    socket.on('notification', handleNewNew => handleNewNotif());
    socket.on('unread_notification_count_changed', handleRefreshCount);

    return () => {
      window.removeEventListener('notification_count_updated', handleCountEvent);
      socket.off('notification', handleNewNotif);
      socket.off('unread_notification_count_changed', handleRefreshCount);
    };
  }, [user, socket, location.pathname]);

  const handleToggleRole = async () => {
    if (switchingRole || !user || user.role === 'ADMIN') return;
    setSwitchingRole(true);
    try {
      if (user.role === 'OWNER') {
        const res = await switchRole('TENANT');
        if (res.success) {
          navigate('/', { replace: true });
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
        return;
      }
      // Verification Warning: User must be verified before switching to Owner
      const isUserVerified = !!(
        user?.isEmailVerified && 
        (user?.isPhoneVerified || (user?.phone && user.phone.length >= 10)) && 
        (user?.kycStatus === 'VERIFIED' || user?.kycStatus === 'PENDING' || (user?.kycDocuments && user?.kycDocuments.length > 0))
      );

      if (!isUserVerified) {
        setShowWarningModal(true);
        return;
      }

      const isOwnerOnboarded = user.isOwnerOnboarded || (user.ownerDetails?.legalAgreementAccepted && user.ownerDetails?.panNumber);
      if (!isOwnerOnboarded) {
        setShowOwnerModal(true);
        return;
      }
      const nextRole = 'OWNER';
      const res = await switchRole(nextRole);
      if (res.success) {
        if (nextRole === 'OWNER') {
          navigate('/owner/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleMenuClick = () => {
    setIsOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  };

  const handleSignOut = () => {
    handleMenuClick();
    logout();
    navigate('/login');
  };

  const getInitials = () => {
    if (!user) return 'GU';
    const first = user.firstName ? user.firstName[0].toUpperCase() : '';
    const last = user.lastName ? user.lastName[0].toUpperCase() : '';
    return `${first}${last}` || 'SS';
  };

  const roleBadge = () => {
    if (!user || user.role === 'TENANT') return 'Resident';
    if (user.role === 'OWNER') return 'Partner Console';
    if (user.role === 'ADMIN') return 'Admin';
    return 'Resident';
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 left-0 right-0 z-40 px-4 md:px-10 py-3 flex items-center justify-between bg-[#0E1014]/90 backdrop-blur-md border-b border-white/[0.08] transition-all">
      {/* Left: Brand Logo & Primary Nav Tabs */}
      <div className="flex items-center gap-6 lg:gap-8">
        <Link 
          to="/" 
          onClick={handleMenuClick} 
          className="flex items-center gap-2.5 group cursor-pointer"
        >
          <Logo size="md" />
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/[0.06] text-gray-300 border border-white/[0.1] hidden sm:inline-block">
            {roleBadge()}
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-[13px] font-medium text-gray-400">
          {(!user || user.role === 'TENANT' || (user.role === 'OWNER' && activeMode === 'TENANT')) && (
            <>
              <Link 
                to="/search" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/search') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                Browse Stays
              </Link>
              <Link 
                to="/" 
                onClick={handleMenuClick}
                className={`transition-colors flex items-center gap-1.5 py-1 ${location.pathname === '/' ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                <Flame size={13} className="text-[#D91E2A]" /> Featured
              </Link>
              {user && (
                <Link 
                  to="/my-bookings" 
                  onClick={handleMenuClick}
                  className={`transition-colors py-1 ${isActive('/my-bookings') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
                >
                  My Stays
                </Link>
              )}
              {user && (
                <Link 
                  to="/profile?tab=wishlist" 
                  onClick={handleMenuClick}
                  className={`transition-colors flex items-center gap-1.5 py-1 ${location.search.includes('wishlist') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
                >
                  <span>Saved</span>
                  {wishlistIds && wishlistIds.size > 0 && (
                    <span className="text-[10px] font-semibold bg-[#D91E2A] text-white px-1.5 py-0.2 rounded-full tabular-nums">
                      {wishlistIds.size}
                    </span>
                  )}
                </Link>
              )}
              <Link 
                to="/help" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/help') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                Help Centre
              </Link>
            </>
          )}

          {user && user.role === 'OWNER' && activeMode === 'OWNER' && (
            <>
              <Link 
                to="/owner/my-properties" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/owner/my-properties') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                Portfolio
              </Link>
              <Link 
                to="/owner/dashboard" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/owner/dashboard') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                Dashboard
              </Link>
              <Link 
                to="/owner/add-property" 
                onClick={handleMenuClick}
                className={`transition-colors flex items-center gap-1.5 py-1 ${isActive('/owner/add-property') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                <PlusCircle size={14} className="text-[#D91E2A]" /> List Property
              </Link>
              <Link 
                to="/verify-identity" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/verify-identity') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                KYC & Compliance
              </Link>
            </>
          )}

          {user && user.role === 'ADMIN' && (
            <>
              <Link 
                to="/admin/dashboard" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/admin/dashboard') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                Command Console
              </Link>
              <Link 
                to="/admin/verify-users" 
                onClick={handleMenuClick}
                className={`transition-colors py-1 ${isActive('/admin/verify-users') ? 'text-white font-semibold border-b-2 border-[#D91E2A]' : 'hover:text-white'}`}
              >
                KYC Approvals
              </Link>
              <Link 
                to="/admin/dashboard?tab=deals" 
                onClick={handleMenuClick}
                className="hover:text-white transition-colors py-1"
              >
                Commercial Deals
              </Link>
            </>
          )}
        </nav>
      </div>

      {/* Right Controls: Concierge, Notifications, Avatar Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Dual-Persona Switcher Pill (Tenant <-> Owner) */}
        {user && user.role !== 'ADMIN' && (
          <button
            onClick={handleToggleRole}
            disabled={switchingRole}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition bg-[#15181E] border-white/[0.1] hover:border-white/25 text-gray-200 cursor-pointer group"
            title={user.role === 'OWNER' ? "Currently Landlord. Click to switch to Resident Mode (browse & book PGs)" : "Currently Resident. Click to switch to Landlord Mode (list PGs & manage rooms)"}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${user.role === 'OWNER' ? 'bg-emerald-400' : 'bg-[#D91E2A]'}`}></span>
            <span className="group-hover:text-white transition">
              {switchingRole ? 'Switching...' : user.role === 'OWNER' ? 'Switch to Resident' : 'Switch to Landlord'}
            </span>
          </button>
        )}

        {/* Concierge Chat Trigger */}
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="relative flex items-center gap-1.5 bg-[#15181E] border border-white/[0.1] hover:border-white/25 text-gray-200 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
          title="Open Concierge Support"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <MessageSquare className="w-3.5 h-3.5 text-gray-300" />
          <span className="hidden sm:inline">Concierge</span>
        </button>

        {/* Activity & Notifications Bell */}
        {user && (
          <button 
            onClick={() => {
              handleMenuClick();
              navigate('/notifications');
            }}
            className="relative p-2 rounded-lg bg-[#15181E] border border-white/[0.1] hover:border-white/25 text-gray-300 hover:text-white transition cursor-pointer"
            title="Activity & Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D91E2A]" />
            )}
          </button>
        )}

        {/* User Avatar & Dropdown */}
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-2 p-1 pr-2.5 rounded-lg bg-[#15181E] border border-white/[0.1] hover:border-white/25 transition cursor-pointer group"
              title={`${user.firstName} ${user.lastName} - Profile`}
            >
              {user.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.firstName}
                  className="w-7 h-7 rounded-md object-cover border border-white/10" 
                />
              ) : (
                <div className="w-7 h-7 rounded-md bg-[#D91E2A] text-white flex items-center justify-center font-semibold text-xs">
                  {getInitials()}
                </div>
              )}
              <span className="text-xs font-medium text-gray-200 hidden sm:inline max-w-[90px] truncate">
                {user.firstName}
              </span>
              <ChevronDown size={13} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-white' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className="absolute right-0 top-11 w-64 bg-[#15181E] rounded-xl shadow-2xl border border-white/[0.1] p-2 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2.5 border-b border-white/[0.08] mb-1.5 bg-[#1B1F27] rounded-lg flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#D91E2A] text-white flex items-center justify-center font-semibold text-sm shrink-0">
                    {getInitials()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white/[0.08] text-gray-300">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <Link 
                    to="/profile" 
                    onClick={handleMenuClick} 
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition group"
                  >
                    <User size={15} className="text-gray-400 group-hover:text-white" /> Profile Details
                  </Link>

                  {user.role === 'TENANT' && (
                    <>
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          handleToggleRole();
                        }}
                        disabled={switchingRole}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-amber-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Building2 size={15} className="text-amber-400" />
                          <span>{switchingRole ? 'Switching...' : 'Switch to Landlord'}</span>
                        </div>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                          Partner
                        </span>
                      </button>
                      <Link 
                        to="/my-bookings" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <HomeIcon size={15} className="text-gray-400" /> My Stays
                      </Link>
                      <Link 
                        to="/profile?tab=wishlist" 
                        onClick={handleMenuClick} 
                        className="flex items-center justify-between px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Heart size={15} className="text-gray-400 group-hover:text-white" /> Saved Stays
                        </div>
                        {wishlistIds && wishlistIds.size > 0 && (
                          <span className="text-[10px] font-semibold bg-[#D91E2A] text-white px-1.5 py-0.2 rounded-full tabular-nums">
                            {wishlistIds.size}
                          </span>
                        )}
                      </Link>
                    </>
                  )}

                  {user.role === 'OWNER' && (
                    <>
                      <button
                        onClick={() => {
                          setIsOpen(false);
                          handleToggleRole();
                        }}
                        disabled={switchingRole}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-emerald-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <HomeIcon size={15} className="text-emerald-400" />
                          <span>{switchingRole ? 'Switching...' : 'Switch to Resident'}</span>
                        </div>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                          Resident
                        </span>
                      </button>
                      <Link 
                        to="/owner/dashboard" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <LayoutDashboard size={15} className="text-gray-400" /> Owner Console
                      </Link>
                      <Link 
                        to="/my-bookings" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <HomeIcon size={15} className="text-gray-400" /> My Personal Stays
                      </Link>
                      <Link 
                        to="/verify-identity" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <ShieldCheck size={15} className="text-emerald-400" /> KYC Verification
                      </Link>
                    </>
                  )}

                  {user.role === 'ADMIN' && (
                    <>
                      <Link 
                        to="/admin/dashboard" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <BarChart3 size={15} className="text-gray-400" /> Admin Dashboard
                      </Link>
                      <Link 
                        to="/admin/verify-users" 
                        onClick={handleMenuClick} 
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                      >
                        <ShieldCheck size={15} className="text-emerald-400" /> KYC Approvals
                      </Link>
                    </>
                  )}

                  <Link 
                    to="/help" 
                    onClick={handleMenuClick} 
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition"
                  >
                    <HelpCircle size={15} /> Help Centre
                  </Link>
                </div>

                <div className="border-t border-white/[0.08] mt-1.5 pt-1.5">
                  <button 
                    onClick={handleSignOut} 
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition cursor-pointer text-left"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link 
              to="/login" 
              onClick={handleMenuClick}
              className="btn-executive text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition"
            >
              Sign In
            </Link>
          </div>
        )}

        {/* Mobile Menu Toggle Button */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[60px] left-0 right-0 bg-[#0d0d0d] border-b border-neutral-800 p-5 space-y-3 shadow-2xl z-50 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-2 text-sm font-semibold">
            {user && user.role !== 'ADMIN' && (
              <button
                onClick={() => {
                  handleMenuClick();
                  handleToggleRole();
                }}
                disabled={switchingRole}
                className="w-full text-left py-2.5 px-3 rounded-xl bg-neutral-900 border border-neutral-800 text-amber-300 font-bold text-xs flex items-center justify-between transition cursor-pointer mb-2"
              >
                <span>Profile: {user.role === 'OWNER' ? 'Landlord / Owner' : 'Resident / Tenant'}</span>
                <span className="text-[10px] bg-neutral-800 px-2 py-0.5 rounded text-white border border-neutral-700">
                  {switchingRole ? 'Switching...' : user.role === 'OWNER' ? 'Switch to Resident' : 'Switch to Landlord'}
                </span>
              </button>
            )}

            {(!user || user.role === 'TENANT' || (user.role === 'OWNER' && activeMode === 'TENANT')) && (
              <>
                <Link to="/search" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Browse Stays
                </Link>
                <Link to="/" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Trending
                </Link>
                {user && (
                  <Link to="/my-bookings" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                    My Stays
                  </Link>
                )}
                {user && (
                  <Link to="/profile?tab=wishlist" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                    Wishlist ({wishlistIds ? wishlistIds.size : 0})
                  </Link>
                )}
                <Link to="/help" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Help Centre
                </Link>
              </>
            )}

            {user && user.role === 'OWNER' && activeMode === 'OWNER' && (
              <>
                <Link to="/owner/my-properties" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Portfolio
                </Link>
                <Link to="/owner/dashboard" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Console Dashboard
                </Link>
                <Link to="/owner/add-property" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  + List PG
                </Link>
                <Link to="/verify-identity" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  KYC & Compliance
                </Link>
              </>
            )}

            {user && user.role === 'ADMIN' && (
              <>
                <Link to="/admin/dashboard" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Command Console
                </Link>
                <Link to="/admin/verify-users" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  KYC & Deeds Queue
                </Link>
                <Link to="/admin/dashboard?tab=deals" onClick={handleMenuClick} className="py-2 px-3 rounded-lg hover:bg-neutral-900 text-neutral-200">
                  Deals & Commercials
                </Link>
              </>
            )}
          </div>
        </div>
      )}
      {/* Verification Warning Modal before Landlord Switch */}
      <OwnerVerificationWarningModal
        isOpen={showWarningModal}
        onClose={() => setShowWarningModal(false)}
        onProceedToOnboarding={() => setShowOwnerModal(true)}
        user={user}
      />

      {/* Landlord Onboarding & Business Verification Modal */}
      <OwnerOnboardingModal 
        isOpen={showOwnerModal}
        onClose={() => setShowOwnerModal(false)}
        user={user}
        switchRole={switchRole}
        onSuccess={() => {
          navigate('/owner/dashboard', { replace: true });
        }}
      />
    </header>
  );
};

export default Navbar;
