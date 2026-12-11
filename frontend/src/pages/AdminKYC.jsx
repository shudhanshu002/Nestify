import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/client';
import { useToast } from '../context/ToastContext';
import { 
  CheckCircle2, XCircle, FileText, Loader2, ShieldCheck, 
  User, Building, MapPin, ExternalLink, X, Eye, AlertCircle,
  Search, ArrowLeft, Check, Sparkles, Filter, RefreshCw
} from 'lucide-react';

const AdminKYC = () => {
  const toast = useToast();
  const [view, setView] = useState('users'); // 'users' or 'properties'
  const [userQueue, setUserQueue] = useState([]);
  const [propQueue, setPropQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedReview, setSelectedReview] = useState(null); // Modal state
  const [actionInProgress, setActionInProgress] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [uRes, pRes] = await Promise.all([
        API.get('/users/admin/kyc-queue'),
        API.get('/properties/admin/pending')
      ]);
      setUserQueue(uRes.data.data || []);
      setPropQueue(pRes.data.data || []);
    } catch (err) {
      console.error("KYC Queue Sync Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAction = async (type, id, status, reason = "") => {
    try {
      setActionInProgress(true);
      const endpoint = type === 'user' 
        ? `/users/admin/verify/${id}` 
        : `/properties/admin/verify/${id}`;

      await API.put(endpoint, { status, reason });
      
      const successMessage = status === 'VERIFIED' 
        ? `Successfully approved ${type === 'user' ? 'user identity' : 'property listing'}!` 
        : `Item marked as rejected with reason provided.`;
      
      setActionSuccessMsg(successMessage);
      toast.success(successMessage);
      setTimeout(() => setActionSuccessMsg(''), 4000);

      setSelectedReview(null);
      setShowRejectInput(false);
      setRejectionReason('');
      fetchData(); // Refresh counts and queues
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed. Please verify network connection.");
    } finally {
      setActionInProgress(false);
    }
  };

  // Filter queues by search query
  const filteredUsers = userQueue.filter(u => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    const name = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    const docType = (u.kycDocuments?.[0]?.docType || '').toLowerCase();
    const role = (u.role || '').toLowerCase();
    return name.includes(q) || email.includes(q) || docType.includes(q) || role.includes(q);
  });

  const filteredProps = propQueue.filter(p => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    const title = (p.title || '').toLowerCase();
    const city = (p.location?.city || '').toLowerCase();
    const address = (p.location?.address || '').toLowerCase();
    const ownerName = `${p.owner?.firstName || ''} ${p.owner?.lastName || ''}`.toLowerCase();
    return title.includes(q) || city.includes(q) || address.includes(q) || ownerName.includes(q);
  });

  const rejectionPresets = [
    "Blurry or unreadable photo / document",
    "Name on ID does not match account name",
    "Document is expired or invalid",
    "Unsupported government document type",
    "Ownership proof deed is missing or incomplete"
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 text-ink space-y-8">
      
      {/* 1. TOP HEADER & BREADCRUMB */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-line pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link 
              to="/" 
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition"
            >
              <ArrowLeft size={14} /> Admin Home
            </Link>
            <span className="text-ink-faint">•</span>
            <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck size={12} /> Compliance & Verification
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
            Identity & Property Verification
          </h1>
          <p className="text-ink-muted text-xs sm:text-sm font-medium mt-1">
            Audit government IDs, inspect ownership deeds, and approve pending platform listings.
          </p>
        </div>

        {/* REFRESH QUEUE BUTTON */}
        <button
          onClick={fetchData}
          disabled={loading}
          className="btn-executive-secondary px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer active:scale-95"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-primary" : ""} />
          Refresh Queue
        </button>
      </div>

      {/* SUCCESS TOAST MESSAGE */}
      {actionSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 px-4 py-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* 2. TAB CONTROLS & SEARCH BAR */}
      <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-line shadow-[var(--shadow-card)] flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* VIEW PILLS */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <button 
            onClick={() => { setView('users'); setSearch(''); }} 
            className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-2 cursor-pointer ${
 view === 'users' 
 ? 'btn-executive shadow-md text-white' 
 : 'bg-subtle text-ink-soft hover:text-ink hover:bg-subtle'
 }`}
          >
            <User size={14}/> User Identity ({userQueue.length})
          </button>
          <button 
            onClick={() => { setView('properties'); setSearch(''); }} 
            className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-all flex items-center gap-2 cursor-pointer ${
 view === 'properties' 
 ? 'btn-executive shadow-md text-white' 
 : 'bg-subtle text-ink-soft hover:text-ink hover:bg-subtle'
 }`}
          >
            <Building size={14}/> Property Deeds ({propQueue.length})
          </button>
        </div>

        {/* SEARCH BOX */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" size={16} />
          <input 
            type="text" 
            placeholder={view === 'users' ? "Search users by name, email, role..." : "Search PGs by title, city, owner..."} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-subtle rounded-xl font-medium text-xs sm:text-sm text-ink placeholder-ink-faint outline-none focus:border-primary border border-line transition"
          />
        </div>
      </div>

      {/* 3. CONTENT AREA */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="animate-spin text-primary" size={40} />
          <p className="text-[11px] font-semibold text-ink-muted">Loading Compliance Queue...</p>
        </div>
      ) : view === 'users' ? (
        
        /* USER KYC QUEUE */
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <p className="text-[11px] font-semibold text-ink-muted ">
              Pending User Identities ({filteredUsers.length})
            </p>
          </div>

          {filteredUsers.length > 0 ? (
            <div className="bg-surface rounded-2xl border border-line shadow-[var(--shadow-card)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-subtle border-b border-line">
                    <tr>
                      <th className="px-5 py-3.5 text-xs font-semibold text-ink-muted ">User Account</th>
                      <th className="px-5 py-3.5 text-xs font-semibold text-ink-muted ">Role</th>
                      <th className="px-5 py-3.5 text-xs font-semibold text-ink-muted ">Document Type</th>
                      <th className="px-5 py-3.5 text-xs font-semibold text-ink-muted ">Submitted</th>
                      <th className="px-5 py-3.5 text-xs font-semibold text-ink-muted text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredUsers.map(u => {
                      const doc = u.kycDocuments?.[0];
                      return (
                        <tr key={u._id} className="hover:bg-subtle/60 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <img 
                                src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.firstName + ' ' + (u.lastName || ''))}&background=E50914&color=fff`} 
                                alt={u.firstName}
                                className="w-10 h-10 rounded-xl object-cover border border-line" 
                              />
                              <div>
                                <p className="font-semibold text-ink text-sm">{u.firstName} {u.lastName}</p>
                                <p className="text-xs text-ink-muted">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              u.role === 'OWNER' 
                                ? 'bg-primary/20 text-primary border-primary/30' 
                                : 'bg-blue-50 text-blue-600 border-blue-200'
                            }`}>
                              {u.role || 'TENANT'}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="bg-subtle text-ink px-2.5 py-1 rounded-lg text-xs font-semibold ">
                              {doc?.docType || 'GOVT_ID'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-xs font-medium text-ink-muted">
                            {doc?.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Recent'}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => {
                                  setSelectedReview({ type: 'user', data: u });
                                  setShowRejectInput(false);
                                  setRejectionReason('');
                                }}
                                className="btn-executive px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-md active:scale-95"
                              >
                                <Eye size={12}/> Inspect ID
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-line rounded-2xl p-16 sm:p-24 text-center space-y-3 shadow-[var(--shadow-card)]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-ink">Identity Queue is Clear</h3>
              <p className="text-xs text-ink-faint font-extrabold ">
                NO USER KYC SUBMISSIONS ARE CURRENTLY PENDING APPROVAL.
              </p>
            </div>
          )}
        </div>
      ) : (

        /* PROPERTY VERIFICATION QUEUE */
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <p className="text-[11px] font-semibold text-ink-muted ">
              Pending Property Listings ({filteredProps.length})
            </p>
          </div>

          {filteredProps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProps.map(prop => {
                const legalDoc = prop.legalDocuments?.[0];
                return (
                  <div 
                    key={prop._id} 
                    className="bg-surface p-5 sm:p-6 rounded-2xl border border-line shadow-[var(--shadow-card)] space-y-4 text-ink hover:border-primary/40 transition"
                  >
                    {/* PROPERTY & OWNER HEADER */}
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <span className="text-[11px] font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">
                          {prop.category || 'PG'} • Pending Review
                        </span>
                        <h4 className="text-lg font-semibold text-ink tracking-tight mt-1.5">{prop.title}</h4>
                        <p className="text-xs font-semibold text-ink-muted flex items-center gap-1 mt-0.5">
                          <MapPin size={12} className="text-primary shrink-0"/> 
                          <span>{prop.location?.address ? `${prop.location.address}, ` : ''}{prop.location?.city || 'Address Pending'}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-semibold text-ink-muted block">Listed By</span>
                        <p className="text-xs font-semibold text-ink mt-0.5">{prop.owner?.firstName} {prop.owner?.lastName}</p>
                        <p className="text-xs text-ink-muted">{prop.owner?.email}</p>
                      </div>
                    </div>

                    {/* LEGAL DOCUMENT PREVIEW */}
                    <div className="bg-surface rounded-xl overflow-hidden border border-line relative group aspect-[16/9] flex items-center justify-center">
                      {legalDoc?.fileUrl ? (
                        <>
                          <img 
                            src={legalDoc.fileUrl} 
                            className="w-full h-full object-contain p-3" 
                            alt="Legal Proof Deed" 
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all backdrop-blur-[2px]">
                            <button 
                              onClick={() => window.open(legalDoc.fileUrl, '_blank')} 
                              className="btn-executive px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-1.5 shadow-xl cursor-pointer"
                            >
                              <ExternalLink size={14} /> View Full Document
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-ink-faint py-10">
                          <AlertCircle size={28} className="mb-1 text-ink-muted" />
                          <p className="font-semibold text-xs ">No Deed Attached</p>
                        </div>
                      )}
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex gap-2.5 pt-2 border-t border-line">
                      <button 
                        disabled={actionInProgress}
                        onClick={() => handleAction('property', prop._id, 'VERIFIED')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Check size={14} /> Approve PG
                      </button>
                      <button 
                        disabled={actionInProgress}
                        onClick={() => {
                          setSelectedReview({ type: 'property', data: prop });
                          setShowRejectInput(true);
                          setRejectionReason('');
                        }}
                        className="bg-primary/20 text-primary hover:bg-primary hover:text-white border border-primary/30 px-4 py-2.5 rounded-xl font-semibold text-xs transition active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-surface border border-line rounded-2xl p-16 sm:p-24 text-center space-y-3 shadow-[var(--shadow-card)]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
                <Building className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-ink">Property Queue is Clear</h3>
              <p className="text-xs text-ink-faint font-extrabold ">
                NO PENDING PROPERTY LISTINGS WAITING FOR VERIFICATION.
              </p>
            </div>
          )}
        </div>
      )}

      {/* 4. MODAL: DETAILED IDENTITY / DEED INSPECTION */}
      {selectedReview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-surface max-w-4xl w-full rounded-2xl border border-line shadow-[var(--shadow-card)] overflow-hidden flex flex-col md:flex-row text-ink animate-in zoom-in-95 duration-200">
            
            {/* LEFT: DOCUMENT IMAGE PREVIEW */}
            <div className="md:w-3/5 bg-subtle flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r border-line relative">
              {(() => {
                const docUrl = selectedReview.type === 'user' 
                  ? selectedReview.data.kycDocuments?.[0]?.fileUrl 
                  : selectedReview.data.legalDocuments?.[0]?.fileUrl;

                return docUrl ? (
                  <>
                    <img 
                      src={docUrl} 
                      className="max-h-[460px] w-full object-contain rounded-xl border border-line" 
                      alt="Document Proof"
                    />
                    <div className="mt-4 flex gap-2">
                      <button 
                        onClick={() => window.open(docUrl, '_blank')}
                        className="btn-executive-secondary px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <ExternalLink size={12}/> Open Full Resolution
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-20 text-ink-faint space-y-2">
                    <AlertCircle size={36} className="mx-auto" />
                    <p className="text-xs font-semibold ">Document File Missing</p>
                  </div>
                );
              })()}
            </div>
            
            {/* RIGHT: METADATA & ACTIONS */}
            <div className="md:w-2/5 p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[11px] font-semibold bg-primary/20 text-primary px-2.5 py-0.5 rounded border border-primary/30">
                      {selectedReview.type === 'user' 
                        ? `${selectedReview.data.kycDocuments?.[0]?.docType || 'GOVT_ID'} Verification`
                        : `${selectedReview.data.category || 'PG'} Deed Inspection`}
                    </span>
                    <h3 className="text-xl font-semibold text-ink tracking-tight mt-2">
                      {selectedReview.type === 'user' 
                        ? `${selectedReview.data.firstName} ${selectedReview.data.lastName}`
                        : selectedReview.data.title}
                    </h3>
                    <p className="text-xs text-ink-muted font-semibold mt-0.5">
                      {selectedReview.type === 'user' 
                        ? selectedReview.data.email
                        : `${selectedReview.data.location?.address ? selectedReview.data.location.address + ', ' : ''}${selectedReview.data.location?.city || ''}`}
                    </p>
                    {selectedReview.type === 'user' && selectedReview.data.phone && (
                      <p className="text-xs text-ink-faint font-medium">{selectedReview.data.phone}</p>
                    )}
                  </div>
                  <button 
                    onClick={() => { setSelectedReview(null); setShowRejectInput(false); }} 
                    className="p-1.5 bg-subtle rounded-xl text-ink-muted hover:text-white hover:bg-primary transition cursor-pointer"
                  >
                    <X size={16}/>
                  </button>
                </div>

                <div className="bg-subtle p-3 rounded-xl space-y-1 text-xs">
                  {selectedReview.type === 'user' ? (
                    <>
                      <div className="flex justify-between text-ink-muted font-semibold">
                        <span>Account Role:</span>
                        <span className="text-ink font-semibold">{selectedReview.data.role}</span>
                      </div>
                      <div className="flex justify-between text-ink-muted font-semibold">
                        <span>KYC Status:</span>
                        <span className="text-amber-700 font-semibold">{selectedReview.data.kycStatus || 'PENDING'}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-ink-muted font-semibold">
                        <span>Owner:</span>
                        <span className="text-ink font-semibold">{selectedReview.data.owner?.firstName} {selectedReview.data.owner?.lastName || ''}</span>
                      </div>
                      <div className="flex justify-between text-ink-muted font-semibold">
                        <span>Current Status:</span>
                        <span className="text-amber-700 font-semibold">{selectedReview.data.verificationStatus || 'PENDING'}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* REJECTION REASON SECTION */}
                {showRejectInput && (
                  <div className="space-y-2.5 p-3.5 bg-subtle rounded-xl border border-red-200 animate-in fade-in">
                    <p className="text-xs font-semibold text-red-600">Select or Enter Reason:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {rejectionPresets.slice(0, 3).map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRejectionReason(preset)}
                          className="text-[11px] font-semibold bg-subtle text-red-700 hover:bg-red-50 px-2 py-1 rounded border border-red-200 transition cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Specific note explaining what must be re-submitted..."
                      className="w-full bg-subtle p-2.5 rounded-lg text-xs text-ink placeholder-ink-faint border border-red-200 outline-none focus:border-primary"
                    />
                  </div>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="space-y-2.5 pt-4 border-t border-line">
                {!showRejectInput ? (
                  <>
                    <button 
                      disabled={actionInProgress}
                      onClick={() => handleAction(selectedReview.type, selectedReview.data._id, 'VERIFIED')} 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 disabled:opacity-50 transition"
                    >
                      <CheckCircle2 size={16}/> {selectedReview.type === 'user' ? 'Confirm & Verify Identity' : 'Approve & Publish PG'}
                    </button>
                    <button 
                      disabled={actionInProgress}
                      onClick={() => setShowRejectInput(true)} 
                      className="w-full bg-primary/20 text-primary hover:bg-primary hover:text-white border border-primary/30 py-2.5 rounded-xl font-semibold text-xs cursor-pointer transition active:scale-95"
                    >
                      Reject Submission
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      disabled={actionInProgress || !rejectionReason.trim()}
                      onClick={() => handleAction(selectedReview.type, selectedReview.data._id, 'REJECTED', rejectionReason)} 
                      className="flex-1 btn-executive py-2.5 rounded-xl font-semibold text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                    >
                      Submit Rejection
                    </button>
                    <button 
                      onClick={() => setShowRejectInput(false)} 
                      className="px-4 bg-subtle text-ink-soft hover:text-ink rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <p className="text-xs text-ink-faint font-semibold text-center">
                  Verification updates status across the platform immediately.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminKYC;
