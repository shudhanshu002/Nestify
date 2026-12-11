import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, Headphones, ShieldCheck, 
  HelpCircle, ChevronDown, ChevronUp, Wrench, ArrowRight,
  Mail, Sparkles
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';

const FAQ_DATA = [
  {
    category: 'Bookings & Escrow',
    q: 'How does the Nestify Zero-Brokerage & Escrow model work?',
    a: 'Nestify directly connects verified residents with building owners. We do not charge any brokerage fees. Your reservation fee is held securely in an audited escrow account until you complete physical check-in and verify that the room matches its listing.'
  },
  {
    category: 'Bookings & Escrow',
    q: 'What happens if the room does not match the photos or amenities?',
    a: 'Under our Move-In Guarantee, if your allocated room or key amenities (AC, Wi-Fi, power backup) differ from the verified listing, you can request an instant 100% refund or free relocation to another partner property within 24 hours.'
  },
  {
    category: 'Rent Extension',
    q: 'How do I extend my stay or rent online?',
    a: 'Open your "My Stays" tab, locate your active booking, and click "Extend Stay". You can choose quick presets (+15 days, +1 month, +2 months) or pick an exact check-out date. Nestify checks live calendar inventory in real time to prevent any overbooking and updates your official tax invoice automatically.'
  },
  {
    category: 'Rent Extension',
    q: 'Can I extend my stay if other guests have already booked the room?',
    a: 'Our strict night-by-night concurrency verification prevents overbooking. If all units of your room type are reserved for the extension window, the system prevents double-booking and suggests available dates.'
  },
  {
    category: 'Maintenance',
    q: 'How do I report room maintenance issues like Wi-Fi or plumbing?',
    a: 'Go to "My Stays" and click "Raise Ticket". Categorize the issue (Wi-Fi, Plumbing, Cleaning, Electric, etc.), choose the priority level, and describe the problem. The building manager is notified instantly and must log a resolution within 24 hours.'
  },
  {
    category: 'KYC & Safety',
    q: 'Why is government ID verification mandatory?',
    a: 'To maintain resident safety across all coliving and PG properties, every resident and property manager must complete digital identity verification (Aadhaar, Passport, or PAN) before check-in.'
  },
  {
    category: 'Payments & Receipts',
    q: 'How can I download my official GST tax invoice and payment receipt?',
    a: 'In "My Stays", click "Receipt" next to any booking. Your official tax invoice includes your SAC/HSN codes, itemized room tariffs, all recorded extension transactions, and is formatted for printing or saving as a PDF.'
  },
  {
    category: 'For Property Owners',
    q: 'How do building owners receive tenant payouts?',
    a: 'Once a tenant checks in successfully, rental settlements are credited to the verified landlord bank account on a scheduled weekly or monthly cycle, with transparent platform statements accessible from the Owner Dashboard.'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'ALL QUERIES' },
  { id: 'Bookings & Escrow', label: 'BOOKINGS & ESCROW' },
  { id: 'Rent Extension', label: 'RENT EXTENSION' },
  { id: 'Maintenance', label: 'MAINTENANCE & TICKETS' },
  { id: 'KYC & Safety', label: 'KYC & SAFETY' }
];

