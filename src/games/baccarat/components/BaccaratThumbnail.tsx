export function BaccaratThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Baccarat table"
    >
      <defs>
        <pattern
          id="bacCardGrid"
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
        <linearGradient id="bacFace" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9ecf3" />
        </linearGradient>
        <radialGradient id="bacFelt" cx="0.5" cy="0.55" r="0.6">
          <stop offset="0%" stopColor="rgba(255,77,109,0.16)" />
          <stop offset="100%" stopColor="rgba(255,77,109,0)" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#bacCardGrid)" />
      <rect x="0" y="32" width="320" height="160" fill="url(#bacFelt)" />

      <g transform="translate(38, 60)">
        <g transform="rotate(-12 28 36)">
          <rect
            x="0"
            y="0"
            width="56"
            height="76"
            rx="8"
            fill="url(#bacFace)"
            stroke="rgba(0,0,0,0.4)"
          />
          <text
            x="6"
            y="14"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            9
          </text>
          <text
            x="6"
            y="26"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            ♠
          </text>
          <text
            x="28"
            y="50"
            textAnchor="middle"
            fontSize="26"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            ♠
          </text>
        </g>
        <g transform="translate(40, 4) rotate(8 28 36)">
          <rect
            x="0"
            y="0"
            width="56"
            height="76"
            rx="8"
            fill="url(#bacFace)"
            stroke="rgba(0,0,0,0.4)"
          />
          <text
            x="6"
            y="14"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            5
          </text>
          <text
            x="6"
            y="26"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            ♣
          </text>
          <text
            x="28"
            y="50"
            textAnchor="middle"
            fontSize="26"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#10141d"
          >
            ♣
          </text>
        </g>
      </g>

      <g transform="translate(186, 60)">
        <g transform="rotate(-12 28 36)">
          <rect
            x="0"
            y="0"
            width="56"
            height="76"
            rx="8"
            fill="url(#bacFace)"
            stroke="rgba(0,0,0,0.4)"
          />
          <text
            x="6"
            y="14"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            A
          </text>
          <text
            x="6"
            y="26"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            ♥
          </text>
          <text
            x="28"
            y="50"
            textAnchor="middle"
            fontSize="26"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            ♥
          </text>
        </g>
        <g transform="translate(40, 4) rotate(8 28 36)">
          <rect
            x="0"
            y="0"
            width="56"
            height="76"
            rx="8"
            fill="url(#bacFace)"
            stroke="rgba(0,0,0,0.4)"
          />
          <text
            x="6"
            y="14"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            8
          </text>
          <text
            x="6"
            y="26"
            fontSize="11"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            ♦
          </text>
          <text
            x="28"
            y="50"
            textAnchor="middle"
            fontSize="26"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="900"
            fill="#ff4d6d"
          >
            ♦
          </text>
        </g>
      </g>

      <g transform="translate(14, 12)">
        <rect
          x="0"
          y="0"
          width="68"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.55)"
          stroke="rgba(255,77,109,0.45)"
        />
        <circle cx="10" cy="10" r="3" fill="#ff4d6d" />
        <text
          x="40"
          y="14"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.6"
          fill="#ff4d6d"
        >
          BANKER
        </text>
      </g>
      <g transform="translate(238, 12)">
        <rect
          x="0"
          y="0"
          width="68"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.55)"
          stroke="rgba(94,231,255,0.45)"
        />
        <circle cx="10" cy="10" r="3" fill="#5ee7ff" />
        <text
          x="40"
          y="14"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.6"
          fill="#5ee7ff"
        >
          PLAYER
        </text>
      </g>
    </svg>
  );
}
