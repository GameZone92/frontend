export function MinesThumbnail({ className = '' }: { className?: string }) {
  const tiles: Array<'hidden' | 'gem' | 'mine' | 'gem-faded'> = [
    'hidden',
    'hidden',
    'gem',
    'hidden',
    'gem',
    'hidden',
    'mine',
    'hidden',
    'hidden',
    'gem-faded',
    'hidden',
    'gem',
    'hidden',
    'hidden',
    'gem-faded',
    'hidden',
  ];

  const SIZE = 56;
  const GAP = 8;
  const PAD = 24;

  const fillOf = (t: (typeof tiles)[number]) => {
    if (t === 'gem') return 'url(#minesCardGem)';
    if (t === 'gem-faded') return 'url(#minesCardGemFaded)';
    if (t === 'mine') return 'url(#minesCardMine)';
    return 'url(#minesCardHidden)';
  };

  const ringOf = (t: (typeof tiles)[number]) => {
    if (t === 'gem') return 'rgba(0,255,163,0.55)';
    if (t === 'gem-faded') return 'rgba(0,255,163,0.18)';
    if (t === 'mine') return 'rgba(255,77,109,0.7)';
    return 'rgba(255,255,255,0.10)';
  };

  return (
    <svg
      viewBox={`0 0 ${PAD * 2 + 4 * SIZE + 3 * GAP} ${PAD * 2 + 4 * SIZE + 3 * GAP}`}
      preserveAspectRatio="xMidYMid meet"
      className={`tabular-nums ${className ?? ''}`}
      role="img"
      aria-label="Mines preview grid"
    >
      <defs>
        <linearGradient id="minesCardHidden" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="100%" stopColor="rgba(16,20,29,0.85)" />
        </linearGradient>
        <linearGradient id="minesCardGem" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(0,255,163,0.45)" />
          <stop offset="100%" stopColor="rgba(94,231,255,0.25)" />
        </linearGradient>
        <linearGradient id="minesCardGemFaded" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(0,255,163,0.14)" />
          <stop offset="100%" stopColor="rgba(16,20,29,0.7)" />
        </linearGradient>
        <linearGradient id="minesCardMine" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,77,109,0.55)" />
          <stop offset="100%" stopColor="rgba(255,93,171,0.35)" />
        </linearGradient>
        <filter id="minesCardGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {tiles.map((t, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = PAD + col * (SIZE + GAP);
        const y = PAD + row * (SIZE + GAP);
        const isGem = t === 'gem';
        const isMine = t === 'mine';
        return (
          <g key={i}>
            {isMine ? (
              <rect
                x={x - 4}
                y={y - 4}
                width={SIZE + 8}
                height={SIZE + 8}
                rx="14"
                fill="rgba(255,77,109,0.18)"
                filter="url(#minesCardGlow)"
              />
            ) : null}
            <rect
              x={x}
              y={y}
              width={SIZE}
              height={SIZE}
              rx="10"
              fill={fillOf(t)}
              stroke={ringOf(t)}
              strokeWidth={isMine ? 1.6 : 1}
            />
            {isGem || t === 'gem-faded' ? (
              <g
                transform={`translate(${x + SIZE / 2 - 9}, ${y + SIZE / 2 - 9})`}
                opacity={t === 'gem-faded' ? 0.55 : 1}
              >
                <path
                  d="M3 1.5h12l3 4.5-9 11L0 6z"
                  fill="none"
                  stroke="#00ffa3"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path d="M0 6h18" stroke="#00ffa3" strokeWidth="1.4" />
                <path
                  d="M9 1.5 6 6l3 11 3-11-3-4.5z"
                  fill="none"
                  stroke="#00ffa3"
                  strokeWidth="1.2"
                />
              </g>
            ) : null}
            {isMine ? (
              <g
                transform={`translate(${x + SIZE / 2 - 10}, ${y + SIZE / 2 - 10})`}
              >
                <circle cx="9" cy="11" r="6.5" fill="#fff" />
                <path
                  d="M12.5 6.5 16 3"
                  stroke="#fff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M14 4.5 17 3.6"
                  stroke="#fff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
