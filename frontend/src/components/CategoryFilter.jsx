import { Home, Building2, BedDouble, Landmark, Car, Map as MapIcon } from 'lucide-react';

const categories = [
  { id: 'all', name: 'All Stays', icon: MapIcon },
  { id: 'PG', name: 'PG & Co-Living', icon: Home },
  { id: 'Hostel', name: 'Student Hostels', icon: BedDouble },
  { id: 'Guest House', name: 'Guest Houses', icon: Landmark },
  { id: 'Hotel', name: 'Hotels', icon: Building2 },
  { id: 'Motel', name: 'Highway Motels', icon: Car },
];

const CategoryFilter = ({ active, onChange }) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
      {categories.map((cat) => {
        const isActive = active === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-xs whitespace-nowrap transition-all duration-200 cursor-pointer ${
              isActive 
                ? 'bg-[#D91E2A] text-white shadow-sm border border-[#D91E2A]' 
                : 'bg-[#15181E] text-gray-300 border border-white/[0.08] hover:bg-[#1C2028] hover:text-white hover:border-white/20'
            }`}
          >
            <cat.icon size={15} className={isActive ? 'text-white' : 'text-gray-400'} />
            {cat.name}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
