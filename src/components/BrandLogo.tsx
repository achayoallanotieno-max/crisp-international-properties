import { useState } from 'react';

/**
 * To use the exact uploaded logo image file without modification, save it to
 * `/public/logo.png` (or `/src/assets/logo.png`) and set OFFICIAL_LOGO_SRC below
 * to that exact path (e.g. '/logo.png').
 */
const OFFICIAL_LOGO_SRC = '/assets/crisp-logo-light.png';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'sm',
  showTagline = false,
  className = '',
}: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (OFFICIAL_LOGO_SRC && !imgFailed) {
    const heightClass =
      size === 'lg'
        ? 'h-24 sm:h-28'
        : size === 'md'
          ? 'h-16 sm:h-20'
          : 'h-11 sm:h-13';

    return (
      <img
        src={OFFICIAL_LOGO_SRC}
        alt="Crisp International Properties — Your Partner in Luxury Living"
        onError={() => setImgFailed(true)}
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain select-none shrink-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)] ${className}`}
      />
    );
  }

  const iconSize = size === 'lg' ? 56 : size === 'md' ? 44 : 34;
  const titleSize =
    size === 'lg'
      ? 'text-xl sm:text-2xl tracking-[0.18em]'
      : size === 'md'
        ? 'text-base sm:text-lg tracking-[0.16em]'
        : 'text-[13px] sm:text-sm tracking-[0.14em]';
  const subSize =
    size === 'lg'
      ? 'text-[11px] tracking-[0.28em]'
      : size === 'md'
        ? 'text-[10px] tracking-[0.24em]'
        : 'text-[9px] tracking-[0.2em]';

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {/* Gold Palm Trees & Architectural House Roof Emblem */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Subtle Gold Outer Arc */}
        <circle
          cx="32"
          cy="32"
          r="29"
          stroke="#C9A227"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        {/* Left Palm Tree */}
        <path
          d="M19 42C19 35 17 30 14.5 26"
          stroke="#C9A227"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M14.5 26C11 25 8.5 27 7.5 29.5M14.5 26C11.5 23 10 20 11 17.5M14.5 26C16.5 22.5 19.5 21 22.5 22M14.5 26C18 25.5 20.5 27.5 21 30"
          stroke="#DFB83A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Right Palm Tree */}
        <path
          d="M45 42C45 35 47 30 49.5 26"
          stroke="#C9A227"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M49.5 26C53 25 55.5 27 56.5 29.5M49.5 26C52.5 23 54 20 53 17.5M49.5 26C47.5 22.5 44.5 21 41.5 22M49.5 26C46 25.5 43.5 27.5 43 30"
          stroke="#DFB83A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Architectural House Roof */}
        <path
          d="M17 37L32 23.5L47 37"
          stroke="#C9A227"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 34.5L32 26L41.5 34.5"
          stroke="#DFB83A"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.85"
        />
        {/* Chimney */}
        <path
          d="M39.5 29.5V24.5H42.5V32.2"
          stroke="#C9A227"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Luxury House Windows */}
        <rect
          x="28.7"
          y="33.5"
          width="2.6"
          height="2.6"
          fill="#C9A227"
        />
        <rect
          x="32.7"
          y="33.5"
          width="2.6"
          height="2.6"
          fill="#C9A227"
        />
        <rect
          x="28.7"
          y="37.5"
          width="2.6"
          height="2.6"
          fill="#C9A227"
        />
        <rect
          x="32.7"
          y="37.5"
          width="2.6"
          height="2.6"
          fill="#C9A227"
        />
        {/* Base Horizon Line */}
        <path
          d="M14 43.5H50"
          stroke="#C9A227"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Wordmark */}
      <div className="flex flex-col leading-none whitespace-nowrap">
        <span
          className={`font-display font-semibold text-[#C9A227] uppercase ${titleSize}`}
        >
          Crisp
        </span>
        <span
          className={`font-sans font-medium text-[#F5F3EE] uppercase mt-1 ${subSize}`}
        >
          International Properties
        </span>
        {showTagline && (
          <span className="font-sans text-[10px] tracking-[0.22em] uppercase text-[#A9A49A] mt-2">
            Your Partner in Luxury Living
          </span>
        )}
      </div>
    </div>
  );
}
