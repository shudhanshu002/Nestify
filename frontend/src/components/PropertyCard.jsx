import { useContext, useState } from 'react';
import { Heart, MapPin, Star, ShieldCheck, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const FALLBACK_CARD_IMAGE = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80';

const PropertyCard = ({ property, onWishlistToggle, onPeek }) => {
  const navigate = useNavigate();
  const { user, isWishlisted, toggleWishlist } = useContext(AuthContext);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!property) return null;

  const isLiked = isWishlisted(property._id);

  const rawImages = (property.images || [])
    .map(img => (typeof img === 'string' ? img : img?.url || img?.secure_url || ''))
    .filter(Boolean);
  const images = rawImages.length > 0 ? rawImages : [FALLBACK_CARD_IMAGE];
  const safeImgIdx = activeImgIdx < images.length ? activeImgIdx : 0;

  const handlePrevImg = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImg = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev + 1) % images.length);
  };

  const roomPrices = (property.rooms || []).map(r => r.basePrice).filter(p => typeof p === 'number' && p > 0);
  const basePrice = roomPrices.length > 0 
    ? Math.min(...roomPrices) 
    : (property.basePrice > 0 ? property.basePrice : 6999);
  
  const originalPrice = Math.round(basePrice * 1.30 / 100) * 100;
  const discountPercent = Math.round(((originalPrice - basePrice) / originalPrice) * 100);
  const rating = property.averageRating || 4.8;
  const reviewCount = property.numReviews || property.reviews?.length || 38;

  // Calculate available beds across rooms if configured
  const totalBedsLeft = (property.rooms || []).reduce((acc, r) => acc + (r.availableUnitsForDates || r.availableUnits || 1), 0) || 3;

  // Match score calculation
  const matchScore = Math.min(99, Math.max(90, Math.round(rating * 20)));

  const handleHeartClick = async (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    await toggleWishlist(property._id);
    if (onWishlistToggle) {
      onWishlistToggle(property._id);
    }
  };

  const auditTag = property.safetyMetrics?.internetSpeed
    ? `${property.safetyMetrics.internetSpeed} • ${property.safetyMetrics.noiseLevel || 'Low'} Noise`
    : '100% Inverter Backup • Noise: Low';

  return (
    <div 
      onClick={() => navigate(`/property/${property._id}`)} 
      className="executive-card cursor-pointer group bg-[#15181E] rounded-xl overflow-hidden border border-white/[0.08] text-gray-100 flex flex-col justify-between shadow-lg transition duration-200"
    >
      <div>
        {/* 1. IMAGE & BADGES */}
        <div className="relative h-52 w-full overflow-hidden bg-[#1B1F27]">
          <img 
            src={images[safeImgIdx]} 
            alt={property.title}
            onError={(e) => { e.currentTarget.src = FALLBACK_CARD_IMAGE; }}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E1014]/90 via-transparent to-black/35 pointer-events-none"></div>

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-20 pointer-events-none">
            <span className="bg-[#D91E2A] text-white text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md shadow-sm">
              {property.verificationStatus === 'VERIFIED' ? 'Verified' : `${matchScore}% Rated`}
            </span>
            <span className="bg-black/75 backdrop-blur-md text-gray-200 text-[10px] font-medium px-2 py-0.5 rounded-md border border-white/15 uppercase tracking-wide">
              {property.tier || 'Flagship'}
            </span>
          </div>

          {/* Wishlist Heart */}
          <button 
            type="button"
            onClick={handleHeartClick}
            className={`absolute top-3 right-3 w-8 h-8 rounded-lg backdrop-blur-md transition flex items-center justify-center z-20 cursor-pointer border ${
              isLiked ? 'bg-[#D91E2A] border-[#D91E2A] text-white' : 'bg-black/60 border-white/15 text-white hover:bg-[#D91E2A] hover:border-[#D91E2A]'
            }`}
            title={isLiked ? "Remove from Saved Stays" : "Save to Wishlist"}
          >
            <Heart size={14} className={isLiked ? 'fill-white text-white' : ''} />
          </button>

          {/* Left / Right Image Slider Arrows (positioned cleanly above bottom rating bar) */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevImg}
                aria-label="Previous property photo"
                className="absolute left-2.5 top-[46%] -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition z-30 cursor-pointer shadow-lg backdrop-blur-sm"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextImg}
                aria-label="Next property photo"
                className="absolute right-2.5 top-[46%] -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-[#D91E2A] text-white border border-white/20 flex items-center justify-center opacity-90 md:opacity-0 md:group-hover:opacity-100 transition z-30 cursor-pointer shadow-lg backdrop-blur-sm"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Bottom Overlay: Rating, Dots and Beds left */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-xs z-20 pointer-events-none">
            <span className="text-amber-400 font-semibold flex items-center gap-1 bg-black/75 px-2 py-0.5 rounded-md backdrop-blur-md tabular-nums">
              <Star size={11} fill="currentColor" /> {rating.toFixed(1)} ({reviewCount})
            </span>

            {images.length > 1 && (
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full pointer-events-auto">
                {images.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-label={`Photo ${i + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveImgIdx(i);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      safeImgIdx === i ? 'w-3 bg-[#D91E2A]' : 'w-1.5 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            )}

            <span className="bg-emerald-950/85 text-emerald-300 text-[11px] font-medium px-2 py-0.5 rounded-md border border-emerald-500/30 tabular-nums">
              {totalBedsLeft} beds left
            </span>
          </div>
        </div>

        {/* 2. BODY CONTENT */}
        <div className="p-4 space-y-2.5">
          <div>
            <h3 className="text-base font-semibold text-white group-hover:text-[#E63946] transition line-clamp-1">
              {property.title}
            </h3>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5 line-clamp-1 font-normal">
              <MapPin size={13} className="text-[#D91E2A] shrink-0" />
              <span>{property.location?.address || ''} {property.location?.city || 'City'}, {property.location?.state || ''}</span>
            </p>
          </div>

          {/* Audit tag banner */}
          <div className="bg-[#1B1F27] border border-white/[0.06] rounded-lg px-2.5 py-2 text-[11px] text-gray-300 font-medium">
            <span>{auditTag}</span>
          </div>
        </div>
      </div>

      {/* 3. PRICING & ACTIONS */}
      <div className="p-4 pt-3 border-t border-white/[0.06] flex items-center justify-between mt-1">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-medium text-gray-400 tracking-wide">Rent</span>
            <span className="text-xs text-gray-500 line-through tabular-nums">₹{originalPrice.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-400 font-semibold tabular-nums">{discountPercent}% off</span>
          </div>
          <p className="text-lg font-bold text-white tabular-nums">
            ₹{basePrice.toLocaleString()} 
            <span className="text-xs text-gray-400 font-normal">/mo</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onPeek && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPeek(property);
              }}
              className="bg-[#1B1F27] hover:bg-[#232833] text-gray-300 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-white/[0.08] transition cursor-pointer"
            >
              Preview
            </button>
          )}
          <button 
            type="button"
            className="btn-executive text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1"
          >
            <span>Inspect</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
