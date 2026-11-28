export function BlackjackThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Blackjack hand"
    >
      <defs>
        <pattern
          id="bjCardGrid"
          x="0"
          y="0"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="0.5"
          />
        </pattern>
        <linearGradient id="bjCardFace" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9ecf3" />
        </linearGradient>
        <radialGradient id="bjFelt" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0%" stopColor="rgba(0,255,163,0.18)" />
          <stop offset="100%" stopColor="rgba(0,255,163,0)" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#bjCardGrid)" />
      <rect x="0" y="40" width="320" height="160" fill="url(#bjFelt)" />

      <g transform="translate(106, 16)">
        <rect
          x="0"
          y="0"
          width="108"
          height="22"
          rx="11"
          fill="rgba(0,0,0,0.55)"
          stroke="rgba(255,200,87,0.5)"
        />
        <circle cx="14" cy="11" r="3" fill="#ffc857" />
        <text
          x="60"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="2"
          fill="#ffc857"
        >
          BLACKJACK · 21
        </text>
      </g>

      <g transform="translate(96, 52) rotate(-10 50 64)">
        <rect
          x="0"
          y="0"
          width="80"
          height="116"
          rx="10"
          fill="url(#bjCardFace)"
          stroke="rgba(0,0,0,0.4)"
        />
        <text
          x="8"
          y="20"
          fontSize="16"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          A
        </text>
        <text
          x="8"
          y="36"
          fontSize="16"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          ♠
        </text>
        <text
          x="40"
          y="78"
          textAnchor="middle"
          fontSize="42"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          ♠
        </text>
      </g>

      <g transform="translate(160, 50) rotate(10 50 64)">
        <rect
          x="0"
          y="0"
          width="80"
          height="116"
          rx="10"
          fill="url(#bjCardFace)"
          stroke="rgba(0,0,0,0.4)"
        />
        <text
          x="8"
          y="20"
          fontSize="16"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          J
        </text>
        <text
          x="8"
          y="36"
          fontSize="16"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          ♥
        </text>
        <text
          x="40"
          y="78"
          textAnchor="middle"
          fontSize="42"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          ♥
        </text>
      </g>
    </svg>
  );
}
