import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <img
      src="/images/logo.png"
      alt="Klar Travels"
      className={`select-none ${className}`}
      style={{ height: '40px', objectFit: 'contain' }}
    />
  );
};

export default Logo;
