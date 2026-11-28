import type { ReactElement } from 'react';
import { GameAsset } from '../../core';
import type { ScratchSymbol } from '../types';

const Cherry = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" fill="currentColor" />
    <path d="M16 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" fill="currentColor" />
    <path d="M8 13c0-4 4-7 9-9" />
    <path d="M16 13c0-3 1-5 1-9" />
    <path d="M11 5c2-1 4-1 6-1" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

const Lemon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <ellipse
      cx="12"
      cy="12"
      rx="8"
      ry="6"
      transform="rotate(-25 12 12)"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <ellipse cx="12" cy="12" rx="8" ry="6" transform="rotate(-25 12 12)" />
    <path d="M6 8l-1.5-1.5M18 16l1.5 1.5" />
  </svg>
);

const Bell = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 17a6 6 0 0 1 12 0" fill="currentColor" fillOpacity="0.15" />
    <path d="M6 17h12l1 2H5z" fill="currentColor" fillOpacity="0.25" />
    <path d="M12 4v2" />
    <circle cx="12" cy="20.5" r="1" fill="currentColor" />
    <path d="M6 17a6 6 0 0 1 12 0" />
  </svg>
);

const Star = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
  >
    <path
      d="M12 3l2.6 6.3L21.5 10l-5.2 4.5 1.6 6.8L12 17.8l-5.9 3.5 1.6-6.8L2.5 10l6.9-.7z"
      fill="currentColor"
      fillOpacity="0.25"
    />
  </svg>
);

const Gem = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
  >
    <path d="M6 4h12l3 5-9 11L3 9z" fill="currentColor" fillOpacity="0.2" />
    <path d="M3 9h18M9 4l3 5-3 0M15 4l-3 5 3 0M12 9l-3 0M12 9l3 0" />
  </svg>
);

const Crown = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
  >
    <path
      d="M3 8l4 4 5-7 5 7 4-4v10H3z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <circle cx="3" cy="7" r="1.5" fill="currentColor" />
    <circle cx="12" cy="2" r="1.5" fill="currentColor" />
    <circle cx="21" cy="7" r="1.5" fill="currentColor" />
    <path d="M3 18h18" />
  </svg>
);

const Diamond = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinejoin="round"
  >
    <path d="M3 9l4-5h10l4 5-9 12z" fill="currentColor" fillOpacity="0.22" />
    <path d="M3 9h18M9 4l-2 5 5 12M15 4l2 5-5 12" />
  </svg>
);

const ICONS: Record<ScratchSymbol, () => ReactElement> = {
  cherry: Cherry,
  lemon: Lemon,
  bell: Bell,
  star: Star,
  gem: Gem,
  crown: Crown,
  diamond: Diamond,
};

interface Props {
  symbol: ScratchSymbol;
  className?: string;
}

/** Slot `scratch-symbol-<id>` (component assets get `{ data: { id } }`) replaces the drawing. */
export function ScratchSymbolIcon({ symbol, className = 'h-8 w-8' }: Props) {
  const symKey = (
    typeof symbol === 'string'
      ? symbol.toLowerCase().trim()
      : typeof (symbol as any)?.symbol === 'string'
        ? String((symbol as any).symbol).toLowerCase().trim()
        : 'cherry'
  ) as ScratchSymbol;

  const Icon = ICONS[symKey] || Cherry;
  return (
    <GameAsset
      slot={`scratch-symbol-${symKey}`}
      data={{ id: symKey }}
      className={className}
      fallback={
        <span className={className} aria-hidden>
          <Icon />
        </span>
      }
    />
  );
}
