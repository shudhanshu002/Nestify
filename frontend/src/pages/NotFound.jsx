import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <div className="w-16 h-16 rounded-2xl bg-[#15181E] border border-white/[0.08] flex items-center justify-center text-gray-400 mb-6">
      <Compass size={32} />
    </div>
    <p className="text-xs font-semibold uppercase tracking-wider text-[#E63946] mb-1">404 Error</p>
    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Page Not Found</h1>
    <p className="text-gray-400 text-sm max-w-sm mb-8 leading-relaxed">
      The residence or page you are looking for does not exist or has been relocated.
    </p>
    <Link to="/" className="btn-executive px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
      <Home size={16} /> Return Home
    </Link>
  </div>
);

export default NotFound;
