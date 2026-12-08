import { useState, useEffect, useContext } from 'react';
import API from '../api/client';
import PropertyCard from '../components/PropertyCard';
import PropertyHorizontalCard from '../components/PropertyHorizontalCard';
import PropertyMap from '../components/PropertyMap';
import CategoryFilter from '../components/CategoryFilter';

import { 
  Search, Loader2, Sparkles, MapPin, ShieldCheck, 
  Utensils, Zap, Wifi, Star, ArrowRight, LayoutGrid, 
  List, Map as MapIcon, ChevronLeft, ChevronRight, ChevronDown, Gift, 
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
    const [peekImgIdx, setPeekImgIdx] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        setPeekImgIdx(0);
    }, [peekProperty?._id]);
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
        <div className="space-y-24 text-white">
            
            {/* 1. CINEMATIC CITY VIDEO HERO SECTION */}
            <section className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/[0.08] min-h-[480px] sm:min-h-[520px] flex items-center justify-center p-6 sm:p-12 md:p-16">
                
                {/* Background Video of Changing Cities */}
                <video
                    key={CITY_VIDEOS[currentVideoIdx].url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover scale-105 transition-all duration-1000"
                >
                    <source src={CITY_VIDEOS[currentVideoIdx].url} type="video/mp4" />
                </video>

                {/* Crisp Executive Scrim Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1014] via-[#0E1014]/75 to-[#0E1014]/50 pointer-events-none"></div>
                <div className="absolute inset-0 bg-black/45 pointer-events-none"></div>

                <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
                    
                    {/* Refined Eyebrow Badge */}
                    <div className="inline-flex items-center gap-2 bg-black/55 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-medium text-gray-200 border border-white/15 shadow-sm">
                        <ShieldCheck size={14} className="text-[#D91E2A]" />
                        Curated Co-Living & Executive Student Housing
                    </div>

                    {/* Crisp Upright Headline */}
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                        Find your next verified residence<span className="text-[#D91E2A]">.</span>
                    </h1>

                    {/* Clean Subtitle */}
                    <p className="text-gray-300 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
                        Physically audited rooms, zero brokerage fees, and direct owner agreements across India's major hubs.
                    </p>

                    {/* Executive Search Console */}
                    <form onSubmit={handleSearch} className="bg-[#15181E]/95 backdrop-blur-xl p-2.5 sm:p-3 rounded-2xl shadow-2xl flex flex-col md:flex-row items-center gap-2 max-w-3xl mx-auto border border-white/[0.12] hover:border-white/20 transition">
                        
                        {/* Search Input */}
                        <div className="flex-grow flex items-center gap-3 px-3.5 py-1.5 w-full">
                            <Search className="text-gray-400 shrink-0" size={18} />
                            <input
                                type="text"
                                placeholder="Search city, sector, college, or landmark..."
                                className="w-full py-2 outline-none font-medium text-white text-sm placeholder-gray-400 bg-transparent"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {/* Resident Gender Pill Selector */}
                        <div className="flex bg-[#0E1014] p-1 rounded-xl w-full md:w-auto shrink-0 justify-center border border-white/[0.08]">
                            {[
                              { id: 'ALL', label: 'All' },
                              { id: 'MALE', label: 'Boys' },
                              { id: 'FEMALE', label: 'Girls' }
                            ].map(g => (
                              <button
                                type="button"
                                key={g.id}
                                onClick={() => setResidentType(g.id)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                                  residentType === g.id 
                                    ? 'bg-[#D91E2A] text-white shadow-sm' 
                                    : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                {g.label}
                              </button>
                            ))}
                        </div>

                        {/* Budget Filter Quick Dropdown */}
                        <div className="hidden sm:flex items-center bg-[#0E1014] px-3 py-2 rounded-xl border border-white/[0.08] shrink-0">
                            <select 
                              value={budgetFilter}
                              onChange={(e) => setBudgetFilter(e.target.value)}
                              className="bg-transparent text-xs font-medium text-gray-200 outline-none cursor-pointer"
                            >
                              <option value="ALL" className="bg-[#15181E] text-white">Any Budget</option>
                              <option value="BUDGET" className="bg-[#15181E] text-white">Under ₹8,500</option>
                              <option value="LUXURY" className="bg-[#15181E] text-white">Executive ₹12k+</option>
                            </select>
                        </div>

                        {/* Submit Button */}
                        <button 
                            type="submit" 
                            className="w-full md:w-auto btn-executive px-6 py-3 rounded-xl font-semibold text-xs transition shrink-0 flex items-center justify-center gap-2 cursor-pointer"
                        >
                            Find Stay <ArrowRight size={15} />
                        </button>
                    </form>

                    {/* Quick City Hubs Bar */}
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <span className="text-xs font-medium text-gray-400">Popular hubs:</span>
                        {['Gurugram', 'Noida', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Pune', 'Kolkata', 'Kota'].map(c => (
                            <button
                                key={c}
                                onClick={() => handleQuickCity(c)}
                                className="px-3 py-1 rounded-lg bg-black/55 hover:bg-[#D91E2A] text-gray-300 hover:text-white text-xs font-medium transition border border-white/10 hover:border-[#D91E2A] cursor-pointer"
                            >
                                {c}
                            </button>
                        ))}
                    </div>

                </div>

                {/* Bottom Live City Video Controller Pill */}
                <div className="absolute bottom-5 right-6 z-20 hidden md:flex items-center gap-3 bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-white/10 text-xs text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="font-medium text-white">{CITY_VIDEOS[currentVideoIdx].city}</span>
                    <span className="text-gray-500">•</span>
                    <span className="text-[11px] text-gray-400">{CITY_VIDEOS[currentVideoIdx].tag}</span>
                    <div className="flex items-center gap-1.5 ml-1 border-l border-white/10 pl-2.5">
                        {CITY_VIDEOS.map((v, i) => (
                            <button
                                key={v.city}
                                onClick={() => setCurrentVideoIdx(i)}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                    currentVideoIdx === i ? 'w-5 bg-[#D91E2A]' : 'w-1.5 bg-white/35 hover:bg-white/75'
                                }`}
                                title={`Switch background to ${v.city}`}
                            />
                        ))}
                    </div>
                </div>

            </section>

            {/* 2. CATEGORY SELECTOR & VIEW SWITCHER */}
            <section className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
                <CategoryFilter active={category} onChange={setCategory} />

                {/* View Mode Switcher */}
                <div className="flex bg-[#15181E] p-1 rounded-xl shrink-0 border border-white/[0.08]">
                    <button
                        onClick={() => setHomeView('collections')}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                            homeView === 'collections' ? 'bg-[#D91E2A] text-white shadow-sm' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        <Sparkles size={14} /> Curated
                    </button>
                    <button
                        onClick={() => setHomeView('grid')}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                            homeView === 'grid' ? 'bg-[#D91E2A] text-white shadow-sm' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        <LayoutGrid size={14} /> Grid
                    </button>
                    <button
                        onClick={() => setHomeView('map')}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                            homeView === 'map' ? 'bg-[#D91E2A] text-white shadow-sm' : 'text-gray-400 hover:text-white'
                        }`}
                    >
                        <MapIcon size={14} /> Map
                    </button>
                </div>
            </section>

            {/* 3. CONTENT ACCORDING TO VIEW */}
            {loading ? (
                <div className="py-24 flex flex-col items-center justify-center">
                    <Loader2 className="animate-spin text-[#D91E2A] mb-3" size={38} />
                    <p className="text-xs font-medium text-gray-400">Loading verified properties...</p>
                </div>
            ) : homeView === 'map' ? (
                /* LIVE INTERACTIVE MAP EXPLORER */
                <section className="container mx-auto px-4 space-y-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Map Explorer</h2>
                            <p className="text-xs text-gray-400 mt-1">
                                Explore pricing across localities and select markers to preview availability
                            </p>
                        </div>
                        <Link 
                            to="/search?view=map" 
                            className="text-xs font-semibold text-[#E63946] hover:underline flex items-center gap-1"
                        >
                            Full Screen Map <ChevronRight size={14} />
                        </Link>
                    </div>
                    <div className="h-[600px] w-full rounded-2xl overflow-hidden shadow-xl border border-white/[0.08]">
                        <PropertyMap properties={properties} height="600px" />
                    </div>
                </section>
            ) : homeView === 'grid' ? (
                /* ALL PROPERTIES GRID VIEW */
                <section className="container mx-auto px-4 space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                            Available Residences ({properties.length})
                        </h2>
                        <Link 
                            to="/search" 
                            className="text-xs font-semibold text-[#E63946] hover:underline flex items-center gap-1"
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
                    
                    {/* SPOTLIGHT ORIGINAL BANNER */}
                    {spotlightProperty && (
                        <section className="container mx-auto px-4">
                            <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#15181E] shadow-xl">
                                <div className="relative h-72 sm:h-84 md:h-96 w-full">
                                    <img 
                                        src={spotlightImage} 
                                        alt={spotlightProperty.title}
                                        className="w-full h-full object-cover" 
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-r from-[#0E1014] via-[#0E1014]/85 to-transparent"></div>
                                    
                                    <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-center max-w-xl space-y-3.5">
                                        <div className="flex items-center gap-2">
                                            <span className="bg-[#D91E2A] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                                                Featured Residence
                                            </span>
                                            <span className="text-emerald-400 font-medium text-xs">Physically Audited</span>
                                            <span className="bg-white/10 text-gray-200 text-[11px] font-medium px-2 py-0.5 rounded-md">
                                                Zero Brokerage
                                            </span>
                                        </div>
                                        <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                                            {spotlightProperty.title}
                                        </h2>
                                        <p className="text-xs sm:text-sm text-gray-300 line-clamp-2 leading-relaxed">
                                            {spotlightProperty.description || 'Audited Flagship Co-living with 100% inverter backup, quiet study workspace, and high-speed fiber connectivity.'}
                                        </p>
                                        <div className="flex items-center gap-3 pt-2">
                                            <button 
                                                onClick={() => navigate(`/property/${spotlightProperty._id}`)}
                                                className="bg-white hover:bg-gray-200 text-black font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer"
                                            >
                                                <Eye size={15} /> Inspect Residence
                                            </button>
                                            <button 
                                                onClick={() => navigate(`/property/${spotlightProperty._id}`)}
                                                className="btn-executive text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer tabular-nums"
                                            >
                                                <Lock size={14} /> Reserve from ₹{spotlightPrice.toLocaleString()}
                                            </button>
                                        </div>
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
                                    <span className="executive-eyebrow block mb-1">Most Booked This Week</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                        Top 5 Executive Residences
                                    </h2>
                                </div>
                                <span className="text-xs text-gray-400 font-medium hidden sm:block">
                                    Live resident bookings
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                {top5Trending.map((p, idx) => {
                                    const pImg = p.images?.[0]?.url || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80';
                                    const pPrice = (p.rooms || []).map(r => r.basePrice).filter(x => typeof x === 'number' && x > 0)[0] || p.basePrice || 7500;

                                    return (
                                        <div 
                                            key={p._id} 
                                            className="executive-card rounded-xl overflow-hidden bg-[#15181E] border border-white/[0.08] cursor-pointer group flex flex-col" 
                                            onClick={() => setPeekProperty(p)}
                                        >
                                            <div className="relative h-44 overflow-hidden bg-[#0E1014]">
                                                <img 
                                                    src={pImg} 
                                                    alt={p.title} 
                                                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" 
                                                />
                                                <div className="absolute inset-0 card-fade-bottom"></div>
                                                <span className="absolute top-3 left-3 font-mono text-xs font-semibold bg-black/75 backdrop-blur-md text-white px-2.5 py-1 rounded-md border border-white/15">
                                                    #0{idx + 1}
                                                </span>
                                            </div>
                                            <div className="p-3.5 space-y-1">
                                                <h4 className="font-semibold text-sm text-white truncate group-hover:text-[#E63946] transition">{p.title}</h4>
                                                <p className="text-xs text-gray-400 truncate">{p.location?.city || 'Metro Hub'}</p>
                                                <p className="text-xs font-semibold text-white tabular-nums pt-1">From ₹{pPrice.toLocaleString()}<span className="text-gray-400 font-normal">/mo</span></p>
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
                                    <span className="executive-eyebrow block mb-1">Premier Living</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                        Flagship & Executive Suites
                                    </h2>
                                    <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                        Curated co-living with climate control, private baths, biometric security & housekeeping
                                    </p>
                                </div>
                                <Link 
                                    to="/search?collection=LUXURY" 
                                    className="text-xs font-semibold text-[#E63946] hover:underline flex items-center gap-1 shrink-0"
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
                                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 block mb-1">Student & Fresher Favorites</span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                        Value Stays Under ₹8,500
                                    </h2>
                                    <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                        All-inclusive monthly tariffs with Wi-Fi, laundry, and daily home-style meals
                                    </p>
                                </div>
                                <Link 
                                    to="/search?collection=BUDGET" 
                                    className="text-xs font-semibold text-[#E63946] hover:underline flex items-center gap-1 shrink-0"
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
                                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 mb-1">
                                        <Star size={13} className="fill-emerald-400" /> Rated 4.5+ Verified
                                    </span>
                                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                        Highest Rated by Residents
                                    </h2>
                                    <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                        Recognized for comfort, food hygiene standards, and responsive property management
                                    </p>
                                </div>
                                <Link 
                                    to="/search?minRating=4.5" 
                                    className="text-xs font-semibold text-[#E63946] hover:underline flex items-center gap-1 shrink-0"
                                >
                                    Explore Top Rated <ChevronRight size={14} />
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
                                <MapPin size={13} /> Prime Localities
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                Explore by City Corridors
                            </h2>
                            <p className="text-xs sm:text-sm text-gray-400 mt-1">
                                Audited accommodation within 10-15 minutes of corporate parks and universities
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {POPULAR_HUBS.map((hub) => (
                                <div
                                    key={hub.city}
                                    onClick={() => navigate(`/search?city=${encodeURIComponent(hub.city)}`)}
                                    className="group relative h-52 rounded-xl overflow-hidden cursor-pointer shadow-lg executive-card border border-white/[0.08]"
                                >
                                    <img 
                                        src={hub.image} 
                                        alt={hub.city}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1014] via-[#0E1014]/45 to-transparent"></div>
                                    <div className="absolute top-3 left-3">
                                      <span className="bg-black/70 backdrop-blur-md text-[10px] font-medium px-2 py-0.5 rounded-md text-gray-200 border border-white/15">
                                        {hub.tag}
                                      </span>
                                    </div>
                                    <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                                        <h3 className="text-base font-semibold tracking-tight leading-tight group-hover:text-[#E63946] transition">
                                            {hub.city}
                                        </h3>
                                        <p className="text-[11px] text-gray-300 truncate mt-0.5">
                                            {hub.label}
                                        </p>
                                        <p className="text-xs font-medium text-emerald-400 tabular-nums mt-1">
                                            From {hub.avgPrice}/mo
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
                <div className="bg-[#15181E] rounded-2xl p-6 sm:p-10 md:p-12 border border-white/[0.08] shadow-xl relative overflow-hidden">
                    <div className="max-w-3xl mb-10">
                        <span className="executive-eyebrow flex items-center gap-1.5 mb-2">
                            <ShieldCheck size={14} /> Transparent Living Standards
                        </span>
                        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
                            The Nestify Institutional Standard
                        </h2>
                        <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                            Traditional renting often involves broker commissions, misleading photos, and informal cash terms. Nestify delivers a transparent, contract-backed living experience.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-white/[0.08] text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    <th className="pb-3.5 w-1/3">Rental Feature</th>
                                    <th className="pb-3.5 w-1/3 text-gray-500">Traditional Local PG / Broker</th>
                                    <th className="pb-3.5 w-1/3 text-[#E63946]">The Nestify Standard</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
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
                                    <tr key={idx} className="hover:bg-white/[0.02] transition">
                                        <td className="py-4 font-medium text-white flex items-center gap-2">
                                            <CheckCircle2 size={15} className="text-[#D91E2A] shrink-0" />
                                            <span>{row.feature}</span>
                                        </td>
                                        <td className="py-4 text-gray-500">{row.traditional}</td>
                                        <td className="py-4 text-gray-200 font-medium flex items-center gap-1.5">
                                            <span className="text-emerald-400 font-semibold">✓</span> {row.nestify}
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
                    <span className="executive-eyebrow">Simplified Onboarding</span>
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">How Nestify Works</h2>
                    <p className="text-gray-400 text-sm">From discovering verified rooms to digital move-in, your stay is secured in three straightforward steps.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            step: '01',
                            title: 'Explore & Inspect',
                            desc: 'Filter verified rooms by city, occupancy preference, dining plans, and transit distance with transparent monthly pricing.',
                            badge: '100% Audited'
                        },
                        {
                            step: '02',
                            title: 'Reserve with Escrow',
                            desc: 'Lock your room unit with a secure advance held in escrow until move-in. Zero brokerage and instant digital rental terms.',
                            badge: 'Escrow Safe'
                        },
                        {
                            step: '03',
                            title: 'Live with Full Support',
                            desc: 'Enjoy guaranteed Wi-Fi, curated dining, in-app maintenance ticketing, and effortless one-click stay extensions.',
                            badge: '24/7 Care'
                        }
                    ].map((card, i) => (
                        <div key={i} className="bg-[#15181E] p-7 rounded-2xl border border-white/[0.08] shadow-lg executive-card flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-center mb-5">
                                    <span className="font-mono text-2xl font-semibold text-gray-500">
                                        {card.step}
                                    </span>
                                    <span className="text-[11px] font-medium bg-white/[0.06] text-gray-200 border border-white/[0.1] px-2.5 py-0.5 rounded-md">
                                        {card.badge}
                                    </span>
                                </div>
                                <h3 className="text-xl font-semibold text-white tracking-tight mb-2">{card.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{card.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. VERIFIED RESIDENT STORIES */}
            <section className="container mx-auto px-4 space-y-10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <div>
                        <span className="executive-eyebrow">Community Voices</span>
                        <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white mt-1">Resident Experiences</h2>
                        <p className="text-gray-400 text-sm mt-1">Verified feedback from working professionals and students across India.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-[#15181E] px-4 py-2 rounded-xl border border-white/[0.08]">
                        <Star size={15} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs font-semibold text-white tabular-nums">4.8 / 5 Rating</span>
                        <span className="text-xs text-gray-400">• 3,400+ Reviews</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {RESIDENT_REVIEWS.map((rev, idx) => (
                        <div key={idx} className="bg-[#15181E] p-7 rounded-2xl border border-white/[0.08] shadow-lg executive-card flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="flex gap-1 text-amber-400">
                                    {[...Array(rev.rating)].map((_, i) => (
                                        <Star key={i} size={14} fill="currentColor" />
                                    ))}
                                </div>
                                <p className="text-gray-300 text-sm leading-relaxed">
                                    "{rev.text}"
                                </p>
                            </div>

                            <div className="flex items-center gap-3.5 pt-5 mt-6 border-t border-white/[0.06]">
                                <img src={rev.avatar} alt={rev.name} className="w-11 h-11 rounded-xl object-cover border border-white/10" />
                                <div>
                                    <h4 className="font-semibold text-white text-sm">{rev.name}</h4>
                                    <p className="text-xs text-gray-400">{rev.role}</p>
                                    <span className="text-[11px] font-medium text-[#E63946] mt-0.5 block">{rev.city}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 7. FREQUENTLY ASKED QUESTIONS (ACCORDION) */}
            <section className="container mx-auto px-4 max-w-4xl space-y-8">
                <div className="text-center space-y-2">
                    <span className="executive-eyebrow">Support & Policies</span>
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">Frequently Asked Questions</h2>
                    <p className="text-gray-400 text-sm">Clear answers regarding bookings, escrow protection, and stay extensions.</p>
                </div>

                <div className="space-y-3">
                    {FAQS.map((faq, idx) => {
                        const isOpen = expandedFaq === idx;
                        return (
                            <div 
                                key={idx}
                                className="bg-[#15181E] rounded-xl border border-white/[0.08] overflow-hidden transition"
                            >
                                <button
                                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                                    className="w-full p-5 text-left flex justify-between items-center gap-4 text-white hover:text-gray-200 transition cursor-pointer"
                                >
                                    <span className="font-semibold text-sm sm:text-base">{faq.q}</span>
                                    <ChevronDown size={18} className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#D91E2A]' : 'text-gray-400'}`} />
                                </button>
                                {isOpen && (
                                    <div className="px-5 pb-5 text-xs sm:text-sm text-gray-400 leading-relaxed border-t border-white/[0.06] pt-4 animate-in fade-in duration-200">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* QUICK PEEK PREVIEW MODAL */}
            {peekProperty && (() => {
                const peekImages = (peekProperty.images || [])
                    .map(img => (typeof img === 'string' ? img : img?.url || img?.secure_url || ''))
                    .filter(Boolean);
                const resolvedPeekImgs = peekImages.length > 0
                    ? peekImages
                    : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80'];
                const activePeekIdx = peekImgIdx < resolvedPeekImgs.length ? peekImgIdx : 0;

                return (
                <div 
                    onClick={() => setPeekProperty(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
                >
                    <div 
                        onClick={(e) => e.stopPropagation()} 
                        className="relative w-full max-w-2xl bg-[#15181E] border border-white/[0.12] rounded-2xl overflow-hidden shadow-2xl"
                    >
                        <button 
                            type="button"
                            onClick={() => setPeekProperty(null)}
                            className="absolute top-4 right-4 z-30 w-8 h-8 rounded-lg bg-black/70 hover:bg-white text-white hover:text-black flex items-center justify-center transition border border-white/15 cursor-pointer"
                        >
                            <X size={16} />
                        </button>

                        <div className="relative h-64 sm:h-76 w-full bg-[#0E1014]">
                            <img 
                                src={resolvedPeekImgs[activePeekIdx]} 
                                alt={peekProperty.title}
                                className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#15181E] via-transparent to-black/30 pointer-events-none"></div>
                            <div className="absolute top-4 left-4 flex items-center gap-2 z-20 pointer-events-none">
                                <span className="bg-[#D91E2A] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                                    Verified Stay
                                </span>
                                <span className="bg-black/75 backdrop-blur text-white text-[11px] font-medium px-2.5 py-0.5 rounded-md border border-white/15 uppercase">
                                    {peekProperty.tier || 'Flagship'}
                                </span>
                            </div>

                            {resolvedPeekImgs.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setPeekImgIdx((prev) => (prev - 1 + resolvedPeekImgs.length) % resolvedPeekImgs.length)}
                                        aria-label="Previous photo"
                                        className="absolute left-3 top-[42%] -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center z-30 cursor-pointer transition"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPeekImgIdx((prev) => (prev + 1) % resolvedPeekImgs.length)}
                                        aria-label="Next photo"
                                        className="absolute right-3 top-[42%] -translate-y-1/2 w-9 h-9 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center z-30 cursor-pointer transition"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </>
                            )}

                            <div className="absolute bottom-4 left-5 right-5 z-20 pointer-events-none">
                                <h3 className="text-2xl font-bold text-white drop-shadow">{peekProperty.title}</h3>
                                <p className="text-xs text-gray-300 flex items-center gap-1 mt-0.5">
                                    <MapPin size={13} className="text-[#D91E2A]" />
                                    <span>{peekProperty.location?.address || ''} {peekProperty.location?.city || ''}</span>
                                </p>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-xs sm:text-sm text-gray-400 line-clamp-3 leading-relaxed">
                                {peekProperty.description || 'Verified accommodation with 24/7 power backup, high-speed fiber internet, and hygienic daily housekeeping.'}
                            </p>

                            <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                                <div>
                                    <span className="text-[11px] font-medium text-gray-400 uppercase block">Starting at</span>
                                    <span className="text-xl font-bold text-white tabular-nums">
                                        ₹{((peekProperty.rooms || []).map(r => r.basePrice).filter(x => typeof x === 'number' && x > 0)[0] || peekProperty.basePrice || 7500).toLocaleString()} 
                                        <span className="text-xs text-gray-400 font-normal"> /mo</span>
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => {
                                            navigate(`/property/${peekProperty._id}`);
                                            setPeekProperty(null);
                                        }}
                                        className="btn-executive text-white text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"
                                    >
                                        Inspect Full Residence <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                );
            })()}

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
