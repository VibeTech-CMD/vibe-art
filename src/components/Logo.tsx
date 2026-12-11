import { useRef } from 'react';

interface LogoProps {
  brandName?: string;
  artistName?: string;
  onSecretTrigger?: () => void;
  size?: 'sm' | 'md';
}

/**
 * Custom artistic CD (Christine Diogo) + Vibe Art emblem.
 * Supports an invisible 4-tap gesture within 2 seconds to open Christine's master login.
 */
export function Logo({
  brandName = 'Vibe Art',
  artistName = 'Christine Diogo',
  onSecretTrigger,
  size = 'md',
}: LogoProps) {
  const clickTimestampsRef = useRef<number[]>([]);

  const handleClick = () => {
    if (!onSecretTrigger) return;
    const now = Date.now();
    // Keep only clicks within the last 2000ms
    const recent = [...clickTimestampsRef.current.filter((ts) => now - ts < 2000), now];
    clickTimestampsRef.current = recent;

    if (recent.length >= 4) {
      clickTimestampsRef.current = [];
      onSecretTrigger();
    }
  };

  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${brandName} por ${artistName}`}
      className="group flex items-center gap-3 text-left focus:outline-none select-none cursor-pointer"
    >
      <div
        className={`${iconSize} relative flex shrink-0 items-center justify-center rounded-2xl shadow-md shadow-violet-500/20 transition-transform duration-300 group-hover:scale-[1.03]`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="vibeCdGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="52%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <linearGradient id="vibeBrushGrad" x1="16" y1="14" x2="52" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#vibeCdGrad)" />
          <circle cx="32" cy="32" r="24" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
          {/* Delicate brushstroke leaf ribbon */}
          <path
            d="M16 45C20 25 35 16 50 18C44 26 35 31 23 32.5"
            stroke="url(#vibeBrushGrad)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeOpacity="0.92"
          />
          {/* Monogram C */}
          <path
            d="M31 22.5C28.3 20.3 24.3 20.4 21.6 23C18.7 26 18.7 31.3 21.6 34.4C24.3 37.2 28.4 37.3 31.1 35"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Monogram D */}
          <path
            d="M33.2 21V42.5M33.2 21H38.4C43.9 21 47.4 25.3 47.4 31.7C47.4 38.2 43.9 42.5 38.4 42.5H33.2"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Paint palette sparkle */}
          <circle cx="46.5" cy="18.2" r="2.1" fill="#FDE68A" />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className="font-display text-2xl font-semibold tracking-tight text-[#251742]">
          {brandName}
        </span>
        <span className="mt-0.5 text-[9.5px] font-medium tracking-[0.15em] uppercase text-[#7C3AED]/90">
          by {artistName}
        </span>
      </div>
    </button>
  );
}
