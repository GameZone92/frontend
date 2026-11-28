export function DoubleThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Double"
    >
      <defs>
        <pattern
          id="doubleCardGrid"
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

      <rect x="0" y="0" width="320" height="200" fill="url(#doubleCardGrid)" />

      <g transform="translate(0, 70)">
        <rect x="0" y="0" width="320" height="60" fill="rgba(0,0,0,0.4)" />

        {[
          { color: '#2a2f3a', textColor: '#ffffff', label: '11' },
          { color: '#ff4d61', textColor: '#ffffff', label: '4' },
          { color: '#2a2f3a', textColor: '#ffffff', label: '13' },
          { color: '#36c97a', textColor: '#0b0e14', label: '◆' },
          { color: '#ff4d61', textColor: '#ffffff', label: '6' },
          { color: '#2a2f3a', textColor: '#ffffff', label: '10' },
          { color: '#ff4d61', textColor: '#ffffff', label: '2' },
        ].map((t, i) => {
          const x = i * 48 - 8;
          return (
            <g key={i}>
              <rect
                x={x}
                y="8"
                width="42"
                height="42"
                rx="8"
                fill={t.color}
                stroke="rgba(255,255,255,0.08)"
              />
              <text
                x={x + 21}
                y="36"
                textAnchor="middle"
                fontSize="18"
                fontFamily="avertastd, 'Nunito Sans', sans-serif"
                fontWeight="800"
                fill={t.textColor}
              >
                {t.label}
              </text>
            </g>
          );
        })}

        <g>
          <polygon points="156,2 168,2 162,9" fill="#ffb627" />
          <rect x="161" y="10" width="2" height="40" fill="#ffb627" rx="1" />
          <polygon points="156,58 168,58 162,51" fill="#ffb627" />
        </g>
      </g>

      <g transform="translate(120, 12)">
        <rect
          x="0"
          y="0"
          width="80"
          height="20"
          rx="10"
          fill="rgba(0,0,0,0.45)"
          stroke="rgba(255,77,97,0.4)"
        />
        <circle cx="12" cy="10" r="3" fill="#ff4d61" />
        <text
          x="50"
          y="14"
          textAnchor="middle"
          fontSize="8"
          fontFamily="avertastd, 'Nunito Sans', sans-serif"
          fontWeight="800"
          letterSpacing="1.4"
          fill="#ff4d61"
        >
          RED · 2×
        </text>
      </g>
    </svg>
  );
}
