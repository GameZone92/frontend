export function CrashThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Crash multiplier curve"
    >
      <defs>
        <linearGradient id="crashCardFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#00ffa3" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#00ffa3" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="crashCardGrid"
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
        <filter id="crashCardGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#crashCardGrid)" />

      <line
        x1="20"
        y1="180"
        x2="304"
        y2="180"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="180"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
      />

      <path
        d="M 20 180 Q 100 178 170 130 T 296 28 L 296 180 L 20 180 Z"
        fill="url(#crashCardFill)"
      />

      <path
        d="M 20 180 Q 100 178 170 130 T 296 28"
        fill="none"
        stroke="#00ffa3"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#crashCardGlow)"
      />

      <circle cx="296" cy="28" r="6" fill="#00ffa3">
        <animate
          attributeName="r"
          values="6;9;6"
          dur="1.6s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="296" cy="28" r="14" fill="rgba(0,255,163,0.18)">
        <animate
          attributeName="r"
          values="10;18;10"
          dur="1.6s"
          repeatCount="indefinite"
        />
      </circle>

      <g transform="translate(40, 44)">
        <rect
          x="0"
          y="0"
          width="78"
          height="28"
          rx="8"
          fill="rgba(0, 0, 0, 0.45)"
          stroke="rgba(255,255,255,0.08)"
        />
        <text
          x="39"
          y="19"
          textAnchor="middle"
          fontSize="13"
          fontFamily="avertastd-mono, avertastd, sans-serif"
          fontWeight="800"
          fill="#00ffa3"
        >
          2.48x
        </text>
      </g>
    </svg>
  );
}
