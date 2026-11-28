export function ScratchThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Scratch cards"
    >
      <defs>
        <pattern
          id="scratchCardGrid"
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
        <linearGradient id="scratchFoil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a2c5e" />
          <stop offset="55%" stopColor="#2a1e44" />
          <stop offset="100%" stopColor="#1c1430" />
        </linearGradient>
        <linearGradient id="scratchTicket" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,93,171,0.18)" />
          <stop offset="100%" stopColor="rgba(155,109,255,0.12)" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#scratchCardGrid)" />

      <g transform="translate(60, 20) rotate(-6 100 80)">
        <rect
          x="0"
          y="0"
          width="200"
          height="160"
          rx="14"
          fill="url(#scratchTicket)"
          stroke="rgba(255,93,171,0.45)"
          strokeWidth="1.5"
        />
        <rect
          x="14"
          y="10"
          width="172"
          height="16"
          rx="8"
          fill="rgba(0,0,0,0.32)"
          stroke="rgba(255,255,255,0.08)"
        />
        <text
          x="100"
          y="22"
          textAnchor="middle"
          fontSize="9"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="2.6"
          fill="#ff8ec4"
        >
          SCRATCH
        </text>

        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => {
            const x = 18 + col * 56;
            const y = 36 + row * 38;
            if (row === 1 && col === 1) {
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={x}
                    y={y}
                    width="48"
                    height="30"
                    rx="6"
                    fill="rgba(255,93,171,0.18)"
                    stroke="rgba(255,93,171,0.5)"
                  />
                  <path
                    d={`M ${x + 24} ${y + 9} L ${x + 16} ${y + 16} L ${x + 24} ${y + 25} L ${x + 32} ${y + 16} Z`}
                    fill="#ff5dab"
                    opacity="0.9"
                  />
                </g>
              );
            }
            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width="48"
                  height="30"
                  rx="6"
                  fill="url(#scratchFoil)"
                  stroke="rgba(255,255,255,0.10)"
                />
                <text
                  x={x + 24}
                  y={y + 22}
                  textAnchor="middle"
                  fontSize="14"
                  fontFamily="avertastd, 'Nunito Sans', sans-serif"
                  fontWeight="800"
                  fill="rgba(255,255,255,0.32)"
                >
                  ?
                </text>
              </g>
            );
          }),
        )}
      </g>

      <g transform="translate(122, 8)">
        <rect
          x="0"
          y="0"
          width="76"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,93,171,0.4)"
        />
        <circle cx="12" cy="10" r="3" fill="#ff5dab" />
        <text
          x="45"
          y="14"
          textAnchor="middle"
          fontSize="8"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.4"
          fill="#ff5dab"
        >
          MATCH 3
        </text>
      </g>
    </svg>
  );
}
