import React from 'react';

interface BrandLogoProps {
  className?: string;
  height?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', height = 36 }) => {
  return (
    <img
      src="/arrosa-logo.png"
      alt="ARROSA Finance"
      style={{ height: `${height}px`, width: 'auto' }}
      className={`object-contain select-none ${className}`}
    />
  );
};
