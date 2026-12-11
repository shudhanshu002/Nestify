import { useState } from 'react';
import API from '../api/client';
import { Calendar, Clock, Send, CheckCircle2 } from 'lucide-react';
import CustomDatePicker from './common/CustomDatePicker';

const VisitScheduler = ({ propertyId }) => {
  const [scheduled, setScheduled] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSchedule = async () => {
    if (!date) return alert("Please select a date for your visit");
    try {
      await API.post('/properties/visit-request', { propertyId, preferredDate: date });
      setScheduled(true);
    } catch (err) {
      alert("Failed to schedule visit");
    }
  };

  if (scheduled) return (
    <div className="bg-emerald-50 p-4 rounded-2xl flex items-center gap-3 border border-emerald-200 text-emerald-600">
      <CheckCircle2 size={18} />
      <p className="text-xs font-bold text-emerald-600">Visit requested! The owner will call you shortly.</p>
    </div>
  );

  return (
    <div className="bg-surface p-5 rounded-2xl border border-line space-y-3 text-ink">
      <h3 className="font-bold text-xs uppercase tracking-wider text-ink flex items-center gap-2">
        <Calendar size={15} className="text-primary" /> Schedule a Physical Visit
      </h3>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <CustomDatePicker 
            value={date}
            min={new Date().toISOString().split('T')[0]}
            onChange={setDate}
            placeholder="Select Visit Date"
          />
        </div>
        <button 
          onClick={handleSchedule}
          className="btn-executive p-2.5 rounded-xl text-white shadow-md cursor-pointer transition active:scale-95 shrink-0"
          title="Send Visit Request"
        >
          <Send size={15} />
        </button>
      </div>
      <p className="text-[10px] text-ink-muted font-medium tracking-wider">
        Free service • Zero commitment • No charges
      </p>
    </div>
  );
};

export default VisitScheduler;
