import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <div className="w-16 h-16 rounded-2xl bg-surface border border-line flex items-center justify-center text-ink-muted mb-6">
      <Compass size={32} />
    </div>
    <p className="text-xs font-semibold uppercase tracking-wider text-brand mb-1">404 Error</p>
    <h1 className="text-3xl sm:text-4xl font-bold text-ink mb-2">Page Not Found</h1>
    <p className="text-ink-muted text-sm max-w-sm mb-8 leading-relaxed">
      The residence or page you are looking for does not exist or has been relocated.
    </p>
    <Link to="/" className="btn-executive px-6 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
      <Home size={16} /> Return Home
    </Link>
  </div>
);

export default NotFound;
