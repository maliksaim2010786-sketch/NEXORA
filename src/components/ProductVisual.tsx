import React, { useState } from 'react';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspect?: '4/3' | '16/9' | '1/1' | '3/4' | 'auto';
}

const SvgAtelierObject: React.FC<{ variant: string; alt: string }> = ({
  variant,
  alt,
}) => {
  if (variant === 'shoes') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="shoeBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F5F3" />
            <stop offset="100%" stopColor="#EAE8E2" />
          </linearGradient>
          <linearGradient id="shoeBody" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#2A2A2C" />
            <stop offset="100%" stopColor="#111111" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#shoeBg)" />
        <ellipse cx="205" cy="232" rx="115" ry="12" fill="rgba(17,17,17,0.09)" />
        <path
          d="M95 198 C105 162, 138 142, 165 138 L192 152 C215 165, 252 174, 304 182 C318 184, 326 196, 322 208 L92 208 Z"
          fill="url(#shoeBody)"
        />
        <path
          d="M92 208 L322 208 C323 219, 316 226, 300 226 L104 226 C92 226, 88 218, 92 208 Z"
          fill="#DFDDD6"
        />
        <path
          d="M172 142 L205 160 M182 138 L215 156 M192 134 L225 152"
          stroke="#B99A63"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line x1="60" y1="252" x2="340" y2="252" stroke="#D8D4CA" strokeWidth="1" />
      </svg>
    );
  }

  if (variant === 'home') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id="homeBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F5F3" />
            <stop offset="100%" stopColor="#E6E1D8" />
          </linearGradient>
          <linearGradient id="brassDome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D3B67F" />
            <stop offset="60%" stopColor="#B99A63" />
            <stop offset="100%" stopColor="#8E7242" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#homeBg)" />
        <ellipse cx="200" cy="240" rx="88" ry="10" fill="rgba(17,17,17,0.08)" />
        <rect x="162" y="138" width="76" height="98" rx="4" fill="#D5CEC2" />
        <rect x="162" y="138" width="24" height="98" rx="2" fill="#E3DDD2" opacity="0.55" />
        <path d="M126 138 C126 84, 274 84, 274 138 Z" fill="url(#brassDome)" />
        <ellipse cx="200" cy="146" rx="68" ry="14" fill="rgba(229, 189, 114, 0.25)" />
        <rect x="195" y="128" width="10" height="12" fill="#171717" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full"
      role="img"
      aria-label={alt}
    >
      <defs>
        <linearGradient id="accBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F5F5F3" />
          <stop offset="100%" stopColor="#EAE8E3" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#accBg)" />
      <ellipse cx="200" cy="212" rx="110" ry="10" fill="rgba(17,17,17,0.07)" />
      <g stroke="#B99A63" strokeWidth="3.5" fill="rgba(17,17,17,0.82)">
        <rect x="92" y="114" width="88" height="62" rx="14" />
        <rect x="220" y="114" width="88" height="62" rx="14" />
      </g>
      <path d="M180 132 Q200 124 220 132" stroke="#B99A63" strokeWidth="3.5" fill="none" />
      <line x1="92" y1="132" x2="64" y2="112" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <line x1="308" y1="132" x2="336" y2="112" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  alt,
  className = '',
  imgClassName = '',
  aspect = '4/3',
}) => {
  const [failed, setFailed] = useState(false);

  const aspectClass =
    aspect === '4/3'
      ? 'aspect-[4/3]'
      : aspect === '16/9'
        ? 'aspect-video'
        : aspect === '1/1'
          ? 'aspect-square'
          : aspect === '3/4'
            ? 'aspect-[3/4]'
            : '';

  if (imageUrl.startsWith('svg:')) {
    const variant = imageUrl.slice(4);
    return (
      <div
        className={`relative overflow-hidden bg-[#F5F5F3] ${aspectClass} ${className}`}
      >
        <div className={`w-full h-full ${imgClassName}`}>
          <SvgAtelierObject variant={variant} alt={alt} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#F5F5F3] ${aspectClass} ${className}`}
    >
      {!failed ? (
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F5F5F3] to-[#E9E7E0]">
          <span className="font-display text-xs tracking-[0.24em] uppercase text-[#858585]">
            NEXORA STUDIO
          </span>
          <span className="mt-2 text-sm font-medium text-[#171717] line-clamp-2">
            {alt}
          </span>
        </div>
      )}
    </div>
  );
};