const HelpCenter = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { openChatWithAdmin, setIsChatOpen } = useChat();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState(0);

  const handleAdminChatClick = () => {
    if (!user) {
      navigate('/login', { state: { from: '/help' } });
      return;
    }
    openChatWithAdmin();
    setIsChatOpen(true);
  };

  const filteredFaqs = FAQ_DATA.filter(item => {
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
    const query = searchQuery.toLowerCase();
    const matchesQuery = !query || item.q.toLowerCase().includes(query) || item.a.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="pt-2 px-2 sm:px-4 md:px-8 max-w-5xl mx-auto space-y-8 text-ink pb-20">
      
      {/* 1. TOP HERO CARD */}
      <section className="bg-surface border border-line rounded-2xl p-6 sm:p-10 text-center space-y-4 shadow-[var(--shadow-card)] relative overflow-hidden">
        <span className="bg-brand/20 text-brand border border-brand/30 text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded tracking-wider inline-flex items-center gap-1">
          <Headphones size={12} className="text-brand" /> NESTIFY CARE & SUPPORT DESK
        </span>

        <h1 className="text-3xl sm:text-5xl font-bold text-ink tracking-wide">
          How can we help your stay?
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted max-w-xl mx-auto leading-relaxed">
          Search answers to common questions about bookings, rent extensions, move-in guarantees, or chat live with an administrator.
        </p>

        {/* Search Box */}
        <div className="max-w-xl mx-auto relative pt-2">
          <Search size={16} className="w-4 h-4 text-ink-faint absolute left-4 top-5" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search queries e.g. extend rent, refund, maintenance..." 
            className="w-full bg-subtle border border-line rounded-2xl pl-11 pr-4 py-3 text-xs text-ink outline-none focus:border-line transition"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-5 text-xs text-ink-muted hover:text-ink cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Quick Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button 
            onClick={handleAdminChatClick}
            className="btn-red-glow text-white font-extrabold text-xs uppercase px-4 py-2.5 rounded-xl flex items-center gap-2 shadow cursor-pointer"
          >
            <Headphones className="w-4 h-4" /> CHAT WITH ADMIN
          </button>
          <Link 
            to="/my-bookings"
            className="bg-subtle hover:bg-subtle text-ink-soft border border-line-strong text-xs font-bold uppercase px-4 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            <Wrench className="w-4 h-4 text-brand" /> RAISE ISSUE TICKET
          </Link>
        </div>
      </section>

      {/* 2. 3 QUICK CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div 
          onClick={handleAdminChatClick}
          className="bg-surface border border-line hover:border-line-strong rounded-2xl p-5 space-y-2 transition shadow-[var(--shadow-card)] cursor-pointer group"
        >
          <Headphones className="w-6 h-6 text-brand group- transition-transform" />
          <h3 className="text-sm font-semibold text-ink">Live Admin Chat</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Connect directly with a dedicated platform administrator for dispute resolution, refunds, and stay assistance.
          </p>
          <span className="text-brand text-xs font-bold group-hover:underline pt-1 block">
            OPEN CHAT DRAWER &gt;
          </span>
        </div>

        {/* Card 2 */}
        <Link 
          to="/my-bookings"
          className="bg-surface border border-line hover:border-line-strong rounded-2xl p-5 space-y-2 transition shadow-[var(--shadow-card)] block group"
        >
          <Wrench className="w-6 h-6 text-amber-500 group- transition-transform" />
          <h3 className="text-sm font-semibold text-ink">Property Issue Hub</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Raise maintenance tickets for Wi-Fi, plumbing, cleaning, or electrical repairs directly to building owners.
          </p>
          <span className="text-amber-700 text-xs font-bold group-hover:underline pt-1 block">
            MANAGE MY TICKETS &gt;
          </span>
        </Link>

        {/* Card 3 */}
        <div className="bg-surface border border-line rounded-2xl p-5 space-y-2 shadow-[var(--shadow-card)]">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <h3 className="text-sm font-semibold text-ink">Escrow Protection</h3>
          <p className="text-xs text-ink-muted leading-relaxed">
            Every booking is protected by zero-brokerage escrow. 100% refund guaranteed if the property does not match descriptions.
          </p>
          <span className="text-[10px] text-ink-faint block pt-1 uppercase font-bold tracking-wider">
            AUDIT STANDARD • VERIFIED 24/7
          </span>
        </div>
      </section>

      {/* 3. FAQ ACCORDION */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold uppercase text-brand tracking-wider block">KNOWLEDGE BASE</span>
            <h2 className="text-2xl font-bold text-ink">Frequently Asked Questions</h2>
          </div>
          
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-bold no-scrollbar">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-full transition cursor-pointer shrink-0 ${
 selectedCategory === cat.id
 ? 'bg-brand text-white shadow'
 : 'bg-subtle text-ink-muted hover:text-ink'
 }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div 
                key={idx}
                className="bg-surface border border-line rounded-xl overflow-hidden shadow-md"
              >
                <div 
                  onClick={() => setExpandedFaq(isOpen ? null : idx)} 
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-canvas/50 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-brand shrink-0" />
                    <h4 className="text-xs font-bold text-ink">{faq.q}</h4>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-brand shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
                  )}
                </div>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-ink-muted leading-relaxed border-t border-line bg-surface/95 shadow-sm">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BOTTOM DIRECT CHANNELS */}
      <section className="bg-surface border border-line rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[var(--shadow-card)]">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase text-brand tracking-wider block">DIRECT CHANNELS</span>
          <h3 className="text-lg font-semibold text-ink">Still have an unresolved query?</h3>
          <p className="text-xs text-ink-muted max-w-xl">
            Our platform grievance officers and support team are available 24/7 to resolve disputes, review audits, and guarantee resident safety.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button 
            onClick={handleAdminChatClick}
            className="btn-red-glow text-white text-xs font-bold uppercase px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Headphones className="w-4 h-4" /> OPEN CHAT WITH ADMIN
          </button>
          <a 
            href="mailto:care@nestify.com" 
            className="bg-subtle hover:bg-subtle border border-line-strong text-ink-soft text-xs font-bold uppercase px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
          >
            <Mail className="w-4 h-4" /> CARE@NESTIFY.COM
          </a>
        </div>
      </section>

    </div>
  );
};

export default HelpCenter;
