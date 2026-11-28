export function DiceThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Dice target track"
    >
      <defs>
        <linearGradient id="diceCardWin" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#00ffa3" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#5ee7ff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#00ffa3" stopOpacity="0.55" />
        </linearGradient>
        <pattern
          id="diceCardGrid"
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
        <filter id="diceCardGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#diceCardGrid)" />

      <g transform="translate(28, 30)">
        <rect
          x="0"
          y="0"
          width="92"
          height="36"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,255,255,0.08)"
        />
        <text
          x="46"
          y="24"
          textAnchor="middle"
          fontSize="18"
          fontFamily="avertastd-mono, avertastd, sans-serif"
          fontWeight="800"
          fill="#5ee7ff"
        >
          34.71
        </text>
      </g>

      <g transform="translate(200, 30)">
        <rect
          x="0"
          y="0"
          width="92"
          height="36"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,255,255,0.08)"
        />
        <text
          x="46"
          y="24"
          textAnchor="middle"
          fontSize="12"
          fontFamily="avertastd-mono, avertastd, sans-serif"
          fontWeight="700"
          fill="rgba(255,255,255,0.75)"
        >
          &lt; 50.00
        </text>
      </g>

      <rect
        x="28"
        y="118"
        width="264"
        height="14"
        rx="7"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.10)"
      />
      <rect
        x="28"
        y="118"
        width="132"
        height="14"
        rx="7"
        fill="url(#diceCardWin)"
        filter="url(#diceCardGlow)"
      />

      <text
        x="28"
        y="152"
        fontSize="10"
        fontFamily="avertastd-mono, avertastd, sans-serif"
        fontWeight="700"
        fill="rgba(124,135,154,0.95)"
      >
        0
      </text>
      <text
        x="292"
        y="152"
        textAnchor="end"
        fontSize="10"
        fontFamily="avertastd-mono, avertastd, sans-serif"
        fontWeight="700"
        fill="rgba(124,135,154,0.95)"
      >
        100
      </text>

      <rect x="158" y="106" width="4" height="38" rx="2" fill="#ffffff" />

      <circle
        cx="120"
        cy="125"
        r="9"
        fill="#00ffa3"
        stroke="#05060b"
        strokeWidth="3"
      >
        <animate
          attributeName="r"
          values="9;11;9"
          dur="1.6s"
          repeatCount="indefinite"
        />
      </circle>
      <circle cx="120" cy="125" r="14" fill="rgba(0,255,163,0.18)">
        <animate
          attributeName="r"
          values="12;18;12"
          dur="1.6s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}
