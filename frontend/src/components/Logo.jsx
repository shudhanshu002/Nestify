import React from 'react';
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
  const heightClasses = {
    xs: 'h-6',
    sm: 'h-7',
    md: 'h-8 sm:h-9',
    lg: 'h-11 sm:h-12',
    xl: 'h-14 sm:h-16',
  }[size] || 'h-8 sm:h-9';

  const logoContent = (
    <div className={`relative inline-flex items-center justify-center transition-opacity duration-200 group-hover:opacity-90 ${className}`}>
      <img 
        src="/nestify-wordmark.png" 
        alt="Nestify" 
        className={`${heightClasses} w-auto object-contain select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-all ${imgClassName}`}
        loading="eager"
      />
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
