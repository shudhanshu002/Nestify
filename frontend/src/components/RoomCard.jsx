import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from '../context/ToastContext';
import API from '../api/client';
import { Users, CreditCard, ChevronRight, Loader2 } from 'lucide-react';

const RoomCard = ({ room, propertyId }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isBooking, setIsBooking] = useState(false);

  const handleBooking = async () => {
    if (!user) return navigate('/login');
    
    setIsBooking(true);
    try {
      // Calls your Backend: router.post('/initiate', protect, initiateBooking)
      const { data } = await API.post('/bookings/initiate', {
        propertyId,
        roomId: room._id
      });
      
      // If success, move to payment/confirmation with the lock active
      navigate(`/booking/confirm/${data.data._id}`);
    } catch (err) {
      toast.warning(err.response?.data?.message || "This room is currently reserved or being booked by another resident. Please try again shortly.");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="p-4 border border-gray-100 rounded-2xl hover:border-primary transition group">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-bold text-gray-900">{room.roomType.replace('_', ' ')}</h4>
          <p className="text-xs text-ink-faint flex items-center gap-1">
            <Users size={12} /> Capacity: {room.capacity}
          </p>
        </div>
        <span className="text-lg font-semibold text-primary">₹{room.basePrice}</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {room.amenities?.slice(0, 3).map((amenity, idx) => (
          <span key={idx} className="text-[10px] bg-gray-100 text-ink-faint px-2 py-0.5 rounded-full">
            {amenity}
          </span>
        ))}
      </div>

      <button
        onClick={handleBooking}
        disabled={isBooking || room.availableInventory === 0}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition ${
          room.availableInventory === 0 
          ? 'bg-gray-100 text-ink-muted cursor-not-allowed'
          : 'bg-ink text-white hover:bg-primary hover:text-white'
        }`}
      >
        {isBooking ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />}
        {room.availableInventory === 0 ? 'Sold Out' : 'Reserve Unit'}
        <ChevronRight size={16} className="ml-auto opacity-0 group-hover:opacity-100 transition" />
      </button>
    </div>
  );
};

export default RoomCard;