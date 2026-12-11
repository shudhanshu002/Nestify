import { Link } from 'react-router-dom';

/**
 * Nestify Brand Logo Component
 * Renders the isolated wordmark cleanly with subtle, refined contrast.
 */
const Logo = ({ 
  size = 'md', 
  to = '/', 
  className = '',
  imgClassName = ''
}) => {
  const sizes = {
    xs: { box: 'w-6 h-6 rounded-lg', icon: 14, text: 'text-lg' },
    sm: { box: 'w-7 h-7 rounded-lg', icon: 16, text: 'text-xl' },
    md: { box: 'w-8 h-8 rounded-xl', icon: 18, text: 'text-[22px]' },
    lg: { box: 'w-10 h-10 rounded-xl', icon: 22, text: 'text-[28px]' },
    xl: { box: 'w-12 h-12 rounded-2xl', icon: 26, text: 'text-4xl' },
  }[size] || { box: 'w-8 h-8 rounded-xl', icon: 18, text: 'text-[22px]' };

  const logoContent = (
    <div className={`relative inline-flex items-center gap-2 select-none transition-opacity duration-200 group-hover:opacity-90 ${className}`}>
      <span className={`${sizes.box} bg-brand text-white flex items-center justify-center shrink-0 ${imgClassName}`}>
        <svg width={sizes.icon} height={sizes.icon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4v-5.5h-6v5.5H5A1.5 1.5 0 0 1 3.5 19v-8.5Z" fill="currentColor" />
        </svg>
      </span>
      <span className={`${sizes.text} font-display font-extrabold tracking-tight text-ink leading-none`}>
        nestify
      </span>
    </div>
  );

  if (!to) {
    return <div className="group cursor-default inline-block">{logoContent}</div>;
  }

  return (
    <Link 
      to={to} 
      className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
    >
      {logoContent}
    </Link>
  );
};

export default Logo;
