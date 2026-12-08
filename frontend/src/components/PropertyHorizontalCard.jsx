import { useState, useContext } from 'react';
import { 
  Star, MapPin, ShieldCheck, Wifi, Zap, Heart, 
  Utensils, Droplets, Tv, Bed, ArrowRight, Sparkles, Check, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AMENITY_ICONS = {
  'AC': '❄️',
  'WiFi': '📶',
  'Attached Washroom': '🚿',
  'Food Included': '🍲',
  'Power Backup': '⚡',
  'Geyser': '♨️',
  'Laundry': '🧺',
  'Washing Machine': '🧺',
  'CCTV': '📹',
  'RO Water': '💧',
  'Housekeeping': '🧹',
  'Gym': '🏋️',
  'Parking': '🅿️',
  'Lift': '🛗'
};

const PropertyHorizontalCard = ({ property }) => {
  const navigate = useNavigate();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { user, isWishlisted, toggleWishlist } = useContext(AuthContext);
  const isLiked = isWishlisted(property?._id);

  const rawImages = (property.images || [])
    .map(img => (typeof img === 'string' ? img : img?.url || img?.secure_url || ''))
    .filter(Boolean);
  const images = rawImages.length > 0
    ? rawImages
    : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'];
  const safeImgIdx = activeImageIndex < images.length ? activeImageIndex : 0;
  const reviewCount = property.numReviews ?? property.reviews?.length ?? 0;

  const roomPrices = (property.rooms || []).map(r => r.basePrice).filter(p => typeof p === 'number' && p > 0);
  const basePrice = roomPrices.length > 0 
    ? Math.min(...roomPrices) 
    : (property.basePrice > 0 ? property.basePrice : 7500);
  const hasMultipleRooms = (property.rooms || []).length > 1;
  const originalPrice = Math.round(basePrice * 1.32 / 100) * 100;
  const discountPercent = Math.round(((originalPrice - basePrice) / originalPrice) * 100);

  const rating = property.averageRating || 4.5;
  const getRatingSentiment = (r) => {
    if (r >= 4.7) return 'Fabulous';
    if (r >= 4.2) return 'Very Good';
    if (r >= 3.8) return 'Good';
    return 'Comfortable';
  };

  const getTierBadge = () => {
    if (property.tier === 'LUXURY') return { label: 'Premier Luxury', bg: 'bg-gradient-to-r from-amber-600 to-rose-600', icon: '💎' };
    if (property.tier === 'BUDGET') return { label: 'Student Budget', bg: 'bg-blue-600', icon: '🎓' };
    if (property.tier === 'STANDARD') return { label: 'Standard PG', bg: 'bg-[#2a2a2a]', icon: '🏠' };
    if (property.tier === 'FLAGSHIP') return { label: 'Nestify Flagship', bg: 'bg-primary', icon: '⭐' };
    return property.basePrice > 12000 
      ? { label: 'Premier Luxury', bg: 'bg-gradient-to-r from-amber-600 to-rose-600', icon: '💎' }
      : { label: 'Nestify Flagship', bg: 'bg-primary', icon: '⭐' };
  };
  const tierBadge = getTierBadge();

  const handleNextImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div 
      onClick={() => navigate(`/property/${property._id}`)}
      className="group bg-[#15181E] rounded-2xl p-4 sm:p-5 border border-white/[0.08] text-gray-100 flex flex-col md:flex-row gap-6 executive-card hover:border-white/20 cursor-pointer relative shadow-lg"
    >
      {/* 1. IMAGE GALLERY CONTAINER */}
      <div className="relative w-full md:w-80 h-64 md:h-68 shrink-0 overflow-hidden rounded-xl bg-[#0E1014]">
        <img 
          src={images[safeImgIdx]} 
          alt={property.title}
          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'; }}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
        />

        {/* Collection / Flagship Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20 pointer-events-none">
          <span className={`${tierBadge.bg} text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-md shadow-sm flex items-center gap-1`}>
            <span>{tierBadge.icon}</span>
            <span>{tierBadge.label}</span>
          </span>
          {property.verificationStatus === 'VERIFIED' && (
            <span className="bg-black/80 backdrop-blur-md text-emerald-400 text-[10px] font-medium px-2.5 py-0.5 rounded-md flex items-center gap-1 border border-emerald-500/30">
              <ShieldCheck size={11} /> Verified Stay
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button 
          type="button"
          onClick={async (e) => {
            e.stopPropagation();
            if (!user) {
              navigate('/login', { state: { from: window.location.pathname } });
              return;
            }
            await toggleWishlist(property._id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-md transition-all shadow-sm z-20 cursor-pointer border ${
            isLiked ? 'bg-[#D91E2A] border-[#D91E2A] text-white' : 'bg-black/60 border-white/15 text-white hover:bg-white hover:text-[#D91E2A]'
          }`}
          title={isLiked ? "Remove from Saved Stays" : "Save to Wishlist"}
        >
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
        </button>

        {/* Image Carousel Controls */}
        {images.length > 1 && (
          <>
            <button 
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous property image"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition z-30 cursor-pointer shadow-lg backdrop-blur-sm"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              type="button"
              onClick={handleNextImage}
              aria-label="Next property image"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition z-30 cursor-pointer shadow-lg backdrop-blur-sm"
            >
              <ChevronRight size={16} />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full">
              {images.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={`View photo ${i + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveImageIndex(i);
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    safeImgIdx === i ? 'bg-[#D91E2A] w-3.5' : 'w-1.5 bg-white/50 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* 2. STAY CONTENT COLUMN */}
      <div className="flex-grow flex flex-col justify-between py-1">
        <div>
          {/* Header & Rating */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-semibold text-white tracking-tight group-hover:text-[#E63946] transition line-clamp-1">
                {property.title}
              </h3>
              <p className="text-xs font-medium text-gray-400 flex items-center gap-1 mt-1">
                <MapPin size={13} className="text-[#D91E2A] shrink-0" /> 
                <span className="truncate">{property.location?.address ? `${property.location.address}, ` : ''}{property.location?.city}</span>
              </p>
            </div>

            {/* Rating Badge */}
            <div className="flex items-center gap-2 self-start sm:self-auto bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-800/40">
              <span className="bg-emerald-600 text-white text-xs font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 tabular-nums">
                <Star size={11} className="fill-white" />
                {rating.toFixed(1)}
              </span>
              <div className="text-left">
                <span className="text-[11px] font-semibold text-emerald-400 block">
                  {getRatingSentiment(rating)}
                </span>
                <span className="text-[10px] text-gray-400 tabular-nums">
                  {reviewCount > 0 ? `${reviewCount} reviews` : 'Verified Stay'}
                </span>
              </div>
            </div>
          </div>

          {/* Amenities Strip */}
          <div className="flex flex-wrap gap-2 mt-4">
            {(property.amenities && property.amenities.length > 0 
              ? property.amenities 
              : ['AC', 'WiFi', 'Attached Washroom', 'Food Included', 'Power Backup']
            ).slice(0, 5).map((amenity, idx) => (
              <span 
                key={idx} 
                className="inline-flex items-center gap-1 text-xs font-medium bg-[#1B1F27] text-gray-300 px-2.5 py-1 rounded-lg border border-white/[0.06]"
              >
                <span>{AMENITY_ICONS[amenity] || '•'}</span>
                <span>{amenity}</span>
              </span>
            ))}
          </div>

          {/* Room Configurations Preview */}
          {property.rooms && property.rooms.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-white/[0.06]">
              <span className="text-[11px] font-medium uppercase text-gray-400 tracking-wider flex items-center gap-1">
                <Bed size={12} className="text-[#D91E2A]" /> Units:
              </span>
              {property.rooms.slice(0, 3).map((r, i) => (
                <span 
                  key={i} 
                  className="text-xs font-medium bg-[#1B1F27] text-gray-300 px-2.5 py-0.5 rounded-md border border-white/[0.06] tabular-nums"
                >
                  {r.roomType} • ₹{r.basePrice?.toLocaleString()}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pricing & Booking CTA Strip */}
        <div className="flex items-end justify-between mt-6 pt-4 border-t border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-gray-400">
                {hasMultipleRooms ? "Starts from" : "Monthly Rent"}
              </span>
              <span className="text-xs text-gray-500 line-through tabular-nums">₹{originalPrice.toLocaleString()}</span>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md tabular-nums">
                {discountPercent}% off
              </span>
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                ₹{basePrice.toLocaleString()}
              </span>
              <span className="text-xs text-gray-400 font-medium">/ month</span>
            </div>
            <p className="text-[11px] font-medium text-emerald-400 flex items-center gap-1 mt-0.5">
              <Check size={12} strokeWidth={2.5} /> Zero Deposit Options • Free Cancellation
            </p>
          </div>

          <div className="flex gap-2">
            <Link 
              to={`/property/${property._id}`}
              className="btn-executive px-5 py-2.5 rounded-xl font-semibold text-xs shadow-sm transition flex items-center gap-1.5"
            >
              Inspect & Reserve <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyHorizontalCard;
