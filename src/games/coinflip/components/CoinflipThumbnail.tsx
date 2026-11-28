export function CoinflipThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Coin flip"
    >
      <defs>
        <pattern
          id="coinCardGrid"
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
        <radialGradient id="coinFaceA" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0%" stopColor="#ffe082" />
          <stop offset="55%" stopColor="#ffb627" />
          <stop offset="100%" stopColor="#7a4a00" />
        </radialGradient>
        <radialGradient id="coinFaceB" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0%" stopColor="#fff0a8" />
          <stop offset="55%" stopColor="#ffc857" />
          <stop offset="100%" stopColor="#8a5500" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#coinCardGrid)" />

      <g transform="translate(82, 36) rotate(-12 60 60)">
        <ellipse
          cx="60"
          cy="60"
          rx="56"
          ry="58"
          fill="url(#coinFaceB)"
          stroke="rgba(0,0,0,0.4)"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="rgba(168,111,0,0.55)"
          strokeWidth="2"
        />
        <path
          d="M60 28l9.7 23.5L94 54l-19.4 16.8L80.5 96 60 82.7 39.5 96l5.9-25.2L26 54l24.3-2.5z"
          fill="#10141d"
          opacity="0.85"
        />
      </g>

      <g transform="translate(168, 28) rotate(14 64 64)">
        <ellipse
          cx="64"
          cy="64"
          rx="58"
          ry="60"
          fill="url(#coinFaceA)"
          stroke="rgba(0,0,0,0.45)"
        />
        <circle
          cx="64"
          cy="64"
          r="50"
          fill="none"
          stroke="rgba(168,111,0,0.6)"
          strokeWidth="2"
        />
        <path
          d="M30 56l16 16 18-20 18 20 16-16v40H30z"
          fill="#10141d"
          opacity="0.85"
        />
        <circle cx="30" cy="52" r="3.5" fill="#10141d" opacity="0.85" />
        <circle cx="64" cy="32" r="3.5" fill="#10141d" opacity="0.85" />
        <circle cx="98" cy="52" r="3.5" fill="#10141d" opacity="0.85" />
      </g>

      <g transform="translate(126, 12)">
        <rect
          x="0"
          y="0"
          width="68"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,182,39,0.4)"
        />
        <circle cx="12" cy="10" r="3" fill="#ffb627" />
        <text
          x="42"
          y="14"
          textAnchor="middle"
          fontSize="8"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.4"
          fill="#ffb627"
        >
          1.92×
        </text>
      </g>
    </svg>
  );
}
