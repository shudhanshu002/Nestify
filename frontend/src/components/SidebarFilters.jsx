import { 
  SlidersHorizontal, CheckCircle2, RotateCcw, 
  Sparkles, DollarSign, Star, ShieldCheck, UserCheck, Flame 
} from 'lucide-react';

const AMENITIES_LIST = [
  { name: 'AC', icon: '❄️' },
  { name: 'WiFi', icon: '📶' },
  { name: 'Attached Washroom', icon: '🚿' },
  { name: 'Food Included', icon: '🍲' },
  { name: 'Power Backup', icon: '⚡' },
  { name: 'Geyser', icon: '♨️' },
  { name: 'Laundry', icon: '🧺' },
  { name: 'CCTV', icon: '📹' },
  { name: 'RO Water', icon: '💧' },
  { name: 'Housekeeping', icon: '🧹' },
  { name: 'Parking', icon: '🅿️' },
  { name: 'Gym', icon: '🏋️' }
];

const PRICE_PRESETS = [
  { label: 'Under ₹6,000', range: [0, 6000] },
  { label: '₹6k - ₹10k', range: [6000, 10000] },
  { label: '₹10k - ₹18k', range: [10000, 18000] },
  { label: 'Luxury ₹18k+', range: [18000, 50000] }
];

