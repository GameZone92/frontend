// UI line icons + illustration pieces for tiles and the hero.

const UI_PATHS = {
  gamepad: 'M6 8h12a4 4 0 014 4v1a4 4 0 01-7 2.6L14 15h-4l-1 .6A4 4 0 012 13v-1a4 4 0 014-4zM7 11v3M5.5 12.5h3M15.5 12h.01M17.5 14h.01',
  sparkles: 'M9 4l1.6 4.4L15 10l-4.4 1.6L9 16l-1.6-4.4L3 10l4.4-1.6zM18 13l.8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8zM17 3l.6 1.4L19 5l-1.4.6L17 7l-.6-1.4L15 5l1.4-.6z',
  bolt: 'M13 3L5 13.5h6L10 21l8-10.5h-6z',
  spade: 'M12 3s-7 5.5-7 10a3.5 3.5 0 006.2 2.2L10 20h4l-1.2-4.8A3.5 3.5 0 0019 13c0-4.5-7-10-7-10z',
  trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4v3h-4z',
  diamond: 'M7 4h10l4 5-9 11L3 9zM3 9h18M9.5 4L8 9l4 11 4-11-1.5-5',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5',
  headset: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H5a1 1 0 01-1-1zM20 14h-3v6h2a1 1 0 001-1z',
  chevron: 'M9 6l6 6-6 6',
  reset: 'M4 12a8 8 0 108-8 8.3 8.3 0 00-5.7 2.3L4 8.5M4 4v4.5h4.5',
  chat: 'M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.6A6.6 6.6 0 013.5 11C3.5 7.1 7.3 4 12 4z',
  signin: 'M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 16l4-4-4-4M14 12H4',
  search: 'M11 4a7 7 0 110 14 7 7 0 010-14zM20 20l-4-4',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  send: 'M4 12l16-8-6 16-2.5-6.5z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
};

export function Ico({ name, size = 20, stroke = 1.9 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={UI_PATHS[name]} />
    </svg>
  );
}

export function Rocket({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <path d="M22 58c-6 2-10 10-10 10s8-4 10-10z" fill="#f97316" />
      <path d="M26 60c-8 6-8 14-8 14s9-3 13-10z" fill="#fbbf24" />
      <path d="M58 10C40 12 28 26 24 46l10 10c20-4 34-16 36-34z" fill="#f1f5f9" />
      <path d="M58 10c-4 .5-8 1.6-11.5 3.4L66.6 33.5C68.4 30 69.5 26 70 22z" fill="#ef4444" />
      <circle cx="48" cy="32" r="7" fill="#38bdf8" stroke="#64748b" strokeWidth="3" />
      <path d="M24 46l-10-2 10-12h10zM34 56l2 10 12-10V46z" fill="#ef4444" />
    </svg>
  );
}

