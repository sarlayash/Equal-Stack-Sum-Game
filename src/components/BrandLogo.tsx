import React, { useState } from 'react';
import brandLogoImg from '../assets/images/brand_logo_clean.jpg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-11 h-11 rounded-xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <svg
        viewBox="0 0 64 64"
        aria-label="Equilibrium logo"
        className={`${SIZE_MAP[size]} shrink-0 shadow-xs ${className}`}
      >
        <rect width="64" height="64" rx="14" fill="#0E1624" />
        <rect x="11" y="18" width="11" height="24" rx="2.5" fill="#2563EB" />
        <rect x="26.5" y="18" width="11" height="24" rx="2.5" fill="#F59E0B" />
        <rect x="42" y="18" width="11" height="24" rx="2.5" fill="#0D9488" />
        <rect x="9" y="45" width="46" height="6" rx="3" fill="#10B981" />
      </svg>
    );
  }

  return (
    <img
      src={brandLogoImg}
      alt="Equilibrium logo"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${SIZE_MAP[size]} object-cover shrink-0 border border-slate-800/30 shadow-xs bg-[#0E1624] ${className}`}
    />
  );
};