const SidebarFilters = ({ filters, setFilters, onReset }) => {

  const handleAmenityToggle = (amenity) => {
    const currentAmenities = filters.amenities || [];
    const updated = currentAmenities.includes(amenity)
      ? currentAmenities.filter(a => a !== amenity)
      : [...currentAmenities, amenity];
    setFilters({ ...filters, amenities: updated });
  };

  const handlePricePreset = (range) => {
    setFilters({ ...filters, priceRange: range });
  };

  const resetAll = () => {
    if (onReset) {
      onReset();
    } else {
      setFilters({
        priceRange: [0, 50000],
        amenities: [],
        category: 'all',
        verifiedOnly: false,
        gender: 'ALL',
        minRating: 0,
        collection: ''
      });
    }
  };

  const activeFilterCount = (
    (filters.amenities?.length || 0) +
    (filters.category !== 'all' && filters.category ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.gender && filters.gender !== 'ALL' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.collection ? 1 : 0) +
    (filters.priceRange && (filters.priceRange[0] > 0 || filters.priceRange[1] < 50000) ? 1 : 0)
  );

  return (
    <div className="space-y-7 select-none text-ink">
      
      {/* 1. FILTER HEADER */}
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center">
            <SlidersHorizontal size={15} />
          </div>
          <div>
            <h3 className="font-semibold text-ink text-base">Filters</h3>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-medium text-brand tabular-nums">
                {activeFilterCount} active
              </span>
            )}
          </div>
        </div>

        {activeFilterCount > 0 && (
          <button 
            onClick={resetAll}
            className="text-xs font-medium text-brand hover:text-ink flex items-center gap-1 transition cursor-pointer"
          >
            <RotateCcw size={12} /> Clear
          </button>
        )}
      </div>

      {/* 2. COLLECTIONS */}
      <section className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Sparkles size={13} className="text-amber-700" />
          <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Collections</h4>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: '', label: 'All Stays' },
            { id: 'FLAGSHIP', label: 'Flagship' },
            { id: 'LUXURY', label: 'Executive' },
            { id: 'BUDGET', label: 'Student' }
          ].map((col) => (
            <button
              key={col.id}
              onClick={() => setFilters({ ...filters, collection: col.id })}
              className={`py-2 px-3 rounded-lg text-xs font-medium transition text-center cursor-pointer ${
 filters.collection === col.id
 ? 'bg-brand text-white'
 : 'bg-subtle text-ink-soft hover:bg-subtle hover:text-ink'
 }`}
            >
              {col.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. PRICE RANGE */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <DollarSign size={13} className="text-brand" />
            <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Price Range</h4>
          </div>
          <span className="text-xs font-semibold text-ink tabular-nums">
            Up to ₹{(filters.priceRange?.[1] || 50000).toLocaleString()}
          </span>
        </div>

        {/* Quick Range Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map((p, idx) => {
            const isMatch = filters.priceRange?.[0] === p.range[0] && filters.priceRange?.[1] === p.range[1];
            return (
              <button
                key={idx}
                onClick={() => handlePricePreset(p.range)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition text-center cursor-pointer tabular-nums ${
 isMatch 
 ? 'bg-brand text-white' 
 : 'bg-subtle text-ink-soft hover:bg-subtle hover:text-ink'
 }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <input 
          type="range" 
          min="3000" 
          max="50000" 
          step="1000"
          value={filters.priceRange?.[1] || 50000}
          className="w-full h-1.5 bg-subtle rounded-lg appearance-none cursor-pointer accent-brand"
          onChange={(e) => setFilters({
            ...filters, 
            priceRange: [filters.priceRange?.[0] || 0, Number(e.target.value)]
          })}
        />

        <div className="flex justify-between text-[11px] font-medium text-ink-muted tabular-nums">
          <span>₹3,000</span>
          <span>₹25,000</span>
          <span>₹50,000+</span>
        </div>
      </section>

      {/* 4. RESIDENT GENDER PREFERENCE */}
      <section className="space-y-3">
        <div className="flex items-center gap-1.5">
          <UserCheck size={13} className="text-brand" />
          <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Resident Type</h4>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'ALL', label: 'Unisex' },
            { id: 'MALE', label: 'Boys' },
            { id: 'FEMALE', label: 'Girls' }
          ].map(g => (
            <button
              key={g.id}
              onClick={() => setFilters({ ...filters, gender: g.id })}
              className={`py-2 px-2 rounded-lg text-xs font-medium transition cursor-pointer ${
 (filters.gender || 'ALL') === g.id
 ? 'bg-brand text-white'
 : 'bg-subtle text-ink-soft hover:bg-subtle hover:text-ink'
 }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </section>

      {/* 5. PROPERTY CATEGORY */}
      <section className="space-y-3">
        <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Property Type</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'all', label: 'All Types' },
            { id: 'PG', label: 'PG / Co-Living' },
            { id: 'Hostel', label: 'Student Hostel' },
            { id: 'Guest House', label: 'Guest House' },
            { id: 'Hotel', label: 'Business Hotel' },
            { id: 'Motel', label: 'Highway Motel' }
          ].map(c => (
            <button
              key={c.id}
              onClick={() => setFilters({ ...filters, category: c.id })}
              className={`py-2 px-2.5 rounded-lg text-xs font-medium transition text-left truncate cursor-pointer ${
 (filters.category || 'all') === c.id
 ? 'bg-brand text-white'
 : 'bg-subtle text-ink-soft hover:bg-subtle hover:text-ink'
 }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {/* 6. GUEST RATING */}
      <section className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Star size={13} className="text-ink fill-amber-400" />
          <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Guest Rating</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { val: 0, label: 'Any' },
            { val: 3.5, label: '3.5+ Good' },
            { val: 4.0, label: '4.0+ Very Good' },
            { val: 4.5, label: '4.5+ Exceptional' }
          ].map(r => (
            <button
              key={r.val}
              onClick={() => setFilters({ ...filters, minRating: r.val })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
 (filters.minRating || 0) === r.val
 ? 'bg-emerald-600 text-white'
 : 'bg-subtle text-ink-soft hover:bg-subtle hover:text-ink'
 }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </section>

      {/* 7. POPULAR AMENITIES CHECKLIST */}
      <section className="space-y-3">
        <h4 className="text-xs font-semibold uppercase text-ink-muted tracking-wider">Amenities</h4>
        <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
          {AMENITIES_LIST.map(item => {
            const isChecked = filters.amenities?.includes(item.name);
            return (
              <label 
                key={item.name} 
                onClick={() => handleAmenityToggle(item.name)}
                className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition text-xs font-medium ${
                  isChecked 
                    ? 'border-brand bg-brand/15 text-white' 
                    : 'border-line bg-subtle hover:bg-subtle text-ink-soft hover:text-ink'
                }`}
              >
                <span>{item.icon}</span>
                <span className="truncate">{item.name}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* 8. TRUST & VERIFICATION */}
      <section className="pt-3 border-t border-line">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            checked={!!filters.verifiedOnly}
            onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
            className="w-4 h-4 rounded border-line-strong text-brand focus:ring-brand accent-brand cursor-pointer"
          />
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-soft group-hover:text-ink transition">
            <ShieldCheck size={15} className="text-emerald-600" />
            <span>Verified Properties Only</span>
          </div>
        </label>
      </section>

    </div>
  );
};

export default SidebarFilters;