export function Dice({ size = 80 }) {
  const big = [[19, 37], [39, 37], [29, 47], [19, 57], [39, 57]];
  const small = [[48, 18], [55, 25], [62, 32]];
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <g transform="rotate(-14 30 46)">
        <rect x="10" y="28" width="38" height="38" rx="9" fill="#f8fafc" />
        {big.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#7c3aed" />)}
      </g>
      <g transform="rotate(16 56 30)">
        <rect x="40" y="10" width="30" height="30" rx="7" fill="#e0e7ff" />
        {small.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#2563eb" />)}
      </g>
    </svg>
  );
}

const WHEEL_COLORS = ['#f43f5e', '#f9c230', '#22c55e', '#38bdf8', '#a855f7', '#fb923c', '#14b8a6', '#ec4899'];

export function Wheel({ size = 80 }) {
  const pt = (a) => `${40 + 28 * Math.cos(a)},${42 + 28 * Math.sin(a)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="42" r="32" fill="#f9c230" />
      {WHEEL_COLORS.map((c, i) => {
        const a1 = (i / 8) * Math.PI * 2;
        const a2 = ((i + 1) / 8) * Math.PI * 2;
        return <path key={c} d={`M40,42 L${pt(a1)} A28,28 0 0 1 ${pt(a2)} Z`} fill={c} />;
      })}
      <circle cx="40" cy="42" r="7" fill="#fff" stroke="#f9c230" strokeWidth="3" />
      <path d="M40 4l6 10H34z" fill="#fff" stroke="#b45309" strokeWidth="1.5" />
    </svg>
  );
}

export function PlayingCards({ size = 80, double = false }) {
  const x = double ? 32 : 22;
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      {double && (
        <g transform="rotate(-14 32 44)">
          <rect x="14" y="14" width="34" height="48" rx="5" fill="#f8fafc" />
          <text x="20" y="30" fontSize="12" fontWeight="800" fill="#111" fontFamily="sans-serif">K</text>
          <path d="M31 40l5 6-5 6-5-6z" fill="#111" />
        </g>
      )}
      <g transform={`rotate(${double ? 12 : 0} 48 44)`}>
        <rect x={x} y="14" width="34" height="48" rx="5" fill="#fff" />
        <text x={x + 6} y="30" fontSize="12" fontWeight="800" fill="#e11d48" fontFamily="sans-serif">A</text>
        <path d={`M${x + 17} 52c-6-5-9-8-9-11.5a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3.5-3 6.5-9 11.5z`} fill="#e11d48" />
      </g>
    </svg>
  );
}

const BALLS = [
  { x: 26, y: 50, r: 16, c: '#22c55e', n: 7 },
  { x: 54, y: 52, r: 15, c: '#ef4444', n: 8 },
  { x: 42, y: 26, r: 14, c: '#a855f7', n: 0 },
];

export function Balls({ size = 80 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      {BALLS.map((b) => (
        <g key={b.n}>
          <circle cx={b.x} cy={b.y} r={b.r} fill={b.c} />
          <circle cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.35} r={b.r * 0.3} fill="#fff" opacity=".35" />
          <circle cx={b.x} cy={b.y} r={b.r * 0.55} fill="#fff" />
          <text x={b.x} y={b.y + b.r * 0.24} textAnchor="middle" fontSize={b.r * 0.7} fontWeight="900" fill="#111" fontFamily="sans-serif">
            {b.n}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Coin({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="#d99a0b" />
      <circle cx="14" cy="13" r="12" fill="#fcd34d" />
      <circle cx="14" cy="13" r="8.5" fill="none" stroke="#d99a0b" strokeWidth="1.6" />
      <path d="M14 8.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#d99a0b" />
    </svg>
  );
}

export function Crystal({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <path d="M8 3h10l5 7-10 14L3 10z" fill="#7c3aed" />
      <path d="M3 10h20L13 24z" fill="#5b21b6" />
      <path d="M8 3l2 7h6l2-7" fill="#c4b5fd" opacity=".8" />
    </svg>
  );
}

export function Chest() {
  return (
    <svg viewBox="0 0 220 200" width="100%" aria-hidden="true">
      <defs>
        <linearGradient id="chestBody" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3b1782" />
          <stop offset="1" stopColor="#170a3a" />
        </linearGradient>
        <linearGradient id="chestLid" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5b2bc4" />
          <stop offset="1" stopColor="#2a1166" />
        </linearGradient>
      </defs>
      <rect x="20" y="78" width="180" height="110" rx="16" fill="url(#chestBody)" stroke="#a855f7" strokeWidth="4" />
      <path d="M20 84c0-38 30-66 90-66s90 28 90 66z" fill="url(#chestLid)" stroke="#a855f7" strokeWidth="4" />
      <rect x="34" y="22" width="14" height="166" rx="4" fill="#475569" opacity=".85" />
      <rect x="172" y="22" width="14" height="166" rx="4" fill="#475569" opacity=".85" />
      <rect x="14" y="74" width="192" height="18" rx="6" fill="#64748b" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="66" y="102" width="88" height="72" rx="12" fill="#0b0620" stroke="#22d3ee" strokeWidth="3" />
      <text x="110" y="162" textAnchor="middle" fontSize="64" fontWeight="900" fill="#fbbf24" stroke="#b45309" strokeWidth="2" fontFamily="sans-serif">
        ?
      </text>
      <path d="M96 44l6-8 8 6 8-6 6 8-4 10H100z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.5" />
    </svg>
  );
}
