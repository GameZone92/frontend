export function LimboThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Limbo multiplier"
    >
      <defs>
        <pattern
          id="limboCardGrid"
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
        <filter id="limboCardGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="limboHero" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#9b6dff" />
          <stop offset="50%" stopColor="#5ee7ff" />
          <stop offset="100%" stopColor="#9b6dff" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#limboCardGrid)" />

      <g transform="translate(112, 28)">
        <rect
          x="0"
          y="0"
          width="96"
          height="22"
          rx="11"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(0,255,163,0.35)"
        />
        <circle cx="14" cy="11" r="3" fill="#00ffa3" />
        <text
          x="58"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="2"
          fill="#00ffa3"
        >
          WIN
        </text>
      </g>

      <text
        x="160"
        y="120"
        textAnchor="middle"
        fontSize="64"
        fontFamily="avertastd-mono, avertastd, sans-serif"
        fontWeight="800"
        fill="url(#limboHero)"
        filter="url(#limboCardGlow)"
      >
        12.48x
      </text>

      <g transform="translate(108, 148)">
        <rect
          x="0"
          y="0"
          width="104"
          height="24"
          rx="12"
          fill="rgba(0,0,0,0.5)"
          stroke="rgba(155,109,255,0.4)"
        />
        <text
          x="14"
          y="16"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="700"
          letterSpacing="2"
          fill="rgba(255,255,255,0.6)"
        >
          TARGET
        </text>
        <text
          x="92"
          y="17"
          textAnchor="end"
          fontSize="12"
          fontFamily="avertastd-mono, avertastd, sans-serif"
          fontWeight="800"
          fill="#9b6dff"
        >
          ≥ 2.00x
        </text>
      </g>
    </svg>
  );
}
