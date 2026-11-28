export function BingoThumbnail({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="Bingo lottery card and balls"
    >
      <defs>
        <linearGradient id="bingoBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="ballRed" x1="0.2" y1="0.2" x2="0.8" y2="0.8">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="50%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <linearGradient id="ballGreen" x1="0.2" y1="0.2" x2="0.8" y2="0.8">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="50%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id="ballGold" x1="0.2" y1="0.2" x2="0.8" y2="0.8">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      <rect width="320" height="200" fill="url(#bingoBg)" />

      {/* Cyber ambient circles */}
      <circle cx="160" cy="100" r="120" fill="#10b981" opacity="0.08" filter="blur(30px)" />
      <circle cx="260" cy="50" r="80" fill="#f59e0b" opacity="0.08" filter="blur(20px)" />

      {/* Center 5x5 Bingo Card tilted slightly */}
      <g transform="translate(60, 20) rotate(-4 80 80)">
        <rect
          width="150"
          height="150"
          rx="12"
          fill="url(#cardGrad)"
          stroke="#10b981"
          strokeWidth="1.5"
          strokeOpacity="0.5"
          filter="drop-shadow(0 10px 20px rgba(0,0,0,0.6))"
        />

        {/* 5x5 Grid dots/cells */}
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 5 }).map((_, c) => {
            const isCenter = r === 2 && c === 2;
            const isHit = (r === 0 && c === 0) || (r === 1 && c === 1) || (r === 3 && c === 3) || (r === 4 && c === 4);
            return (
              <rect
                key={`${r}-${c}`}
                x={12 + c * 26}
                y={12 + r * 26}
                width="22"
                height="22"
                rx="4"
                fill={isCenter ? '#f59e0b' : isHit ? '#10b981' : '#334155'}
                opacity={isCenter || isHit ? 0.9 : 0.4}
              />
            );
          }),
        )}

        {/* Diagonal winning laser line */}
        <line x1="23" y1="23" x2="127" y2="127" stroke="#34d399" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
      </g>

      {/* 3D Floating Bingo Balls */}
      {/* Ball 7 Red */}
      <g transform="translate(45, 125)">
        <circle cx="22" cy="22" r="22" fill="url(#ballRed)" filter="drop-shadow(0 6px 12px rgba(225,29,72,0.5))" />
        <circle cx="22" cy="22" r="10" fill="#ffffff" opacity="0.9" />
        <text x="22" y="26" textAnchor="middle" fill="#881337" fontSize="11" fontWeight="900" fontFamily="sans-serif">
          7
        </text>
      </g>

      {/* Ball 25 Green */}
      <g transform="translate(230, 115)">
        <circle cx="26" cy="26" r="26" fill="url(#ballGreen)" filter="drop-shadow(0 8px 16px rgba(16,185,129,0.5))" />
        <circle cx="26" cy="26" r="12" fill="#ffffff" opacity="0.9" />
        <text x="26" y="30" textAnchor="middle" fill="#064e3b" fontSize="12" fontWeight="900" fontFamily="sans-serif">
          25
        </text>
      </g>

      {/* Ball 50 Gold */}
      <g transform="translate(240, 35)">
        <circle cx="18" cy="18" r="18" fill="url(#ballGold)" filter="drop-shadow(0 4px 10px rgba(245,158,11,0.5))" />
        <circle cx="18" cy="18" r="8" fill="#ffffff" opacity="0.9" />
        <text x="18" y="22" textAnchor="middle" fill="#78350f" fontSize="9" fontWeight="900" fontFamily="sans-serif">
          50
        </text>
      </g>

      {/* Multiplier Badge */}
      <g transform="translate(160, 168)">
        <rect x="-60" y="-12" width="120" height="24" rx="12" fill="#10b981" />
        <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="sans-serif">
          UP TO 10,000×
        </text>
      </g>
    </svg>
  );
}
