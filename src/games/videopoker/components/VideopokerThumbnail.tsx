export function VideopokerThumbnail({
  className = '',
}: {
  className?: string;
}) {
  const cards = [
    { rank: '10', sym: '♠', red: false, rot: -16, x: 12 },
    { rank: 'J', sym: '♥', red: true, rot: -8, x: 70 },
    { rank: 'Q', sym: '♦', red: true, rot: 0, x: 132 },
    { rank: 'K', sym: '♣', red: false, rot: 8, x: 194 },
    { rank: 'A', sym: '♠', red: false, rot: 16, x: 252 },
  ];

  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Video poker hand"
    >
      <defs>
        <pattern
          id="vpCardGrid"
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
        <linearGradient id="vpCardFace" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9ecf3" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#vpCardGrid)" />

      {cards.map((c, i) => {
        const cx = c.x + 28;
        const cy = 100;
        const color = c.red ? '#ff4d6d' : '#10141d';
        return (
          <g key={i} transform={`translate(${c.x}, 56) rotate(${c.rot} 28 44)`}>
            <rect
              x="0"
              y="0"
              width="56"
              height="88"
              rx="8"
              fill="url(#vpCardFace)"
              stroke="rgba(0,0,0,0.35)"
            />
            <text
              x="6"
              y="14"
              fontSize="11"
              fontFamily="avertastd, 'Nunito Sans', sans-serif"
              fontWeight="900"
              fill={color}
            >
              {c.rank}
            </text>
            <text
              x="6"
              y="26"
              fontSize="11"
              fontFamily="avertastd, 'Nunito Sans', sans-serif"
              fontWeight="900"
              fill={color}
            >
              {c.sym}
            </text>
            <text
              x="28"
              y="56"
              textAnchor="middle"
              fontSize="30"
              fontFamily="avertastd, 'Nunito Sans', sans-serif"
              fontWeight="900"
              fill={color}
            >
              {c.sym}
            </text>
            <circle cx={cx - c.x} cy={cy - 56} r="0" />
          </g>
        );
      })}

      <g transform="translate(108, 16)">
        <rect
          x="0"
          y="0"
          width="104"
          height="22"
          rx="11"
          fill="rgba(0,0,0,0.5)"
          stroke="rgba(255,200,87,0.55)"
        />
        <circle cx="14" cy="11" r="3" fill="#ffc857" />
        <text
          x="58"
          y="15"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="2"
          fill="#ffc857"
        >
          ROYAL · 800x
        </text>
      </g>
    </svg>
  );
}
