import { Home, Building2, BedDouble, Landmark, Car, Map as MapIcon } from 'lucide-react';

const categories = [
  { id: 'all', name: 'All stays', icon: MapIcon },
  { id: 'PG', name: 'PG and co-living', icon: Home },
  { id: 'Hostel', name: 'Hostels', icon: BedDouble },
  { id: 'Guest House', name: 'Guest houses', icon: Landmark },
  { id: 'Hotel', name: 'Hotels', icon: Building2 },
  { id: 'Motel', name: 'Motels', icon: Car },
];

const CategoryFilter = ({ active, onChange }) => {
  return (
    <div className="flex gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
      {categories.map((cat) => {
        const isActive = active === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className={`flex flex-col items-center gap-1.5 pt-1 pb-2.5 border-b-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              isActive
                ? 'border-ink text-ink'
                : 'border-transparent text-ink-muted hover:text-ink hover:border-line-strong'
            }`}
          >
            <cat.icon size={22} strokeWidth={1.75} />
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
