export function TowerThumbnail({ className = '' }: { className?: string }) {
  const VIEW_W = 320;
  const VIEW_H = 200;

  const TILE_W = 46;
  const TILE_H = 22;
  const TILE_GAP = 6;
  const ROW_GAP = 8;
  const BAR_W = 3;
  const BAR_H = 14;
  const BAR_GAP = 5;

  const COLS = 3;
  const ROWS = 5;

  const rowWidth =
    COLS * TILE_W + (COLS - 1) * TILE_GAP + 2 * (BAR_W + BAR_GAP);
  const startX = (VIEW_W - rowWidth) / 2;

  const rowStride = TILE_H + ROW_GAP;
  const totalHeight = ROWS * TILE_H + (ROWS - 1) * ROW_GAP;
  const startY = (VIEW_H - totalHeight) / 2;

  type State = 'safe' | 'active' | 'future' | 'mine';
  const rows: State[][] = [
    ['future', 'future', 'mine'],
    ['future', 'future', 'future'],
    ['active', 'active', 'active'],
    ['future', 'safe', 'future'],
    ['future', 'safe', 'future'],
  ];

  const tone = (s: State) => {
    switch (s) {
      case 'safe':
        return { fill: 'rgba(0,255,163,0.18)', stroke: 'rgba(0,255,163,0.55)' };
      case 'active':
        return {
          fill: 'rgba(255,77,109,0.16)',
          stroke: 'rgba(255,77,109,0.7)',
        };
      case 'mine':
        return {
          fill: 'rgba(255,77,109,0.10)',
          stroke: 'rgba(255,77,109,0.45)',
        };
      case 'future':
      default:
        return {
          fill: 'rgba(255,255,255,0.04)',
          stroke: 'rgba(255,255,255,0.08)',
        };
    }
  };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Tower climb"
    >
      <defs>
        <pattern
          id="towerCardGrid"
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
        fill="url(#towerCardGrid)"
      />

      {rows.map((row, rowIdx) => {
        const y = startY + rowIdx * rowStride;
        const isActiveRow = row.includes('active');

        const tilesStartX = startX + BAR_W + BAR_GAP;
        const tilesEndX = tilesStartX + COLS * TILE_W + (COLS - 1) * TILE_GAP;

        return (
          <g key={rowIdx}>
            <rect
              x={startX}
              y={y + (TILE_H - BAR_H) / 2}
              width={BAR_W}
              height={BAR_H}
              rx={BAR_W / 2}
              fill={isActiveRow ? '#ff4d6d' : 'transparent'}
            />
            <rect
              x={tilesEndX + BAR_GAP}
              y={y + (TILE_H - BAR_H) / 2}
              width={BAR_W}
              height={BAR_H}
              rx={BAR_W / 2}
              fill={isActiveRow ? '#ff4d6d' : 'transparent'}
            />

            {row.map((state, tileIdx) => {
              const x = tilesStartX + tileIdx * (TILE_W + TILE_GAP);
              const t = tone(state);
              return (
                <g key={tileIdx}>
                  <rect
                    x={x}
                    y={y}
                    width={TILE_W}
                    height={TILE_H}
                    rx={6}
                    fill={t.fill}
                    stroke={t.stroke}
                  />
                  {state === 'safe' ? (
                    <path
                      d={`M ${x + TILE_W / 2 - 5} ${y + TILE_H / 2} l 4 4 l 7 -8`}
                      fill="none"
                      stroke="#00ffa3"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : null}
                  {state === 'active' ? (
                    <circle
                      cx={x + TILE_W / 2}
                      cy={y + TILE_H / 2}
                      r="2"
                      fill="#ff4d6d"
                    />
                  ) : null}
                  {state === 'mine' ? (
                    <g
                      stroke="#ff4d6d"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      fill="none"
                    >
                      <circle
                        cx={x + TILE_W / 2}
                        cy={y + TILE_H / 2 + 1}
                        r="4"
                        fill="rgba(255,77,109,0.2)"
                      />
                      <path
                        d={`M ${x + TILE_W / 2 + 4} ${y + TILE_H / 2 - 3} l 2 -2`}
                      />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
