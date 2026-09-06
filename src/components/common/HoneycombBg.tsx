import React from 'react';

export const HoneycombBg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden opacity-[0.035] ${className}`} aria-hidden="true">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="honeycomb-hex" width="56" height="96" patternUnits="userSpaceOnUse" patternTransform="scale(1)">
            <path
              d="M28,0 L56,16 L56,48 L28,64 L0,48 L0,16 Z M28,48 L56,64 L56,96 L28,112 L0,96 L0,64 Z"
              stroke="#D97706"
              strokeWidth="1.5"
              fill="none"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#honeycomb-hex)" />
      </svg>
    </div>
  );
};

export const FloatingBeesBg: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute top-12 left-[10%] text-amber-500/20 text-2xl animate-bee-float select-none">
        🐝
      </div>
      <div className="absolute top-36 right-[12%] text-amber-500/25 text-xl animate-bee-float [animation-delay:1.5s] select-none">
        🐝
      </div>
      <div className="absolute bottom-20 left-[18%] text-amber-500/15 text-3xl animate-bee-float [animation-delay:0.8s] select-none">
        🐝
      </div>
    </div>
  );
};
