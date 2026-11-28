export function HashDiceThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Hash Dice cryptographic roll"
    >
      <defs>
        <linearGradient id="hdWinGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="hdCardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="320" height="200" fill="#0b1120" />

      {/* Cyber Grid */}
      <g opacity="0.15">
        {Array.from({ length: 11 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={i * 32}
            y1="0"
            x2={i * 32}
            y2="200"
            stroke="#10b981"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1="0"
            y1={i * 32}
            x2="320"
            y2={i * 32}
            stroke="#10b981"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* 5 Digital Digit Boxes */}
      {['4', '9', '9', '9', '9'].map((digit, i) => (
        <g key={i} transform={`translate(${46 + i * 46}, 45)`}>
          <rect
            width="38"
            height="52"
            rx="6"
            fill="url(#hdCardGrad)"
            stroke="#10b981"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />
          <text
            x="19"
            y="36"
            fill="#34d399"
            fontFamily="monospace"
            fontSize="26"
            fontWeight="bold"
            textAnchor="middle"
          >
            {digit}
          </text>
        </g>
      ))}

      {/* Hash line */}
      <text
        x="160"
        y="125"
        fill="#64748b"
        fontFamily="monospace"
        fontSize="10"
        textAnchor="middle"
      >
        SHA-256: 7f8a94b0...e412
      </text>

      {/* Target slider bar */}
      <rect x="35" y="145" width="250" height="10" rx="5" fill="#1e293b" />
      <rect x="35" y="145" width="125" height="10" rx="5" fill="url(#hdWinGrad)" />
      <circle cx="160" cy="150" r="8" fill="#ffffff" stroke="#10b981" strokeWidth="3" />

      {/* Condition label */}
      <text
        x="160"
        y="180"
        fill="#94a3b8"
        fontSize="11"
        fontWeight="600"
        textAnchor="middle"
      >
        ROLL LOW &lt; 50,000 · 1.98×
      </text>
    </svg>
  );
}
