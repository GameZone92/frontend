export function KenoThumbnail({ className = '' }: { className?: string }) {
  const VIEW_W = 320;
  const VIEW_H = 200;

  const COLS = 8;
  const ROWS = 5;
  const TILE = 28;
  const GAP = 4;

  const gridW = COLS * TILE + (COLS - 1) * GAP;
  const gridH = ROWS * TILE + (ROWS - 1) * GAP;
  const startX = (VIEW_W - gridW) / 2;
  const startY = (VIEW_H - gridH) / 2;

  const picked = new Set([6, 13, 20, 27, 34]);
  const hits = new Set([13, 27]);
  const drawn = new Set([3, 17, 30, 38]);

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Keno number grid"
    >
      <defs>
        <pattern
          id="kenoCardGrid"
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
      </defs>

      <rect
        x="0"
        y="0"
        width={VIEW_W}
        height={VIEW_H}
        fill="url(#kenoCardGrid)"
      />

      {Array.from({ length: COLS * ROWS }, (_, idx) => {
        const col = idx % COLS;
        const row = Math.floor(idx / COLS);
        const x = startX + col * (TILE + GAP);
        const y = startY + row * (TILE + GAP);
        const isHit = hits.has(idx);
        const isPicked = picked.has(idx);
        const isDrawn = drawn.has(idx);

        const fill = isHit
          ? 'rgba(255,200,87,0.22)'
          : isPicked
            ? 'rgba(58,161,255,0.18)'
            : isDrawn
              ? 'rgba(255,255,255,0.04)'
              : 'rgba(255,255,255,0.03)';
        const stroke = isHit
          ? 'rgba(255,200,87,0.85)'
          : isPicked
            ? 'rgba(58,161,255,0.55)'
            : isDrawn
              ? 'rgba(255,255,255,0.18)'
              : 'rgba(255,255,255,0.08)';
        const textFill = isHit
          ? '#ffc857'
          : isPicked
            ? '#3aa1ff'
            : isDrawn
              ? 'rgba(255,255,255,0.65)'
              : 'rgba(255,255,255,0.45)';

        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width={TILE}
              height={TILE}
              rx={5}
              fill={fill}
              stroke={stroke}
            />
            <text
              x={x + TILE / 2}
              y={y + TILE / 2 + 3.5}
              textAnchor="middle"
              fontSize="10"
              fontFamily="avertastd-mono, avertastd, sans-serif"
              fontWeight="800"
              fill={textFill}
            >
              {idx + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
