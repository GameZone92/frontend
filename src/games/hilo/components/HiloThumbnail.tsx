export function HiloThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Hi-Lo cards"
    >
      <defs>
        <pattern
          id="hiloCardGrid"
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
        <linearGradient id="hiloCardFace" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9ecf3" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#hiloCardGrid)" />

      <g transform="translate(72, 38) rotate(-10 50 70)">
        <rect
          x="0"
          y="0"
          width="100"
          height="140"
          rx="14"
          fill="url(#hiloCardFace)"
          stroke="rgba(0,0,0,0.25)"
          opacity="0.7"
        />
        <text
          x="12"
          y="28"
          fontSize="20"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          7
        </text>
        <text
          x="12"
          y="48"
          fontSize="20"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          ♠
        </text>
        <text
          x="50"
          y="90"
          textAnchor="middle"
          fontSize="56"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#10141d"
        >
          ♠
        </text>
      </g>

      <g transform="translate(150, 30) rotate(8 50 70)">
        <rect
          x="0"
          y="0"
          width="100"
          height="140"
          rx="14"
          fill="url(#hiloCardFace)"
          stroke="rgba(0,0,0,0.25)"
        />
        <text
          x="12"
          y="28"
          fontSize="20"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          Q
        </text>
        <text
          x="12"
          y="48"
          fontSize="20"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          ♥
        </text>
        <text
          x="50"
          y="90"
          textAnchor="middle"
          fontSize="56"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="900"
          fill="#ff4d6d"
        >
          ♥
        </text>
      </g>

      <g transform="translate(20, 30)">
        <rect
          x="0"
          y="0"
          width="58"
          height="22"
          rx="11"
          fill="rgba(0,255,163,0.12)"
          stroke="rgba(0,255,163,0.45)"
        />
        <path
          d="M 12 13 L 18 7 L 24 13"
          fill="none"
          stroke="#00ffa3"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="44"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.2"
          fill="#00ffa3"
        >
          HI
        </text>
      </g>

      <g transform="translate(244, 150)">
        <rect
          x="0"
          y="0"
          width="58"
          height="22"
          rx="11"
          fill="rgba(255,77,109,0.12)"
          stroke="rgba(255,77,109,0.45)"
        />
        <path
          d="M 12 9 L 18 15 L 24 9"
          fill="none"
          stroke="#ff4d6d"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text
          x="44"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.2"
          fill="#ff4d6d"
        >
          LO
        </text>
      </g>
    </svg>
  );
}
