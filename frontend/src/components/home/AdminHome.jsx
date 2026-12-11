import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/client';
import { useChat } from '../../context/ChatContext';
import { useToast } from '../../context/ToastContext';
import { 
  ShieldCheck, ShieldAlert, Search, CheckCircle2, Clock, 
  AlertOctagon, Star, MapPin, Loader2, Bed, 
  ExternalLink, Check, X, ChevronDown, ChevronUp, Users, Building, Mail, Phone, Sparkles, MessageSquare, BarChart3,
  Handshake, FileText, Award, AlertTriangle
} from 'lucide-react';

const AdminHome = ({ user }) => {
  const toast = useToast();
  const { setSelectedChat, setIsChatOpen } = useChat();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [kycFilter, setKycFilter] = useState('ALL');
  const [expandedOwners, setExpandedOwners] = useState({});
  const [verifyingPropId, setVerifyingPropId] = useState(null);
  const [rejectingProp, setRejectingProp] = useState(null);
  const [rejectionNote, setRejectionNote] = useState('');
  const [isRevokeMode, setIsRevokeMode] = useState(false);
  const [mainView, setMainView] = useState('directory'); // 'directory' or 'deals'
  const [modalTab, setModalTab] = useState('certificate'); // 'certificate' or 'edit'

  // Admin Commercial Deal Modal State
  const [dealModalOwner, setDealModalOwner] = useState(null);
  const [dealFormData, setDealFormData] = useState({
    dealType: 'COMMISSION_PERCENTAGE',
    annualTokenAmount: 9999,
    commissionRate: 6,
    status: 'PENDING_SELECTION',
    adminNotes: ''
  });
  const [savingDeal, setSavingDeal] = useState(false);

  const openDealModal = (owner, initialTab = 'certificate') => {
    setDealModalOwner(owner);
    setModalTab(initialTab);
    setDealFormData({
      dealType: owner.deal?.dealType || 'COMMISSION_PERCENTAGE',
      annualTokenAmount: owner.deal?.annualTokenAmount || 9999,
      commissionRate: owner.deal?.commissionRate || 6,
      status: owner.deal?.status || (owner.kycStatus === 'VERIFIED' ? 'PENDING_SELECTION' : 'NOT_ELIGIBLE'),
      adminNotes: owner.deal?.adminNotes || ''
    });
  };

  const handleSaveDeal = async () => {
    if (!dealModalOwner) return;
    try {
      setSavingDeal(true);
      const res = await API.patch(`/admin/owners/${dealModalOwner._id}/deal`, dealFormData);
      toast.success(res.data.message || "Commercial deal updated successfully!");
      setOwners(prev => prev.map(o => o._id === dealModalOwner._id ? { ...o, deal: res.data.data } : o));
      setDealModalOwner(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update commercial agreement.");
    } finally {
      setSavingDeal(false);
    }
  };

  const handleChatWithOwner = async (e, ownerId) => {
    e.stopPropagation();
    try {
      const { data } = await API.post('/chat/access', { receiverId: ownerId });
      if (data.data) {
        setSelectedChat(data.data);
      }
      setIsChatOpen(true);
    } catch (err) {
      toast.error("Could not open chat with this owner.");
    }
  };

  const fetchOwnersDirectory = async () => {
    try {
      setLoading(true);
      let res;
      try {
        res = await API.get('/admin/owners-directory');
      } catch (e1) {
        res = await API.get('/admin/owners-overview');
      }
      const dataList = res.data?.data || [];
      setOwners(dataList);
      // Expand all owners with pending PGs by default
      const initialExpanded = {};
      dataList.forEach(o => {
        if (o.properties?.some(p => p.verificationStatus === 'PENDING') || o.kycStatus === 'PENDING') {
          initialExpanded[o._id] = true;
        }
      });
      setExpandedOwners(initialExpanded);
    } catch (err) {
      console.error("Admin owners directory fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwnersDirectory();
  }, []);

  const toggleExpand = (ownerId) => {
    setExpandedOwners(prev => ({ ...prev, [ownerId]: !prev[ownerId] }));
  };

  const handleVerifyProperty = async (propId, status, rejectionReason = '') => {
    try {
      setVerifyingPropId(propId);

      // Optimistic local state update so UI responds instantly
      setOwners(prev => prev.map(owner => {
        const updatedProps = owner.properties?.map(p => {
          if (p._id === propId) {
            return { ...p, verificationStatus: status, rejectionReason };
          }
          return p;
        }) || [];
        return {
          ...owner,
          properties: updatedProps,
          verifiedPropertiesCount: updatedProps.filter(p => p.verificationStatus === 'VERIFIED').length
        };
      }));

      // Send update to backend (support both routes)
      try {
        await API.patch(`/admin/verify-property/${propId}`, { 
          status, 
          rejectionReason,
          reason: rejectionReason
        });
      } catch (err1) {
        await API.put(`/properties/admin/verify/${propId}`, { 
          status, 
          reason: rejectionReason,
          rejectionReason
        });
      }

      toast.success(`Property marked as ${status}`);
      // Re-fetch in background to ensure database parity
      fetchOwnersDirectory();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update property status.");
      fetchOwnersDirectory();
    } finally {
      setVerifyingPropId(null);
    }
  };

  const handleUpdateTier = async (propId, tier) => {
    try {
      await API.patch(`/properties/${propId}/tier`, { tier });
      toast.success(`Property tier updated to ${tier}`);
      fetchOwnersDirectory();
    } catch (err) {
      toast.error("Failed to update property tier.");
    }
  };

  // Filter owners by search query and KYC status
  const filteredOwners = owners.filter(owner => {
    const query = search.toLowerCase().trim();
    const ownerName = `${owner.firstName} ${owner.lastName || ''}`.toLowerCase();
    const ownerEmail = (owner.email || '').toLowerCase();
    
    const matchesOwner = !query || ownerName.includes(query) || ownerEmail.includes(query);
    const matchesPG = owner.properties?.some(p => 
      p.title?.toLowerCase().includes(query) ||
      p.location?.city?.toLowerCase().includes(query) ||
      p.tier?.toLowerCase().includes(query) ||
      p.rooms?.some(r => r.roomType?.toLowerCase().includes(query))
    );

    const matchesSearch = matchesOwner || matchesPG;

    const matchesKyc = 
      kycFilter === 'ALL' ||
      (kycFilter === 'VERIFIED' && owner.kycStatus === 'VERIFIED') ||
      (kycFilter === 'PENDING' && owner.kycStatus === 'PENDING') ||
      (kycFilter === 'DEAL_ACTIVE' && owner.deal?.status === 'ACTIVE') ||
      (kycFilter === 'DEAL_PENDING' && (owner.deal?.status === 'PENDING_SELECTION' || (owner.kycStatus === 'VERIFIED' && owner.deal?.status !== 'ACTIVE'))) ||
      (kycFilter === 'WITH_PGS' && (owner.properties?.length || 0) > 0);

    return matchesSearch && matchesKyc;
  });

  const totalProperties = owners.reduce((acc, o) => acc + (o.properties?.length || 0), 0);
  const totalVerifiedPGs = owners.reduce((acc, o) => acc + (o.verifiedPropertiesCount || 0), 0);
  const totalPendingKyc = owners.filter(o => o.kycStatus === 'PENDING').length;
  const totalPendingPGs = owners.reduce((acc, o) => acc + (o.properties?.filter(p => p.verificationStatus === 'PENDING')?.length || 0), 0);
  const totalActiveDeals = owners.filter(o => o.deal?.status === 'ACTIVE').length;
  const totalPendingDeals = owners.filter(o => o.deal?.status === 'PENDING_SELECTION' || (o.kycStatus === 'VERIFIED' && o.deal?.status !== 'ACTIVE')).length;

  return (
    <div className="space-y-12 pb-20 text-ink">
      
      {/* 1. ADMIN PLATFORM HERO */}
      <section className="relative rounded-2xl bg-surface text-ink p-6 sm:p-10 overflow-hidden shadow-[var(--shadow-card)] border border-line">

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-primary/10 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-primary border border-primary/20">
            <ShieldCheck size={12} /> Master Platform Oversight • Admin Command Center
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-ink">
            Admin Command Console
          </h1>
          <p className="text-ink-muted text-xs sm:text-sm font-medium max-w-xl">
            Real-time management of registered landlords, property compliance, and system-wide verification queues.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link 
              to="/admin/verify-users" 
              className="btn-executive px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg active:scale-95"
            >
              <ShieldCheck size={16} /> KYC Queue ({totalPendingKyc})
            </Link>
            <button
              onClick={() => setMainView(mainView === 'deals' ? 'directory' : 'deals')}
              className={`px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition active:scale-95 cursor-pointer ${
                mainView === 'deals' 
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/40' 
                  : 'btn-executive-secondary'
              }`}
            >
              <Handshake size={16} /> Commercial Agreements ({totalActiveDeals})
            </button>
            <Link 
              to="/admin/dashboard" 
              className="btn-executive-secondary px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition active:scale-95"
            >
              <BarChart3 size={16} /> Performance & Analytics
            </Link>
          </div>
        </div>

        {/* ADMIN METRICS ROW (Concise & Aesthetic) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-8 pt-6 border-t border-line">
          <div className="bg-subtle px-4 py-3 rounded-xl ">
            <span className="text-[10px] font-semibold uppercase text-ink-muted tracking-wider block">Registered Owners</span>
            <p className="text-2xl font-bold text-ink mt-0.5">{owners.length}</p>
          </div>
          <div className="bg-subtle px-4 py-3 rounded-xl ">
            <span className="text-[10px] font-semibold uppercase text-primary tracking-wider block">Total Platform PGs</span>
            <p className="text-2xl font-bold text-primary mt-0.5">{totalProperties}</p>
          </div>
          <div className="bg-subtle px-4 py-3 rounded-xl ">
            <span className="text-[10px] font-semibold uppercase text-emerald-600 tracking-wider block">Live & Verified PGs</span>
            <p className="text-2xl font-bold text-emerald-600 mt-0.5">{totalVerifiedPGs}</p>
          </div>
          <div className="bg-subtle px-4 py-3 rounded-xl ">
            <span className="text-[10px] font-semibold uppercase text-amber-700 tracking-wider block">Pending Approvals</span>
            <p className="text-2xl font-bold text-amber-700 mt-0.5">{totalPendingPGs + totalPendingKyc}</p>
          </div>
          <div 
            onClick={() => setMainView('deals')}
            className={`px-4 py-3 rounded-xl border transition cursor-pointer group ${
              mainView === 'deals' ? 'bg-subtle border-amber-500 shadow-lg' : 'bg-subtle border-amber-200 hover:border-amber-600'
            }`}
          >
            <span className="text-[10px] font-semibold uppercase text-amber-700 tracking-wider flex items-center justify-between">
              <span>Active Deals</span>
              <span className="text-[11px] font-mono group-hover:underline">View All →</span>
            </span>
            <p className="text-2xl font-bold text-amber-700 mt-0.5">{totalActiveDeals}</p>
            <span className="text-[10px] text-ink-muted block font-medium truncate">
              {owners.filter(o => o.deal?.status === 'ACTIVE' && o.deal?.dealType === 'ANNUAL_TOKEN').length} Token • {owners.filter(o => o.deal?.status === 'ACTIVE' && o.deal?.dealType === 'COMMISSION_PERCENTAGE').length} Comm
            </span>
          </div>
        </div>
      </section>

      {/* 2. ADMIN SEARCH & FILTER BAR */}
      <section className="bg-surface p-4 sm:p-5 rounded-2xl border border-line shadow-[var(--shadow-card)] space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" size={16} />
            <input 
              type="text" 
              placeholder="Search owners, PG title, tier, city..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-subtle rounded-xl font-medium text-xs sm:text-sm text-ink placeholder-ink-faint outline-none focus:border-primary border border-line transition"
            />
          </div>

          {/* FILTER PILLS */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { id: 'ALL', label: `All Owners (${owners.length})` },
              { id: 'VERIFIED', label: `KYC Verified (${owners.filter(o => o.kycStatus === 'VERIFIED').length})` },
              { id: 'DEAL_ACTIVE', label: `Deal Active (${totalActiveDeals})` },
              { id: 'DEAL_PENDING', label: `Deal Pending (${totalPendingDeals})` },
              { id: 'PENDING', label: `KYC Pending (${totalPendingKyc})` },
              { id: 'WITH_PGS', label: `With Listed PGs (${owners.filter(o => (o.properties?.length || 0) > 0).length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setKycFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition cursor-pointer ${
 kycFilter === tab.id 
 ? 'btn-executive shadow-md text-white' 
 : 'bg-subtle text-ink-soft hover:text-ink hover:bg-subtle'
 }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 ADMIN VIEW MODE SWITCHER */}
      <div className="flex bg-surface p-1.5 rounded-2xl border border-line w-full sm:w-fit gap-1">
        <button
          onClick={() => setMainView('directory')}
          className={`px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
            mainView === 'directory'
              ? 'btn-executive text-white shadow-md'
              : 'text-ink-muted hover:text-ink hover:bg-subtle'
          }`}
        >
          <Building size={14} />
          <span>Owners & PG Directory</span>
        </button>

        <button
          onClick={() => setMainView('deals')}
          className={`px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
            mainView === 'deals'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-ink-muted hover:text-ink hover:bg-subtle'
          }`}
        >
          <Handshake size={14} />
          <span>Commercial Deals & Agreements</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-ink">
            {totalActiveDeals} Active
          </span>
        </button>
      </div>

      {/* 3. OWNERS DIRECTORY LIST & THEIR LISTED PGs (VIEW: DIRECTORY) */}
      {mainView === 'directory' && (
      <section className="space-y-4 animate-in fade-in duration-300">
        <div className="flex justify-between items-center px-1">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">Owner Directory & Portfolios</h2>
            <p className="text-[11px] font-bold text-ink-muted uppercase tracking-widest mt-0.5">
              Showing {filteredOwners.length} registered owners across platform
            </p>
          </div>
          <button 
            onClick={() => {
              const allExpanded = {};
              const nextState = Object.values(expandedOwners).some(v => !v);
              owners.forEach(o => { allExpanded[o._id] = nextState; });
              setExpandedOwners(allExpanded);
            }}
            className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline cursor-pointer"
          >
            {Object.values(expandedOwners).some(v => !v) ? 'Expand All' : 'Collapse All'}
          </button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader2 className="animate-spin text-primary" size={40} />
          </div>
        ) : filteredOwners.length > 0 ? (
          <div className="space-y-4">
            {filteredOwners.map((owner) => {
              const isExpanded = !!expandedOwners[owner._id];
              const pgsCount = owner.properties?.length || 0;
              const livePgsCount = owner.properties?.filter(p => p.verificationStatus === 'VERIFIED').length || 0;

              return (
                <div 
                  key={owner._id}
                  className="bg-surface rounded-2xl border border-line shadow-[var(--shadow-card)] overflow-hidden transition-all duration-300 text-ink"
                >
                  {/* OWNER SUMMARY HEADER */}
                  <div 
                    onClick={() => toggleExpand(owner._id)}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-subtle transition border-b border-line"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <img 
                          src={owner.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(owner.firstName + ' ' + (owner.lastName || ''))}&background=E50914&color=fff`} 
                          alt={owner.firstName}
                          className="w-12 h-12 rounded-xl object-cover border border-primary/40 shadow-sm"
                        />
                        {owner.kycStatus === 'VERIFIED' && (
                          <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5 border-2 border-line" title="KYC Verified">
                            <CheckCircle2 size={12}/>
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-semibold text-ink tracking-tight">
                            {owner.firstName} {owner.lastName || ''}
                          </h3>
                          <span className="text-[11px] font-semibold uppercase text-ink-soft bg-subtle px-2 py-0.5 rounded">
                            {owner.role || 'OWNER'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-ink-muted flex flex-wrap items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1"><Mail size={12}/> {owner.email}</span>
                          {owner.phone && <span className="flex items-center gap-1"><Phone size={12}/> {owner.phone}</span>}
                        </p>
                      </div>
                    </div>

                    {/* OWNER BADGES & STATS */}
                    <div className="flex items-center gap-3 self-end md:self-auto">
                      <div className="text-right">
                        <span className="text-[11px] font-semibold uppercase tracking-wider block text-ink-muted">KYC Status</span>
                        <span className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${
                          owner.kycStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                          owner.kycStatus === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse' :
                          'bg-subtle text-ink-muted'
                        }`}>
                          {owner.kycStatus || 'NOT_SUBMITTED'}
                        </span>
                      </div>

                      {/* Commercial Agreement Status */}
                      <div className="text-right hidden sm:block">
                        <span className="text-[11px] font-semibold uppercase tracking-wider block text-ink-muted">Platform Deal</span>
                        {owner.deal?.status === 'ACTIVE' ? (
                          <span className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 mt-0.5 ${
                            owner.deal.dealType === 'ANNUAL_TOKEN'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-cyan-50 text-cyan-600 border border-cyan-200'
                          }`}>
                            {owner.deal.dealType === 'ANNUAL_TOKEN' ? (
                              <>⚡ Token (₹{owner.deal.annualTokenAmount || 9999}/yr)</>
                            ) : (
                              <>📈 {owner.deal.commissionRate || 6}% Comm/bk</>
                            )}
                          </span>
                        ) : owner.kycStatus === 'VERIFIED' ? (
                          <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 mt-0.5 bg-purple-50 text-purple-600 border border-purple-200">
                            ⏳ Deal Pending
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-0.5 bg-subtle text-ink-faint">
                            🔒 KYC Req
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] font-semibold uppercase tracking-wider block text-ink-muted">Portfolio</span>
                        <span className="bg-primary/20 text-primary border border-primary/30 text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                          {pgsCount} {pgsCount === 1 ? 'PG' : 'PGs'} ({livePgsCount} Live)
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openDealModal(owner);
                        }}
                        className="p-2 bg-subtle hover:bg-emerald-600 text-ink-soft hover:text-ink rounded-xl transition cursor-pointer"
                        title="Manage Commercial Deal & Agreement"
                      >
                        <Handshake size={16} />
                      </button>

                      <button
                        onClick={(e) => handleChatWithOwner(e, owner._id)}
                        className="p-2 bg-subtle hover:bg-primary text-ink-soft hover:text-white rounded-xl transition cursor-pointer"
                        title={`Message ${owner.firstName}`}
                      >
                        <MessageSquare size={16} />
                      </button>

                      <div className="p-2 bg-subtle rounded-xl text-ink-muted">
                        {isExpanded ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                      </div>
                    </div>
                  </div>

                  {/* INDIVIDUAL OWNER LISTED PGs (EXPANDED VIEW) */}
                  {isExpanded && (
                    <div className="p-6 md:p-8 bg-surface space-y-6 animate-in fade-in duration-300">
                      
                      {/* Commercial Deal & Agreement Box for this Owner */}
                      <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-line space-y-3">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-line pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-primary/10 text-primary rounded-xl border border-primary/20">
                              <Handshake size={18} />
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold uppercase text-ink tracking-wider flex items-center gap-2">
                                <span>Commercial Partnership Agreement</span>
                                {owner.deal?.status === 'ACTIVE' ? (
                                  <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 border border-emerald-200">
                                    ACTIVE
                                  </span>
                                ) : owner.kycStatus === 'VERIFIED' ? (
                                  <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-600 border border-purple-200">
                                    AWAITING SIGNATURE
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-subtle text-ink-muted">
                                    KYC UNVERIFIED
                                  </span>
                                )}
                              </h4>
                              <p className="text-[11px] text-ink-muted">
                                Governs booking commission cuts, settlement timelines, and listing placement tiers.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openDealModal(owner, 'certificate');
                              }}
                              className="btn-executive-secondary px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <FileText size={12} />
                              <span>View Certificate</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openDealModal(owner, 'edit');
                              }}
                              className="btn-executive px-3 py-1.5 rounded-xl font-semibold text-[10px] uppercase tracking-wider flex items-center gap-1.5 shadow-md transition cursor-pointer"
                            >
                              <span>Adjust Terms</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                          <div className="bg-subtle p-3 rounded-xl ">
                            <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Agreed Plan</span>
                            <p className="font-semibold text-ink mt-0.5">
                              {owner.deal?.dealType === 'ANNUAL_TOKEN' ? '⚡ Annual Token Plan' : '📈 Pay-As-You-Earn'}
                            </p>
                            <span className="text-[10px] text-ink-muted block">
                              {owner.deal?.dealType === 'ANNUAL_TOKEN' ? `Fixed ₹${owner.deal.annualTokenAmount || 9999}/yr` : `${owner.deal?.commissionRate || 6}% Platform Cut`}
                            </span>
                          </div>

                          <div className="bg-subtle p-3 rounded-xl ">
                            <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Booking Commission</span>
                            <p className="font-semibold text-emerald-600 mt-0.5">
                              {owner.deal?.dealType === 'ANNUAL_TOKEN' ? '0% Commission' : `${owner.deal?.commissionRate || 6}% Per Booking`}
                            </p>
                            <span className="text-[10px] text-ink-muted block">
                              {owner.deal?.dealType === 'ANNUAL_TOKEN' ? 'Landlord keeps 100%' : 'Escrow deduction'}
                            </span>
                          </div>

                          <div className="bg-subtle p-3 rounded-xl ">
                            <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Agreement Reference</span>
                            <p className="font-mono font-semibold text-ink mt-0.5 truncate text-[11px]">
                              {owner.deal?.agreementReference || 'Not Executed Yet'}
                            </p>
                            <span className="text-[10px] text-ink-muted block truncate">
                              Signatory: {owner.deal?.signatureName || `${owner.firstName} ${owner.lastName || ''}`}
                            </span>
                          </div>

                          <div className="bg-subtle p-3 rounded-xl ">
                            <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Agreement Validity</span>
                            <p className="font-semibold text-ink mt-0.5">
                              {owner.deal?.validUntil ? new Date(owner.deal.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : (owner.kycStatus === 'VERIFIED' ? 'Pending Signature' : 'Locked')}
                            </p>
                            <span className="text-[10px] text-ink-muted block">
                              {owner.deal?.agreedAt ? `Executed ${new Date(owner.deal.agreedAt).toLocaleDateString()}` : '365 Days upon signing'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center px-1">
                        <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">
                          Properties Listed by {owner.firstName} ({pgsCount})
                        </h4>
                        {owner.kycStatus === 'PENDING' && (
                          <Link 
                            to="/admin/verify-users" 
                            className="text-[10px] font-semibold uppercase text-amber-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200 hover:bg-amber-50 transition"
                          >
                            Review Owner KYC
                          </Link>
                        )}
                      </div>

                      {pgsCount > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {owner.properties.map((pg) => {
                            const rooms = pg.rooms || [];
                            const isPending = pg.verificationStatus === 'PENDING';

                            return (
                              <div 
                                key={pg._id}
                                className="bg-surface rounded-2xl p-6 border border-line shadow-sm space-y-4 hover:border-primary/40 transition text-ink"
                              >
                                <div className="flex gap-4 items-start">
                                  <img 
                                    src={pg.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=400&q=80'} 
                                    alt={pg.title}
                                    className="w-24 h-24 rounded-2xl object-cover shrink-0 border border-line"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider bg-subtle text-ink-soft px-2 py-0.5 rounded ">
                                          {pg.category || 'PG'}
                                        </span>
                                        <span className="text-[11px] font-semibold uppercase tracking-wider bg-primary/20 text-primary px-2 py-0.5 rounded border border-primary/30 flex items-center gap-0.5">
                                          <Sparkles size={10} className="text-amber-700" /> {pg.tier || 'FLAGSHIP'}
                                        </span>
                                      </div>
                                      
                                      <span className={`text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                                        pg.verificationStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                                        pg.verificationStatus === 'REJECTED' ? 'bg-primary/20 text-primary border border-primary/30' :
                                        'bg-amber-50 text-amber-700 border border-amber-200'
                                      }`}>
                                        {pg.verificationStatus || 'PENDING'}
                                      </span>
                                    </div>

                                    <h5 className="font-semibold text-ink text-lg truncate mt-1">
                                      {pg.title}
                                    </h5>

                                    <p className="text-xs text-ink-muted font-bold flex items-center gap-1 mt-0.5">
                                      <MapPin size={12} className="shrink-0 text-primary"/>
                                      <span className="truncate">{pg.location?.address ? `${pg.location.address}, ` : ''}{pg.location?.city || 'City'}</span>
                                    </p>

                                    <div className="flex items-center gap-3 mt-2 text-xs font-bold text-ink">
                                      {rooms.length > 0 ? (
                                        <span className="font-mono text-primary font-semibold">
                                          From ₹{Math.min(...rooms.map(r => r.basePrice || Infinity)).toLocaleString()}/night
                                        </span>
                                      ) : pg.basePrice ? (
                                        <span className="font-mono text-primary font-semibold">₹{pg.basePrice?.toLocaleString()}/night</span>
                                      ) : (
                                        <span className="text-[10px] text-ink-muted font-bold uppercase tracking-wider">Room pricing below</span>
                                      )}
                                      {pg.averageRating > 0 ? (
                                        <span className="flex items-center gap-1 text-amber-700 font-semibold">
                                          <Star size={12} fill="currentColor"/> {pg.averageRating.toFixed(1)} Rating
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-ink-faint font-normal">New (Unrated)</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* ROOM CONFIGURATION BREAKDOWN */}
                                <div className="bg-subtle p-3 rounded-2xl space-y-1.5">
                                  <span className="text-[10px] font-semibold uppercase text-ink-muted tracking-wider block flex items-center gap-1">
                                    <Bed size={12} className="text-primary"/> Configured Rooms & Inventory ({rooms.length})
                                  </span>

                                  {rooms.length > 0 ? (
                                    <div className="grid grid-cols-2 gap-2 pt-1">
                                      {rooms.map((room, rIdx) => (
                                        <div key={room._id || rIdx} className="bg-surface p-2 rounded-xl border border-line text-[10px]">
                                          <p className="font-semibold text-ink">{room.roomType}</p>
                                          <p className="text-ink-muted">₹{room.basePrice?.toLocaleString()} • {room.capacity} Bed</p>
                                          <p className="text-ink-faint font-mono">Inv: {room.availableInventory}/{room.totalInventory}</p>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-ink-muted">No room units configured yet.</p>
                                  )}
                                </div>

                                {/* ADMIN PROPERTY ACTIONS & TIER CONTROL */}
                                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-semibold uppercase text-ink-muted">Tier:</span>
                                    <select
                                      value={pg.tier || 'FLAGSHIP'}
                                      onChange={(e) => handleUpdateTier(pg._id, e.target.value)}
                                      className="text-[10px] font-semibold uppercase bg-subtle text-ink border border-line rounded-lg px-2 py-1 outline-none cursor-pointer hover:border-primary transition"
                                      title="Update Property Tier"
                                    >
                                      <option value="FLAGSHIP" className="bg-subtle text-ink">⭐ Flagship</option>
                                      <option value="LUXURY" className="bg-subtle text-ink">💎 Luxury</option>
                                      <option value="BUDGET" className="bg-subtle text-ink">🎓 Budget</option>
                                      <option value="STANDARD" className="bg-subtle text-ink">🏠 Standard</option>
                                    </select>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <Link 
                                      to={`/property/${pg._id}`}
                                      className="text-xs font-semibold uppercase text-ink-soft hover:text-ink transition flex items-center gap-1"
                                    >
                                      View <ExternalLink size={12}/>
                                    </Link>

                                    {pg.verificationStatus === 'VERIFIED' ? (
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-semibold uppercase text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                                          <Check size={12} /> Live
                                        </span>
                                        <button
                                          disabled={verifyingPropId === pg._id}
                                          onClick={() => {
                                            setRejectingProp(pg);
                                            setIsRevokeMode(true);
                                            setRejectionNote('');
                                          }}
                                          className="text-[11px] font-semibold uppercase text-ink-muted hover:text-primary transition underline cursor-pointer"
                                          title="Revoke Verification"
                                        >
                                          {verifyingPropId === pg._id ? <Loader2 size={10} className="animate-spin" /> : "Revoke"}
                                        </button>
                                      </div>
                                    ) : pg.verificationStatus === 'REJECTED' ? (
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-semibold uppercase text-primary flex items-center gap-1 bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20">
                                          <X size={12} /> Rejected
                                        </span>
                                        <button
                                          disabled={verifyingPropId === pg._id}
                                          onClick={() => handleVerifyProperty(pg._id, 'VERIFIED')}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg font-semibold text-[11px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
                                          title="Re-approve this property"
                                        >
                                          {verifyingPropId === pg._id ? <Loader2 size={10} className="animate-spin" /> : <><Check size={10} /> Re-Approve</>}
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex gap-2">
                                        <button 
                                          disabled={verifyingPropId === pg._id}
                                          onClick={() => handleVerifyProperty(pg._id, 'VERIFIED')}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl font-semibold text-[10px] uppercase flex items-center gap-1 shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                                        >
                                          {verifyingPropId === pg._id ? <Loader2 size={12} className="animate-spin" /> : <Check size={12}/>} Approve
                                        </button>
                                        <button 
                                          disabled={verifyingPropId === pg._id}
                                          onClick={() => {
                                            setRejectingProp(pg);
                                            setIsRevokeMode(false);
                                            setRejectionNote('');
                                          }}
                                          className="bg-primary/20 text-primary hover:bg-primary hover:text-white px-3 py-1.5 rounded-xl font-semibold text-[10px] uppercase flex items-center gap-1 border border-primary/30 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                                        >
                                          <X size={12}/> Reject
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-8 text-center bg-surface rounded-2xl border border-dashed border-line">
                          <p className="text-xs font-bold text-ink-muted uppercase tracking-widest">
                            This owner has not created any PG listings yet.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center bg-surface rounded-2xl border border-line p-8">
            <Users size={44} className="mx-auto mb-3 text-ink-faint"/>
            <h3 className="text-xl font-semibold text-ink tracking-tight">No Matching Owners Found</h3>
            <p className="font-bold text-ink-muted text-xs mt-1 uppercase tracking-widest max-w-md mx-auto">
              No owner accounts match your search filter. Try clearing your search keyword.
            </p>
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="mt-4 btn-executive-secondary px-5 py-2 rounded-xl font-semibold text-xs uppercase cursor-pointer"
              >
                Clear Search
              </button>
            )}
          </div>
        )}
      </section>
      )}

      {/* 3.5 COMMERCIAL AGREEMENTS & DEALS ROSTER (VIEW: DEALS) */}
      {mainView === 'deals' && (
        <section className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-surface p-6 sm:p-8 rounded-2xl border border-line shadow-[var(--shadow-card)] space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-line pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 bg-amber-500/10 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-amber-700 border border-amber-200 mb-2">
                  <Handshake size={12} /> Master Commercial Agreement Telemetry
                </div>
                <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-ink">
                  Commercial Agreements & Contracts Roster
                </h2>
                <p className="text-xs sm:text-sm text-ink-muted mt-0.5 max-w-xl">
                  Inspect and audit platform monetization agreements with verified landlords: Annual Token Plans (0% Commission) and Pay-As-You-Earn cuts.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-subtle px-4 py-2 rounded-xl border border-amber-200 text-xs">
                  <span className="text-[11px] font-semibold uppercase text-amber-700 block tracking-wider">Annual Token</span>
                  <span className="font-semibold text-ink text-base mt-0.5">
                    {owners.filter(o => o.deal?.status === 'ACTIVE' && o.deal?.dealType === 'ANNUAL_TOKEN').length} Active
                  </span>
                </div>
                <div className="bg-subtle px-4 py-2 rounded-xl border border-cyan-200 text-xs">
                  <span className="text-[11px] font-semibold uppercase text-cyan-600 block tracking-wider">Pay-As-You-Earn</span>
                  <span className="font-semibold text-ink text-base mt-0.5">
                    {owners.filter(o => o.deal?.status === 'ACTIVE' && o.deal?.dealType === 'COMMISSION_PERCENTAGE').length} Active
                  </span>
                </div>
              </div>
            </div>

            {/* List of owners with deal cards */}
            <div className="space-y-3">
              {filteredOwners.length > 0 ? (
                filteredOwners.map((owner) => {
                  const deal = owner.deal || {};
                  const isActive = deal.status === 'ACTIVE';

                  return (
                    <div 
                      key={owner._id}
                      className="p-5 sm:p-6 rounded-2xl bg-subtle hover:border-line transition space-y-4"
                    >
                      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        <div className="flex items-center gap-3.5">
                          <img 
                            src={owner.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(owner.firstName + ' ' + (owner.lastName || ''))}&background=E50914&color=fff`} 
                            alt={owner.firstName}
                            className="w-12 h-12 rounded-xl object-cover border border-primary/30"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base sm:text-lg font-semibold text-ink tracking-tight">
                                {owner.firstName} {owner.lastName || ''}
                              </h3>
                              <span className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                                owner.kycStatus === 'VERIFIED' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-subtle text-ink-muted'
                              }`}>
                                KYC: {owner.kycStatus || 'NOT_SUBMITTED'}
                              </span>
                            </div>
                            <p className="text-xs text-ink-muted flex flex-wrap items-center gap-3 mt-0.5">
                              <span>{owner.email}</span>
                              {owner.phone && <span>• {owner.phone}</span>}
                              <span>• {owner.properties?.length || 0} Listed PGs</span>
                            </p>
                          </div>
                        </div>

                        {/* Agreement status badge & actions */}
                        <div className="flex items-center gap-2 self-end lg:self-auto">
                          <button
                            onClick={() => openDealModal(owner, 'certificate')}
                            className="btn-executive-secondary px-3.5 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <FileText size={14} />
                            <span>View Certificate</span>
                          </button>
                          <button
                            onClick={() => openDealModal(owner, 'edit')}
                            className="btn-executive px-3.5 py-2 rounded-xl text-xs font-semibold uppercase flex items-center gap-1.5 shadow-md transition cursor-pointer"
                          >
                            <span>Adjust Terms</span>
                          </button>
                          <button
                            onClick={(e) => handleChatWithOwner(e, owner._id)}
                            className="p-2 bg-subtle hover:bg-primary text-ink-soft hover:text-white rounded-xl transition cursor-pointer"
                            title={`Chat with ${owner.firstName}`}
                          >
                            <MessageSquare size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Agreement Details Row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2 border-t border-line">
                        <div className="bg-surface p-3 rounded-xl border border-line">
                          <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Contract Model</span>
                          <span className={`font-semibold block mt-0.5 ${
                            isActive && deal.dealType === 'ANNUAL_TOKEN' ? 'text-amber-700' : 
                            isActive ? 'text-cyan-600' : 'text-ink-soft'
                          }`}>
                            {isActive ? (
                              deal.dealType === 'ANNUAL_TOKEN' ? '⚡ Annual Token Plan' : '📈 Pay-As-You-Earn'
                            ) : owner.kycStatus === 'VERIFIED' ? (
                              '⏳ Awaiting Selection'
                            ) : (
                              '🔒 KYC Required'
                            )}
                          </span>
                          <span className="text-[10px] text-ink-muted block">
                            {deal.dealType === 'ANNUAL_TOKEN' ? `₹${deal.annualTokenAmount || 9999}/yr` : `${deal.commissionRate || 6}% Platform Cut`}
                          </span>
                        </div>

                        <div className="bg-surface p-3 rounded-xl border border-line">
                          <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Booking Commission</span>
                          <span className="font-semibold text-emerald-600 block mt-0.5">
                            {isActive ? (
                              deal.dealType === 'ANNUAL_TOKEN' ? '0% Commission (100% to Host)' : `${deal.commissionRate || 6}% per booking`
                            ) : (
                              '—'
                            )}
                          </span>
                          <span className="text-[10px] text-ink-muted block">
                            {deal.dealType === 'ANNUAL_TOKEN' ? '0% Platform Fee' : 'Deducted on check-in'}
                          </span>
                        </div>

                        <div className="bg-surface p-3 rounded-xl border border-line">
                          <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Agreement Reference</span>
                          <span className="font-mono font-semibold text-ink block mt-0.5 text-[11px] truncate">
                            {deal.agreementReference || 'Not Executed Yet'}
                          </span>
                          <span className="text-[10px] text-ink-muted block truncate">
                            Signatory: {deal.signatureName || `${owner.firstName} ${owner.lastName || ''}`}
                          </span>
                        </div>

                        <div className="bg-surface p-3 rounded-xl border border-line">
                          <span className="text-[11px] font-semibold uppercase text-ink-muted block tracking-wider">Validity Period</span>
                          <span className="font-semibold text-ink block mt-0.5">
                            {deal.validUntil ? new Date(deal.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : (owner.kycStatus === 'VERIFIED' ? 'Pending Signature' : 'Locked')}
                          </span>
                          <span className="text-[10px] text-ink-muted block">
                            {deal.agreedAt ? `Signed: ${new Date(deal.agreedAt).toLocaleDateString()}` : '365 Days upon signing'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-subtle rounded-2xl ">
                  <Handshake size={36} className="mx-auto text-ink-faint mb-2" />
                  <p className="text-sm font-bold text-ink">No Matching Commercial Agreements</p>
                  <p className="text-xs text-ink-muted mt-1">Try adjusting your search query or filter pills above.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* REJECTION / REVOCATION MODAL */}
      {rejectingProp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-surface max-w-md w-full rounded-2xl border border-line shadow-[var(--shadow-card)] p-6 text-ink space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded">
                  {isRevokeMode ? "Revoke Property Listing" : "Reject Property Listing"}
                </span>
                <h3 className="text-lg font-semibold text-ink tracking-tight mt-1.5">
                  {rejectingProp.title}
                </h3>
              </div>
              <button 
                onClick={() => setRejectingProp(null)} 
                className="p-1.5 bg-subtle rounded-xl text-ink-muted hover:text-ink transition cursor-pointer"
              >
                <X size={16}/>
              </button>
            </div>

            <p className="text-xs text-ink-muted">
              Select or provide a reason explaining why this listing is being {isRevokeMode ? "revoked" : "rejected"}:
            </p>

            <div className="flex flex-wrap gap-1.5">
              {[
                "Incomplete ownership deed",
                "Room specs mismatch description",
                "Safety & hygiene compliance issue",
                "Landlord unreachable / invalid phone"
              ].map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRejectionNote(preset)}
                  className="text-[11px] font-bold bg-subtle text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg border border-red-200 transition cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="Detailed reason for owner notification..."
              className="w-full bg-subtle p-3 rounded-xl text-xs text-ink placeholder-ink-faint border border-line outline-none focus:border-primary"
            />

            <div className="flex gap-2.5 pt-2 border-t border-line">
              <button
                disabled={verifyingPropId === rejectingProp._id}
                onClick={async () => {
                  const reason = rejectionNote.trim() || (isRevokeMode ? 'Listing revoked by administrator.' : 'Listing details require revision.');
                  const pId = rejectingProp._id;
                  setRejectingProp(null);
                  await handleVerifyProperty(pId, 'REJECTED', reason);
                }}
                className="flex-1 btn-executive py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isRevokeMode ? "Confirm Revocation" : "Confirm Rejection"}
              </button>
              <button
                onClick={() => setRejectingProp(null)}
                className="px-4 bg-subtle text-ink-soft hover:text-ink rounded-xl text-xs font-semibold uppercase cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. ADMIN COMMERCIAL DEAL & AGREEMENT MODAL */}
      {dealModalOwner && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-surface border border-line w-full max-w-lg rounded-2xl p-6 sm:p-8 space-y-6 shadow-[var(--shadow-card)] relative">
            
            {/* Header */}
            <div className="flex justify-between items-start border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary border border-primary/30 flex items-center justify-center">
                  <Handshake size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-ink tracking-tight">
                    Manage Commercial Deal & Terms
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Owner: <span className="text-ink font-bold">{dealModalOwner.firstName} {dealModalOwner.lastName || ''}</span> ({dealModalOwner.email})
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setDealModalOwner(null)}
                className="p-1.5 text-ink-muted hover:text-ink rounded-lg hover:bg-subtle transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-line gap-4">
              <button
                type="button"
                onClick={() => setModalTab('certificate')}
                className={`pb-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                  modalTab === 'certificate'
                    ? 'border-primary text-ink'
                    : 'border-transparent text-ink-faint hover:text-ink-soft'
                }`}
              >
                <Award size={14} className={modalTab === 'certificate' ? 'text-primary' : 'text-ink-faint'} />
                <span>Agreement Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => setModalTab('edit')}
                className={`pb-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                  modalTab === 'edit'
                    ? 'border-primary text-ink'
                    : 'border-transparent text-ink-faint hover:text-ink-soft'
                }`}
              >
                <Handshake size={14} className={modalTab === 'edit' ? 'text-primary' : 'text-ink-faint'} />
                <span>Adjust Terms & Override</span>
              </button>
            </div>

            {/* KYC Pre-check alert */}
            {dealModalOwner.kycStatus !== 'VERIFIED' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" />
                <span>Notice: This owner has not completed KYC verification yet ({dealModalOwner.kycStatus}).</span>
              </div>
            )}

            {modalTab === 'certificate' ? (
              dealModalOwner.deal?.status === 'ACTIVE' ? (
                <div className="relative overflow-hidden rounded-2xl p-5 border border-amber-200 bg-gradient-to-br from-amber-50 via-surface to-surface space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-200 text-[10px] font-semibold uppercase tracking-widest">
                      <CheckCircle2 size={12} /> Legally Enforced & Signed
                    </span>
                    <span className="text-[10px] text-ink-muted font-mono">
                      {dealModalOwner.deal?.agreementDate ? new Date(dealModalOwner.deal.agreementDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Active'}
                    </span>
                  </div>

                  <div className="p-3 bg-subtle border border-line rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-ink-muted font-bold uppercase tracking-wider text-[10px] block">Agreement Ref ID</span>
                      <span className="font-mono text-ink font-semibold text-xs">{dealModalOwner.deal?.agreementReference || 'DEAL-PARTNERSHIP'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(dealModalOwner.deal?.agreementReference || '');
                        toast.info("Agreement reference copied to clipboard");
                      }}
                      className="p-1.5 bg-subtle hover:bg-subtle text-ink-soft rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-surface border border-line rounded-xl">
                      <span className="text-ink-muted text-[10px] block uppercase font-bold">Monetization Model</span>
                      <span className="text-amber-700 font-semibold mt-0.5 block">
                        {dealModalOwner.deal?.dealType === 'ANNUAL_TOKEN' ? '⚡ Annual Token' : '📈 Pay-As-You-Earn'}
                      </span>
                    </div>
                    <div className="p-3 bg-surface border border-line rounded-xl">
                      <span className="text-ink-muted text-[10px] block uppercase font-bold">Rate / Fee</span>
                      <span className="text-ink font-semibold mt-0.5 block">
                        {dealModalOwner.deal?.dealType === 'ANNUAL_TOKEN' ? `₹${(dealModalOwner.deal?.annualTokenAmount || 9999).toLocaleString('en-IN')}/yr` : `${dealModalOwner.deal?.commissionRate || 6}% per booking`}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-surface border border-line rounded-xl text-xs space-y-1">
                    <div className="flex justify-between text-ink-muted text-[11px]">
                      <span>Signatory Landlord:</span>
                      <span className="text-ink font-bold">{dealModalOwner.firstName} {dealModalOwner.lastName || ''}</span>
                    </div>
                    <div className="flex justify-between text-ink-muted text-[11px]">
                      <span>Valid Through:</span>
                      <span className="text-ink font-bold">
                        {dealModalOwner.deal?.validUntil ? new Date(dealModalOwner.deal.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Annual Term'}
                      </span>
                    </div>
                    {dealModalOwner.deal?.adminNotes && (
                      <div className="pt-2 border-t border-line text-ink-muted text-[11px]">
                        <span className="font-bold text-ink-soft">Notes:</span> {dealModalOwner.deal.adminNotes}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setModalTab('edit')}
                      className="btn-executive-secondary px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Modify Terms & Status →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl border border-dashed border-line bg-surface text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto">
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-ink">Agreement Not Yet Sealed</h4>
                    <p className="text-xs text-ink-muted mt-1 max-w-sm mx-auto">
                      {dealModalOwner.kycStatus === 'VERIFIED'
                        ? "This owner is KYC verified. They can select and seal their commercial deal directly from their Owner Dashboard."
                        : `This owner's KYC status is ${dealModalOwner.kycStatus}. KYC verification is recommended before sealing agreements.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalTab('edit')}
                    className="btn-executive px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Configure & Override Terms
                  </button>
                </div>
              )
            ) : (
              /* Deal Settings Form */
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">
                    Monetization Structure
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDealFormData({ ...dealFormData, dealType: 'ANNUAL_TOKEN' })}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        dealFormData.dealType === 'ANNUAL_TOKEN'
                          ? 'bg-amber-50 border-amber-500 text-white'
                          : 'bg-subtle border-line text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span className="text-xs font-semibold block text-amber-700">⚡ Annual Token</span>
                      <span className="text-[10px] block mt-0.5">Fixed fee • 0% booking commission</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDealFormData({ ...dealFormData, dealType: 'COMMISSION_PERCENTAGE' })}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        dealFormData.dealType === 'COMMISSION_PERCENTAGE'
                          ? 'bg-cyan-50 border-cyan-500 text-ink'
                          : 'bg-subtle border-line text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span className="text-xs font-semibold block text-cyan-600">📈 Pay-As-You-Earn</span>
                      <span className="text-[10px] block mt-0.5">₹0 upfront • % Cut on bookings</span>
                    </button>
                  </div>
                </div>

                {/* Dynamic Inputs depending on deal type */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">
                      Annual Token Amount (₹)
                    </label>
                    <input 
                      type="number"
                      value={dealFormData.annualTokenAmount}
                      onChange={e => setDealFormData({ ...dealFormData, annualTokenAmount: Number(e.target.value) })}
                      className="w-full bg-subtle text-ink p-2.5 rounded-xl text-xs font-bold outline-none focus:border-primary border border-line"
                      placeholder="9999"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">
                      Booking Commission (%)
                    </label>
                    <input 
                      type="number"
                      value={dealFormData.commissionRate}
                      onChange={e => setDealFormData({ ...dealFormData, commissionRate: Number(e.target.value) })}
                      className="w-full bg-subtle text-ink p-2.5 rounded-xl text-xs font-bold outline-none focus:border-primary border border-line"
                      placeholder="6"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">
                    Deal Status
                  </label>
                  <select
                    value={dealFormData.status}
                    onChange={e => setDealFormData({ ...dealFormData, status: e.target.value })}
                    className="w-full bg-subtle text-ink p-2.5 rounded-xl text-xs font-bold outline-none focus:border-primary border border-line cursor-pointer"
                  >
                    <option value="NOT_ELIGIBLE">NOT_ELIGIBLE (KYC Required)</option>
                    <option value="PENDING_SELECTION">PENDING_SELECTION (Awaiting Owner Signature)</option>
                    <option value="ACTIVE">ACTIVE (Agreement Signed & Enforced)</option>
                    <option value="EXPIRED">EXPIRED (Needs Renewal)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5">
                    Admin Agreement Notes
                  </label>
                  <textarea
                    value={dealFormData.adminNotes}
                    onChange={e => setDealFormData({ ...dealFormData, adminNotes: e.target.value })}
                    className="w-full bg-subtle text-ink p-2.5 rounded-xl text-xs outline-none focus:border-primary border border-line h-20 resize-none"
                    placeholder="E.g. Custom commercial agreement approved by Admin."
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-line">
              {modalTab === 'certificate' ? (
                <>
                  <button
                    type="button"
                    onClick={() => setDealModalOwner(null)}
                    className="btn-executive-secondary px-4 py-2.5 rounded-xl font-bold text-xs uppercase cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('edit')}
                    className="btn-executive px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <Handshake size={14} />
                    <span>Adjust Terms</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setDealModalOwner(null)}
                    className="btn-executive-secondary px-4 py-2.5 rounded-xl font-bold text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDeal}
                    disabled={savingDeal}
                    className="btn-executive px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    {savingDeal ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    <span>Save & Notify Landlord</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminHome;
