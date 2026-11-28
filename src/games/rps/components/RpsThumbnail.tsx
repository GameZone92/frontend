import type { CSSProperties } from 'react';
import { RpsHandArt } from './RpsHand';

/** Hand colours of the original art, so the thumbnail looks the same outside a game frame. */
const THUMB_COLORS = {
  '--g-rps-player-hi': '#ffc200',
  '--g-rps-player-lo': '#ff7f00',
  '--g-rps-opponent-hi': '#ffffff',
  '--g-rps-opponent-lo': '#8ea3b2',
  '--g-rps-hand-ink': '#304553',
} as CSSProperties;

export function RpsThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      style={THUMB_COLORS}
      role="img"
      aria-label="Rock, paper and scissors hands"
    >
      <defs>
        <pattern
          id="rpsThumbGrid"
          x="0"
          y="0"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect x="0" y="0" width="320" height="200" fill="url(#rpsThumbGrid)" />

      <g transform="rotate(-8 92 104)">
        <rect x="48" y="54" width="88" height="100" rx="12" fill="#2f4553" />
        <RpsHandArt
          move="scissors"
          side="opponent"
          x="56"
          y="62"
          width="72"
          height="84"
        />
      </g>
      <g transform="rotate(8 228 104)">
        <rect
          x="184"
          y="54"
          width="88"
          height="100"
          rx="12"
          fill="#2f4553"
          stroke="#9347ff"
          strokeWidth="4"
        />
        <RpsHandArt
          move="rock"
          side="player"
          x="192"
          y="62"
          width="72"
          height="84"
        />
      </g>

      <rect x="132" y="88" width="56" height="24" rx="12" fill="#9347ff" />
      <text
        x="160"
        y="105"
        textAnchor="middle"
        fontSize="12"
        fontFamily="avertastd, 'Nunito Sans', sans-serif"
        fontWeight="800"
        fill="#ffffff"
      >
        1.96x
      </text>
    </svg>
  );
}
