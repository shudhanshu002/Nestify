import { useContext } from 'react';
import { Heart, MapPin, Star, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PropertyCard = ({ property, onWishlistToggle, onPeek }) => {
  const navigate = useNavigate();
  const { user, isWishlisted, toggleWishlist } = useContext(AuthContext);

  if (!property) return null;

  const isLiked = isWishlisted(property._id);

  const images = property.images && property.images.length > 0 
    ? property.images 
    : [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500' }];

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
      className="cursor-pointer group text-ink flex flex-col"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
        <img
          src={images[0].url}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />

        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          {property.verificationStatus === 'VERIFIED' && (
            <span className="bg-surface/95 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
              <ShieldCheck size={12} /> Verified
            </span>
          )}
          <span className="bg-surface/95 text-ink text-xs font-medium px-2.5 py-1 rounded-full shadow-sm capitalize">
            {(property.tier || 'Featured').toLowerCase()}
          </span>
        </div>

        <button
          onClick={handleHeartClick}
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center z-10 cursor-pointer bg-surface/95 shadow-sm hover:scale-105 transition"
          title={isLiked ? "Remove from saved" : "Save"}
        >
          <Heart size={16} className={isLiked ? 'fill-brand text-brand' : 'text-ink'} />
        </button>

        {totalBedsLeft <= 3 && (
          <span className="absolute bottom-3 left-3 bg-surface/95 text-ink text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm tabular-nums z-10">
            Only {totalBedsLeft} {totalBedsLeft === 1 ? 'bed' : 'beds'} left
          </span>
        )}
      </div>

      {/* Details */}
      <div className="pt-3 space-y-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-ink line-clamp-1">
            {property.title}
          </h3>
          <span className="text-sm text-ink flex items-center gap-1 shrink-0 tabular-nums">
            <Star size={13} className="fill-current" /> {rating.toFixed(1)}
            <span className="text-ink-muted">({reviewCount})</span>
          </span>
        </div>
        <p className="text-sm text-ink-muted flex items-center gap-1 line-clamp-1">
          <MapPin size={13} className="shrink-0" />
          <span className="truncate">{property.location?.city || 'City'}{property.location?.state ? `, ${property.location.state}` : ''}</span>
        </p>
        <p className="text-sm text-ink-muted line-clamp-1">{auditTag}</p>

        <div className="flex items-center justify-between pt-1.5">
          <p className="text-sm text-ink tabular-nums">
            <span className="text-ink-faint line-through mr-1.5">₹{originalPrice.toLocaleString()}</span>
            <span className="font-semibold text-base">₹{basePrice.toLocaleString()}</span>
            <span className="text-ink-muted"> night</span>
            <span className="ml-2 text-xs font-semibold text-emerald-700">{discountPercent}% off</span>
          </p>
          {onPeek && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPeek(property);
              }}
              className="text-xs font-semibold text-ink underline underline-offset-4 hover:text-brand cursor-pointer"
            >
              Quick look
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
