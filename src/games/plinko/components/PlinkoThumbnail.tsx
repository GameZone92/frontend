const THUMB_PEGS: { x: number; y: number }[] = (() => {
  const cx = 160;
  const spacingX = 24;
  const spacingY = 22;
  const topY = 22;
  const pegs: { x: number; y: number }[] = [];
  for (let r = 0; r < 6; r++) {
    const count = r + 3;
    const yPos = topY + r * spacingY;
    const leftmost = cx - ((count - 1) / 2) * spacingX;
    for (let i = 0; i < count; i++) {
      pegs.push({ x: leftmost + i * spacingX, y: yPos });
    }
  }
  return pegs;
})();

const THUMB_CHIPS: { fill: string; label: string }[] = [
  { fill: '#ff4d61', label: '100' },
  { fill: '#ff7a3d', label: '10' },
  { fill: '#ff7a3d', label: '3' },
  { fill: '#ffb627', label: '1.6' },
  { fill: '#ffd66a', label: '1' },
  { fill: '#ffd66a', label: '0.4' },
  { fill: '#ffd66a', label: '1' },
  { fill: '#ffb627', label: '1.6' },
  { fill: '#ff7a3d', label: '3' },
  { fill: '#ff7a3d', label: '10' },
  { fill: '#ff4d61', label: '100' },
];

export function PlinkoThumbnail({ className = '' }: { className?: string }) {
  const stripY = 170;
  const stripTotalWidth = THUMB_CHIPS.length * 26;
  const stripStartX = (320 - stripTotalWidth) / 2 + 1;

  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Plinko"
    >
      <defs>
        <pattern
          id="plinkoCardGrid"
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
        <radialGradient id="plinkoBall" cx="0.35" cy="0.35" r="0.7">
          <stop offset="0%" stopColor="#fff7d0" />
          <stop offset="55%" stopColor="#ffd66a" />
          <stop offset="100%" stopColor="#c47b00" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="url(#plinkoCardGrid)" />

      {THUMB_PEGS.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.2" fill="#e3e8f0" />
      ))}

      <circle cx="148" cy="84" r="7" fill="url(#plinkoBall)" opacity="0.95" />
      <circle cx="148" cy="84" r="10" fill="#ffb627" opacity="0.18" />

      {THUMB_CHIPS.map((c, i) => (
        <g key={i}>
          <rect
            x={stripStartX + i * 26}
            y={stripY}
            width="24"
            height="22"
            rx="5"
            fill={c.fill}
            stroke="rgba(0,0,0,0.25)"
          />
          <text
            x={stripStartX + i * 26 + 12}
            y={stripY + 15}
            textAnchor="middle"
            fontSize="9"
            fontFamily="avertastd, 'Nunito Sans', sans-serif"
            fontWeight="800"
            fill="#0b0e14"
          >
            {c.label}
          </text>
        </g>
      ))}

      <g transform="translate(118, 6)">
        <rect
          x="0"
          y="0"
          width="84"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,93,171,0.4)"
        />
        <circle cx="12" cy="10" r="3" fill="#ff5dab" />
        <text
          x="52"
          y="14"
          textAnchor="middle"
          fontSize="8"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.4"
          fill="#ff5dab"
        >
          DROP BALL
        </text>
      </g>
    </svg>
  );
}
