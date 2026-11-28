export function WheelThumbnail({ className = '' }: { className?: string }) {
  const SEG = 10;
  const VIEW = 200;
  const C = VIEW / 2;
  const R = 78;
  const HUB = 22;

  const colors = [
    '#ff4d6d',
    '#5ee7ff',
    '#ffc857',
    '#5ee7ff',
    '#ff4d6d',
    '#00ffa3',
    '#5ee7ff',
    '#ffc857',
    '#5ee7ff',
    '#9b6dff',
  ];

  function slice(i: number): string {
    const segAngle = (Math.PI * 2) / SEG;
    const start = i * segAngle - Math.PI / 2;
    const end = (i + 1) * segAngle - Math.PI / 2;
    const x1 = C + R * Math.cos(start);
    const y1 = C + R * Math.sin(start);
    const x2 = C + R * Math.cos(end);
    const y2 = C + R * Math.sin(end);
    return `M ${C} ${C} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
  }

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      preserveAspectRatio="xMidYMid meet"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Wheel of multipliers"
    >
      <defs>
        <radialGradient id="wheelCardHub" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#1d2333" />
          <stop offset="80%" stopColor="#10141d" />
          <stop offset="100%" stopColor="#05060b" />
        </radialGradient>
        <pattern
          id="wheelCardGrid"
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

      <rect x="0" y="0" width={VIEW} height={VIEW} fill="url(#wheelCardGrid)" />

      <circle
        cx={C}
        cy={C}
        r={R + 4}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={2}
      />

      <g transform={`rotate(-18 ${C} ${C})`}>
        {colors.map((c, i) => (
          <path
            key={i}
            d={slice(i)}
            fill={c}
            stroke="rgba(0,0,0,0.30)"
            strokeWidth={0.5}
          />
        ))}
      </g>

      <circle
        cx={C}
        cy={C}
        r={HUB}
        fill="url(#wheelCardHub)"
        stroke="rgba(255,255,255,0.10)"
        strokeWidth={2}
      />
      <circle
        cx={C}
        cy={C}
        r={HUB - 5}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
      />

      <polygon
        points={`${C},${C - R + 4} ${C - 8},${C - R - 10} ${C + 8},${C - R - 10}`}
        fill="#ffffff"
        stroke="rgba(0,0,0,0.30)"
      />
      <circle
        cx={C}
        cy={C - R - 6}
        r={3.5}
        fill="#ffc857"
        stroke="rgba(0,0,0,0.30)"
      />
    </svg>
  );
}
