import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Receipt } from 'lucide-react';

const PaymentSuccess = () => {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-6">
      <div className="w-full max-w-md bg-[#15181E] border border-white/[0.08] rounded-2xl p-8 sm:p-10 shadow-2xl space-y-6">
        <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto">
          <CheckCircle2 size={34} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Booking Confirmed</p>
          <h1 className="text-3xl font-bold text-white tracking-tight">Your stay is reserved</h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            Your room allocation is locked, payment has been settled, and your property manager has been notified. Your itemized GST receipt is ready.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link to="/my-bookings" className="flex-1 btn-executive py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
            <Receipt size={16} /> View Receipt
          </Link>
          <Link to="/" className="flex-1 btn-executive-secondary py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
            Return Home <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
