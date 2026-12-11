import { useState, useEffect, useContext } from 'react';
import API from '../api/client';
import PropertyCard from '../components/PropertyCard';
import PropertyHorizontalCard from '../components/PropertyHorizontalCard';
import PropertyMap from '../components/PropertyMap';
import CategoryFilter from '../components/CategoryFilter';

import { 
  Search, Loader2, Sparkles, MapPin, ShieldCheck, 
  Utensils, Zap, Wifi, Star, ArrowRight, LayoutGrid, 
  List, Map as MapIcon, ChevronRight, ChevronDown, Gift, 
  CheckCircle2, X, Building2, Clock, Lock, FileText, 
  Check, HelpCircle, Quote, UserCheck, ThumbsUp, Calendar, 
  CreditCard, Shield, Bed, Eye
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import OwnerHome from '../components/home/OwnerHome';
import AdminHome from '../components/home/AdminHome';

const CITY_VIDEOS = [
  {
    city: 'Gurugram',
    tag: 'Cyber City & DLF Executive Suites',
    url: 'https://videos.pexels.com/video-files/7578552/7578552-hd_1920_1080_30fps.mp4'
  },
  {
    city: 'Bengaluru',
    tag: 'Koramangala & Tech Corridors',
    url: 'https://videos.pexels.com/video-files/7578544/7578544-hd_1920_1080_30fps.mp4'
  },
  {
    city: 'Mumbai',
    tag: 'Powai & BKC Business Residences',
    url: 'https://videos.pexels.com/video-files/3773486/3773486-hd_1920_1080_30fps.mp4'
  },
  {
    city: 'Hyderabad',
    tag: 'HITEC City & Financial District',
    url: 'https://videos.pexels.com/video-files/10433645/10433645-hd_1920_1080_25fps.mp4'
  },
  {
    city: 'Pune',
    tag: 'Hinjewadi & Viman Nagar Hubs',
    url: 'https://videos.pexels.com/video-files/3121459/3121459-hd_1920_1080_24fps.mp4'
  }
];

const POPULAR_HUBS = [
  { city: 'Gurugram', label: 'Cyber City, Golf Course & DLF', avgPrice: '₹11,500', tag: 'NCR Corporate', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80' },
  { city: 'Noida', label: 'Sector 62, 125 & Expressway', avgPrice: '₹7,500', tag: 'NCR Tech & Campus', image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80' },
  { city: 'Bengaluru', label: 'Koramangala, HSR & Whitefield', avgPrice: '₹10,500', tag: 'South Tech Hub', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80' },
  { city: 'Hyderabad', label: 'HITEC City & Gachibowli', avgPrice: '₹9,200', tag: 'Deccan Cyber Hub', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80' },
  { city: 'Mumbai', label: 'Powai, BKC & Andheri East', avgPrice: '₹15,500', tag: 'West Financial Hub', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80' },
  { city: 'Pune', label: 'Hinjewadi IT & Viman Nagar', avgPrice: '₹8,200', tag: 'West Education & IT', image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80' },
  { city: 'Kolkata', label: 'Salt Lake Sector V & New Town', avgPrice: '₹7,200', tag: 'East IT & Academic', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
  { city: 'Kota', label: 'Landmark City & Talwandi', avgPrice: '₹6,400', tag: 'JEE & Medical Hub', image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80' },
];

const RESIDENT_REVIEWS = [
  {
    name: 'Ananya Sharma',
    role: 'Software Engineer at Google',
    city: 'Gurugram (Cyber City)',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    text: 'Finding a PG near DLF Cyber City with true high-speed fiber Wi-Fi and hygienic food was impossible until Nestify. The in-app ticket resolved a geyser issue in under two hours!'
  },
  {
    name: 'Rohan Mehra',
    role: 'B.Tech Student (Final Year)',
    city: 'Noida (Sector 62)',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    text: 'The extend rent feature made my semester extension completely seamless. No awkward calls to brokers, zero brokerage, and I received my digital tax invoice instantly.'
  },
  {
    name: 'Dr. Rajesh Verma',
    role: 'Parent of Pre-Med Resident',
    city: 'Kota (Landmark City)',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    text: 'As parents living in Jaipur, knowing our daughter is in a physically audited PG with biometric security, verified warden KYC, and wholesome meals gives our family 100% peace of mind.'
  }
];

const FAQS = [
  {
    q: 'How does the Zero Brokerage Guarantee work?',
    a: 'Nestify connects you directly with verified landlords and building operators. There are no middlemen, no commission fees, and no hidden broker charges. What you see on the platform is the exact rent you pay.'
  },
  {
    q: 'How are Nestify properties verified and audited?',
    a: 'Every property undergoes our mandatory 35-point physical audit covering fire safety, CCTV coverage, high-speed fiber bandwidth, water purification, kitchen hygiene, and room measurements before going live.'
  },
  {
    q: 'What is the Move-In Escrow Protection?',
    a: 'When you book a stay on Nestify, your advance token is held in secure digital escrow. It is only released to the property owner after you complete your physical check-in and verify room specifications.'
  },
  {
    q: 'Can I extend my stay if my internship or semester continues?',
    a: 'Yes! Simply open your "My Stays" tab and click "Extend Stay". Nestify checks live room calendar availability in real time and increases your check-out date with automated digital payment.'
  },
  {
    q: 'How does maintenance support work during my stay?',
    a: 'Residents can raise a ticket directly in-app for Wi-Fi, plumbing, cleaning, or electrical issues. You get live progress alerts from the owner, and you can rate the quality of the fix once solved.'
  }
];

const TenantDiscoveryHome = ({ user }) => {
    // Public & Resident Discovery Experience
    const [properties, setProperties] = useState([]);
    const [category, setCategory] = useState('all');
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [residentType, setResidentType] = useState('ALL');
    const [budgetFilter, setBudgetFilter] = useState('ALL');
    const [homeView, setHomeView] = useState('collections'); // 'collections', 'grid', 'map'
    const [expandedFaq, setExpandedFaq] = useState(null);
    const [peekProperty, setPeekProperty] = useState(null);
    const navigate = useNavigate();
    const [currentVideoIdx, setCurrentVideoIdx] = useState(0);

    // Auto-cycle city background videos smoothly
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentVideoIdx((prev) => (prev + 1) % CITY_VIDEOS.length);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const handleQuickCity = (cityName) => {
        setSearch(cityName);
        const idx = CITY_VIDEOS.findIndex(v => 
            v.city.toLowerCase().includes(cityName.toLowerCase()) || 
            cityName.toLowerCase().includes(v.city.toLowerCase())
        );
        if (idx !== -1) {
            setCurrentVideoIdx(idx);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set('city', search.trim());
        if (residentType !== 'ALL') params.set('gender', residentType);
        if (category !== 'all') params.set('category', category);
        if (budgetFilter === 'BUDGET') params.set('maxPrice', '8500');
        if (budgetFilter === 'LUXURY') params.set('minPrice', '12000');
        navigate(`/search?${params.toString()}`);
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const propRes = await API.get(
                  category === 'all' 
                    ? '/properties/search' 
                    : `/properties/search?category=${category}`
                );
                setProperties(propRes.data.data || []);
            } catch (err) {
                console.error('Sync Error:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [category]);

    // Partition properties into collections
    const flagshipStays = properties.filter(p => 
      p.tier === 'FLAGSHIP' || p.tier === 'LUXURY' || (!p.tier && (p.basePrice >= 9000 || p.averageRating >= 4.4))
    ).slice(0, 6);
    
    const budgetStays = properties.filter(p => 
      p.tier === 'BUDGET' || (!p.tier && p.basePrice <= 8500)
    ).slice(0, 6);

    const topRatedStays = [...properties].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0)).slice(0, 6);
    const top5Trending = [...properties].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0)).slice(0, 5);
    const spotlightProperty = properties.find(p => p.tier === 'FLAGSHIP' || p.tier === 'LUXURY') || properties[0];
    const spotlightImage = spotlightProperty?.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80';
    const spotlightPrice = (spotlightProperty?.rooms || []).map(r => r.basePrice).filter(p => typeof p === 'number' && p > 0)[0] || spotlightProperty?.basePrice || 8500;

    return (
        <div className="space-y-16 sm:space-y-20 text-ink pb-8">
            
            {/* 1. HERO: headline, pill search bar, and a rounded city video card */}
            <section className="container mx-auto px-4 pt-6 sm:pt-10">
                <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
                    <div className="space-y-7">
                        <div className="inline-flex items-center gap-2 bg-brand-soft text-brand-dark px-3 py-1.5 rounded-full text-xs font-semibold">
                            <ShieldCheck size={14} />
                            Every listing visited and verified
                        </div>

                        <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight text-ink leading-[1.05]">
                            Find a room that<br className="hidden sm:block" /> feels like <span className="text-brand">home</span>.
                        </h1>

                        <p className="text-ink-muted text-base sm:text-lg max-w-lg leading-relaxed">
                            Verified PGs, hostels and co-living spaces across India. No brokerage, and you deal with the owner directly.
                        </p>

                        {/* Pill search bar */}
                        <form onSubmit={handleSearch} className="bg-surface rounded-3xl md:rounded-full border border-line shadow-[var(--shadow-pill)] p-2 flex flex-col md:flex-row md:items-center gap-1 max-w-2xl">
                            <label className="flex-grow flex flex-col px-5 py-2 rounded-full hover:bg-subtle transition cursor-text">
                                <span className="text-[11px] font-bold text-ink uppercase tracking-wide">Where</span>
                                <input
                                    type="text"
                                    placeholder="City, area or college"
                                    className="w-full outline-none text-sm text-ink placeholder-ink-faint bg-transparent"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </label>

                            <span className="hidden md:block w-px h-8 bg-line" />

                            <div className="flex flex-col px-5 py-2 rounded-full hover:bg-subtle transition">
                                <span className="text-[11px] font-bold text-ink uppercase tracking-wide">For</span>
                                <div className="flex gap-1 mt-0.5">
                                    {[
                                      { id: 'ALL', label: 'Anyone' },
                                      { id: 'MALE', label: 'Boys' },
                                      { id: 'FEMALE', label: 'Girls' }
                                    ].map(g => (
                                      <button
                                        type="button"
                                        key={g.id}
                                        onClick={() => setResidentType(g.id)}
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition cursor-pointer ${
                                          residentType === g.id
                                            ? 'bg-ink text-white'
                                            : 'text-ink-muted hover:text-ink'
                                        }`}
                                      >
                                        {g.label}
                                      </button>
                                    ))}
                                </div>
                            </div>

                            <span className="hidden md:block w-px h-8 bg-line" />

                            <label className="hidden sm:flex flex-col px-5 py-2 rounded-full hover:bg-subtle transition cursor-pointer">
                                <span className="text-[11px] font-bold text-ink uppercase tracking-wide">Budget</span>
                                <select
                                  value={budgetFilter}
                                  onChange={(e) => setBudgetFilter(e.target.value)}
                                  className="bg-transparent text-sm text-ink-muted outline-none cursor-pointer -ml-1"
                                >
                                  <option value="ALL">Any budget</option>
                                  <option value="BUDGET">Under ₹8,500</option>
                                  <option value="LUXURY">₹12k and up</option>
                                </select>
                            </label>

                            <button
                                type="submit"
                                aria-label="Search"
                                className="btn-executive rounded-full h-12 md:w-12 px-5 md:px-0 shrink-0 cursor-pointer"
                            >
                                <Search size={18} /><span className="md:hidden text-sm">Search</span>
                            </button>
                        </form>

                        {/* Popular cities */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm text-ink-muted mr-1">Popular:</span>
                            {['Bengaluru', 'Gurugram', 'Noida', 'Pune', 'Hyderabad', 'Mumbai', 'Kota'].map(c => (
                                <button
                                    key={c}
                                    onClick={() => handleQuickCity(c)}
                                    className="px-3.5 py-1.5 rounded-full bg-surface border border-line text-ink-soft text-sm hover:border-ink hover:text-ink transition cursor-pointer"
                                >
                                    {c}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm text-ink-muted">
                            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Zero brokerage</span>
                            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Verified owners</span>
                            <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> Secure online payment</span>
                        </div>
                    </div>

                    {/* City video card */}
                    <div className="relative">
                        <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-[2rem] overflow-hidden bg-muted shadow-[var(--shadow-card-hover)]">
                            <video
                                key={CITY_VIDEOS[currentVideoIdx].url}
                                autoPlay
                                loop
                                muted
                                playsInline
                                poster={spotlightImage}
                                className="absolute inset-0 w-full h-full object-cover"
                            >
                                <source src={CITY_VIDEOS[currentVideoIdx].url} type="video/mp4" />
                            </video>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                            <div className="absolute left-5 right-5 bottom-5 flex items-end justify-between gap-3">
                                <div className="text-white">
                                    <p className="text-xl font-bold font-display">{CITY_VIDEOS[currentVideoIdx].city}</p>
                                    <p className="text-sm text-white/80">{CITY_VIDEOS[currentVideoIdx].tag}</p>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur px-2.5 py-2 rounded-full">
                                    {CITY_VIDEOS.map((v, i) => (
                                        <button
                                            key={v.city}
                                            onClick={() => setCurrentVideoIdx(i)}
                                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                                currentVideoIdx === i ? 'w-5 bg-brand' : 'w-1.5 bg-ink/25 hover:bg-ink/50'
                                            }`}
                                            title={`Show ${v.city}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Floating rating card */}
                        <div className="hidden sm:flex absolute -left-6 top-10 bg-surface rounded-2xl shadow-[var(--shadow-card-hover)] border border-line px-4 py-3 items-center gap-3">
                            <span className="w-10 h-10 rounded-full bg-brand-soft text-brand flex items-center justify-center"><Star size={18} className="fill-current" /></span>
                            <div>
                                <p className="text-sm font-bold text-ink">4.8 average rating</p>
                                <p className="text-xs text-ink-muted">from verified residents</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. CATEGORY SELECTOR & VIEW SWITCHER */}
            <section className="container mx-auto px-4 flex flex-col md:flex-row justify-between md:items-end gap-4 border-b border-line">
                <CategoryFilter active={category} onChange={setCategory} />

                {/* View Mode Switcher */}
                <div className="flex bg-subtle p-1 rounded-full shrink-0 mb-3">
                    <button
                        onClick={() => setHomeView('collections')}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                            homeView === 'collections' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                        }`}
                    >
                        <Sparkles size={14} /> Curated
                    </button>
                    <button
                        onClick={() => setHomeView('grid')}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                            homeView === 'grid' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                        }`}
                    >
                        <LayoutGrid size={14} /> Grid
                    </button>
                    <button
                        onClick={() => setHomeView('map')}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                            homeView === 'map' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                        }`}
                    >
                        <MapIcon size={14} /> Map
                    </button>
                </div>
            </section>

            {/* 3. CONTENT ACCORDING TO VIEW */}
            {loading ? (
                <div className="py-24 flex flex-col items-center justify-center">
                    <Loader2 className="animate-spin text-brand mb-3" size={38} />
                    <p className="text-xs font-medium text-ink-muted">Loading verified properties...</p>
                </div>
            ) : homeView === 'map' ? (
                /* LIVE INTERACTIVE MAP EXPLORER */
                <section className="container mx-auto px-4 space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">Map Explorer</h2>
                            <p className="text-xs text-ink-muted mt-1">
                                Explore pricing across localities and select markers to preview availability
                            </p>
                        </div>
                        <Link 
                            to="/search?view=map" 
                            className="text-xs font-semibold text-brand hover:underline flex items-center gap-1"
                        >
                            Full Screen Map <ChevronRight size={14} />
                        </Link>
                    </div>
                    <div className="h-[600px] w-full rounded-2xl overflow-hidden shadow-xl border border-line">
                        <PropertyMap properties={properties} height="600px" />
                    </div>
                </section>
            ) : homeView === 'grid' ? (
                /* ALL PROPERTIES GRID VIEW */
                <section className="container mx-auto px-4 space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                            Available Residences ({properties.length})
                        </h2>
                        <Link 
                            to="/search" 
                            className="text-xs font-semibold text-brand hover:underline flex items-center gap-1"
                        >
                            Advanced Search & Filters <ChevronRight size={14} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map((item) => (
                            <PropertyCard key={item._id} property={item} onPeek={setPeekProperty} />
                        ))}
                    </div>
                </section>
            ) : (
                /* CURATED EDITORIAL RAILS VIEW */
                <div className="space-y-16 sm:space-y-20">
                    
                    {/* FEATURED STAY */}
                    {spotlightProperty && (
                        <section className="container mx-auto px-4">
                            <div className="grid md:grid-cols-2 gap-0 rounded-[2rem] overflow-hidden bg-subtle">
                                <div className="relative h-72 md:h-auto md:min-h-[380px]">
                                    <img
                                        src={spotlightImage}
                                        alt={spotlightProperty.title}
                                        className="absolute inset-0 w-full h-full object-cover"
                                    />
                                </div>
                                <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="bg-brand text-white text-xs font-semibold px-3 py-1 rounded-full">Featured stay</span>
                                        <span className="bg-surface text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1"><ShieldCheck size={13} /> Verified</span>
                                        <span className="bg-surface text-ink-soft text-xs font-medium px-3 py-1 rounded-full">Zero brokerage</span>
                                    </div>
                                    <h2 className="text-2xl sm:text-4xl font-bold text-ink tracking-tight">
                                        {spotlightProperty.title}
                                    </h2>
                                    <p className="text-sm sm:text-base text-ink-muted line-clamp-3 leading-relaxed">
                                        {spotlightProperty.description || 'Verified co-living with full power backup, a quiet study area and fast fibre internet.'}
                                    </p>
                                    <p className="text-sm text-ink-muted flex items-center gap-1.5">
                                        <MapPin size={15} className="text-ink-faint" />
                                        {spotlightProperty.location?.city}{spotlightProperty.location?.state ? `, ${spotlightProperty.location.state}` : ''}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-3 pt-2">
                                        <button
                                            onClick={() => navigate(`/property/${spotlightProperty._id}`)}
                                            className="btn-executive font-semibold text-sm px-6 py-3 cursor-pointer tabular-nums"
                                        >
                                            View from ₹{spotlightPrice.toLocaleString()}/night
                                        </button>
                                        <button
                                            onClick={() => setPeekProperty(spotlightProperty)}
                                            className="btn-executive-secondary font-semibold text-sm px-6 py-3 cursor-pointer"
                                        >
                                            <Eye size={16} /> Quick look
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* TOP 5 TRENDING PGS RAIL */}
                    {top5Trending.length > 0 && (
                        <section className="container mx-auto px-4 space-y-5">
                            <div className="flex justify-between items-end">
                                <div>
                                    <span className="executive-eyebrow block mb-1">Popular right now</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                                        Trending this week
                                    </h2>
                                </div>
                                <span className="text-xs text-ink-muted font-medium hidden sm:block">
                                    Based on resident bookings
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                {top5Trending.map((p, idx) => {
                                    const pImg = p.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80';
                                    const pPrice = (p.rooms || []).map(r => r.basePrice).filter(x => typeof x === 'number' && x > 0)[0] || p.basePrice || 7500;

                                    return (
                                        <div 
                                            key={p._id} 
                                            className="cursor-pointer group flex flex-col"
                                            onClick={() => setPeekProperty(p)}
                                        >
                                            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                                                <img 
                                                    src={pImg} 
                                                    alt={p.title} 
                                                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" 
                                                />
                                                <span className="absolute top-3 left-3 text-xs font-bold bg-surface/95 text-ink px-2.5 py-1 rounded-full shadow-sm">
                                                    #{idx + 1} this week
                                                </span>
                                            </div>
                                            <div className="pt-3 space-y-0.5">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4 className="font-semibold text-[15px] text-ink truncate">{p.title}</h4>
                                                    {p.averageRating > 0 && <span className="text-sm text-ink flex items-center gap-1 shrink-0"><Star size={13} className="fill-current" />{p.averageRating.toFixed(1)}</span>}
                                                </div>
                                                <p className="text-sm text-ink-muted truncate">{p.location?.city || 'India'}</p>
                                                <p className="text-sm text-ink tabular-nums pt-1"><span className="font-semibold">₹{pPrice.toLocaleString()}</span><span className="text-ink-muted"> night</span></p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}

                    {/* RAIL 1: NESTIFY FLAGSHIP & LUXURY */}
                    {flagshipStays.length > 0 && (
                        <section className="container mx-auto px-4 space-y-6">
                            <div className="flex justify-between items-end">
                                <div>
                                    <span className="executive-eyebrow block mb-1">Premium stays</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                                        Premium rooms and suites
                                    </h2>
                                    <p className="text-xs sm:text-sm text-ink-muted mt-1">
                                        Private bathrooms, AC, daily housekeeping and secure entry
                                    </p>
                                </div>
                                <Link 
                                    to="/search?collection=LUXURY" 
                                    className="text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand flex items-center gap-1 shrink-0"
                                >
                                    View All ({flagshipStays.length}) <ChevronRight size={14} />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {flagshipStays.map((item) => (
                                    <PropertyCard key={item._id} property={item} onPeek={setPeekProperty} />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* RAIL 2: POCKET-FRIENDLY STUDENT PICKS */}
                    {budgetStays.length > 0 && (
                        <section className="container mx-auto px-4 space-y-6">
                            <div className="flex justify-between items-end">
                                <div>
                                    <span className="executive-eyebrow block mb-1">Students and freshers</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                                        Great value under ₹8,500
                                    </h2>
                                    <p className="text-xs sm:text-sm text-ink-muted mt-1">
                                        Wi-Fi, laundry and home-style meals included
                                    </p>
                                </div>
                                <Link 
                                    to="/search?collection=BUDGET" 
                                    className="text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand flex items-center gap-1 shrink-0"
                                >
                                    View All ({budgetStays.length}) <ChevronRight size={14} />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {budgetStays.map((item) => (
                                    <PropertyCard key={item._id} property={item} onPeek={setPeekProperty} />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* RAIL 3: TOP RATED BY RESIDENTS */}
                    {topRatedStays.length > 0 && (
                        <section className="container mx-auto px-4 space-y-6">
                            <div className="flex justify-between items-end">
                                <div>
                                    <span className="executive-eyebrow flex items-center gap-1.5 mb-1">
                                        <Star size={13} className="fill-current" /> Rated 4.5 and above
                                    </span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                                        Loved by residents
                                    </h2>
                                    <p className="text-xs sm:text-sm text-ink-muted mt-1">
                                        Top marks for comfort, clean food and helpful owners
                                    </p>
                                </div>
                                <Link 
                                    to="/search?minRating=4.5" 
                                    className="text-sm font-semibold text-ink underline underline-offset-4 hover:text-brand flex items-center gap-1 shrink-0"
                                >
                                    See all top rated <ChevronRight size={14} />
                                </Link>
                            </div>

                            <div className="space-y-5">
                                {topRatedStays.slice(0, 3).map((item) => (
                                    <PropertyHorizontalCard key={item._id} property={item} />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* RAIL 4: BROWSE BY MAJOR TECH & STUDENT HUBS */}
                    <section className="container mx-auto px-4 space-y-6">
                        <div>
                            <span className="executive-eyebrow flex items-center gap-1.5 mb-1">
                                <MapPin size={13} /> Cities
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                                Explore by city
                            </h2>
                            <p className="text-xs sm:text-sm text-ink-muted mt-1">
                                Verified stays within 15 minutes of offices and campuses
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {POPULAR_HUBS.map((hub) => (
                                <div
                                    key={hub.city}
                                    onClick={() => navigate(`/search?city=${encodeURIComponent(hub.city)}`)}
                                    className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer bg-muted"
                                >
                                    <img 
                                        src={hub.image} 
                                        alt={hub.city}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                                    <div className="absolute top-3 left-3">
                                      <span className="bg-surface/95 text-[11px] font-semibold px-2.5 py-1 rounded-full text-ink">
                                        {hub.tag}
                                      </span>
                                    </div>
                                    <div className="absolute bottom-4 left-4 right-4 text-white">
                                        <h3 className="text-lg font-bold tracking-tight leading-tight">
                                            {hub.city}
                                        </h3>
                                        <p className="text-xs text-white/80 truncate mt-0.5">
                                            {hub.label}
                                        </p>
                                        <p className="text-sm font-semibold text-white tabular-nums mt-1">
                                            From {hub.avgPrice}/night
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                </div>
            )}

            {/* 4. THE NESTIFY ADVANTAGE (COMPARISON MATRIX) */}
            <section className="container mx-auto px-4 pt-10">
                <div className="bg-subtle rounded-[2rem] p-6 sm:p-10 md:p-14 relative overflow-hidden">
                    <div className="max-w-3xl mb-10">
                        <span className="executive-eyebrow flex items-center gap-1.5 mb-2">
                            <ShieldCheck size={14} /> Why Nestify
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-ink">
                            Renting without the usual headaches
                        </h2>
                        <p className="text-ink-muted text-sm mt-2 leading-relaxed">
                            Finding a PG usually means broker fees, photos that don't match the room, and cash deals. Here is how Nestify is different.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-line text-xs font-semibold uppercase tracking-wider text-ink-muted">
                                    <th className="pb-3.5 w-1/3"></th>
                                    <th className="pb-3.5 w-1/3 text-ink-faint">The usual way</th>
                                    <th className="pb-3.5 w-1/3 text-brand">With Nestify</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line text-sm">
                                {[
                                    {
                                        feature: 'Brokerage & Commission',
                                        traditional: '1 to 2 months rent charged upfront',
                                        nestify: '₹0 Brokerage — Direct owner reservation'
                                    },
                                    {
                                        feature: 'Room Verification',
                                        traditional: 'Unverified listings, unexpected surprises on arrival',
                                        nestify: 'Physically audited Wi-Fi, AC, and dimensions'
                                    },
                                    {
                                        feature: 'Advance Payment Safety',
                                        traditional: 'Informal cash advances with no protection',
                                        nestify: 'Digital Escrow held safely until physical check-in'
                                    },
                                    {
                                        feature: 'Maintenance & Repairs',
                                        traditional: 'Delayed or untracked phone requests',
                                        nestify: 'Tracked in-app ticketing with satisfaction audits'
                                    },
                                    {
                                        feature: 'Stay Extensions',
                                        traditional: 'Manual renegotiations and rate uncertainty',
                                        nestify: '1-click online extension with live calendar lock'
                                    },
                                    {
                                        feature: 'Rental Invoicing',
                                        traditional: 'Handwritten slips unsuitable for HRA claims',
                                        nestify: 'Compliant GST tax invoices issued automatically'
                                    }
                                ].map((row, idx) => (
                                    <tr key={idx}>
                                        <td className="py-4 font-medium text-ink flex items-center gap-2">
                                                                                        <span>{row.feature}</span>
                                        </td>
                                        <td className="py-4 text-ink-faint">{row.traditional}</td>
                                        <td className="py-4 text-ink font-medium flex items-center gap-1.5">
                                            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" /> {row.nestify}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* 5. HOW IT WORKS (3-STEP LIVING LIFECYCLE) */}
            <section className="container mx-auto px-4 space-y-10">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                    <span className="executive-eyebrow">How it works</span>
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink">Move in, in three steps</h2>
                    <p className="text-ink-muted text-sm">From finding a room to moving in, everything happens in one place.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            step: '01',
                            title: 'Search and compare',
                            desc: 'Filter verified rooms by city, budget, food and distance to your office or college. Prices are shown upfront.',
                            badge: 'Verified'
                        },
                        {
                            step: '02',
                            title: 'Book safely online',
                            desc: 'Pay a small advance online. It is held safely until you move in, and there is no brokerage.',
                            badge: 'Secure'
                        },
                        {
                            step: '03',
                            title: 'Move in and relax',
                            desc: 'Raise maintenance requests in the app and extend your stay in one tap.',
                            badge: '24/7 help'
                        }
                    ].map((card, i) => (
                        <div key={i} className="bg-surface p-7 rounded-3xl border border-line flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <span className="w-12 h-12 rounded-2xl bg-brand-soft text-brand font-display text-lg font-extrabold flex items-center justify-center">
                                        {Number(card.step)}
                                    </span>
                                    <span className="text-xs font-semibold bg-subtle text-ink-soft px-3 py-1 rounded-full">
                                        {card.badge}
                                    </span>
                                </div>
                                <h3 className="text-xl font-semibold text-ink tracking-tight mb-2">{card.title}</h3>
                                <p className="text-ink-muted text-sm leading-relaxed">{card.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. VERIFIED RESIDENT STORIES */}
            <section className="container mx-auto px-4 space-y-10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <span className="executive-eyebrow">Reviews</span>
                        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink mt-1">What residents say</h2>
                        <p className="text-ink-muted text-sm mt-1">Real reviews from students and working professionals.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-subtle px-4 py-2 rounded-full">
                        <Star size={15} className="text-ink fill-current" />
                        <span className="text-xs font-semibold text-ink tabular-nums">4.8 out of 5</span>
                        <span className="text-xs text-ink-muted">from 3,400+ reviews</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {RESIDENT_REVIEWS.map((rev, idx) => (
                        <div key={idx} className="bg-subtle p-7 rounded-3xl flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex gap-1 text-brand">
                                    {[...Array(rev.rating)].map((_, i) => (
                                        <Star key={i} size={14} fill="currentColor" />
                                    ))}
                                </div>
                                <p className="text-ink text-[15px] leading-relaxed">
                                    "{rev.text}"
                                </p>
                            </div>

                            <div className="flex items-center gap-3.5 pt-5 mt-6 border-t border-line">
                                <img src={rev.avatar} alt={rev.name} className="w-11 h-11 rounded-full object-cover bg-muted" />
                                <div>
                                    <h4 className="font-semibold text-ink text-sm">{rev.name}</h4>
                                    <p className="text-xs text-ink-muted">{rev.role}</p>
                                    <span className="text-[11px] font-medium text-brand mt-0.5 block">{rev.city}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 7. FREQUENTLY ASKED QUESTIONS (ACCORDION) */}
            <section className="container mx-auto px-4 max-w-4xl space-y-8">
                <div className="text-center space-y-2">
                    <span className="executive-eyebrow">FAQ</span>
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-ink">Questions people ask</h2>
                    <p className="text-ink-muted text-sm">Bookings, payments and extending your stay.</p>
                </div>

                <div className="divide-y divide-line border-y border-line">
                    {FAQS.map((faq, idx) => {
                        const isOpen = expandedFaq === idx;
                        return (
                            <div 
                                key={idx}
                                className="overflow-hidden"
                            >
                                <button
                                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                                    className="w-full py-5 text-left flex justify-between items-center gap-4 text-ink hover:text-brand transition cursor-pointer"
                                >
                                    <span className="font-semibold text-sm sm:text-base">{faq.q}</span>
                                    <ChevronDown size={18} className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-brand' : 'text-ink-muted'}`} />
                                </button>
                                {isOpen && (
                                    <div className="pb-5 pr-10 text-sm text-ink-muted leading-relaxed">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* QUICK PEEK PREVIEW MODAL */}
            {peekProperty && (
                <div 
                    onClick={() => setPeekProperty(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
                >
                    <div 
                        onClick={(e) => e.stopPropagation()} 
                        className="relative w-full max-w-2xl bg-surface rounded-3xl overflow-hidden shadow-2xl"
                    >
                        <button 
                            onClick={() => setPeekProperty(null)}
                            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-surface hover:bg-subtle text-ink flex items-center justify-center shadow transition cursor-pointer"
                        >
                            <X size={16} />
                        </button>

                        <div className="relative h-60 sm:h-72 w-full">
                            <img 
                                src={peekProperty.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'} 
                                alt={peekProperty.title}
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                            <div className="absolute top-4 left-4 flex items-center gap-2">
                                <span className="bg-surface text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                                    Verified
                                </span>
                                <span className="bg-surface text-ink text-xs font-semibold px-3 py-1 rounded-full capitalize">
                                    {(peekProperty.tier || 'Featured').toLowerCase()}
                                </span>
                            </div>
                            <div className="absolute bottom-4 left-5 right-5">
                                <h3 className="text-2xl font-bold text-white">{peekProperty.title}</h3>
                                <p className="text-sm text-white/85 flex items-center gap-1 mt-0.5">
                                    <MapPin size={13} />
                                    <span>{peekProperty.location?.address || ''} {peekProperty.location?.city || ''}</span>
                                </p>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-xs sm:text-sm text-ink-muted line-clamp-3 leading-relaxed">
                                {peekProperty.description || 'Verified accommodation with 24/7 power backup, high-speed fiber internet, and hygienic daily housekeeping.'}
                            </p>

                            <div className="flex items-center justify-between border-t border-line pt-4">
                                <div>
                                    <span className="text-[11px] font-medium text-ink-muted uppercase block">Starting at</span>
                                    <span className="text-xl font-bold text-ink tabular-nums">
                                        ₹{((peekProperty.rooms || []).map(r => r.basePrice).filter(x => typeof x === 'number' && x > 0)[0] || peekProperty.basePrice || 7500).toLocaleString()} 
                                        <span className="text-xs text-ink-muted font-normal"> /night</span>
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => {
                                            navigate(`/property/${peekProperty._id}`);
                                            setPeekProperty(null);
                                        }}
                                        className="btn-executive text-sm font-semibold px-5 py-3 cursor-pointer"
                                    >
                                        View details <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

const Home = () => {
    const { user, activeMode } = useContext(AuthContext);

    // 1. ADMIN ROLE: Render customized Admin Command Console
    if (user?.role === 'ADMIN') {
        return <AdminHome user={user} />;
    }

    // 2. OWNER IN OWNER CONSOLE MODE: Render customized Owner Home
    if (user?.role === 'OWNER' && activeMode === 'OWNER') {
        return <OwnerHome user={user} />;
    }

    // 3. TENANT / RESIDENT / OWNER IN RESIDENT MODE: Public Discovery Experience
    return <TenantDiscoveryHome user={user} />;
};

export default Home;
