import { memo } from 'react';

interface PumpThumbnailProps {
  className?: string;
}

export const PumpThumbnail = memo(function PumpThumbnail({
  className = '',
}: PumpThumbnailProps) {
  return (
    <div
      className={`relative flex size-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#180a1c] via-[#0f172a] to-[#050510] ${className}`}
    >
      {/* Background glow effects */}
      <div className="absolute -top-10 -left-10 size-40 rounded-full bg-rose-500/25 blur-2xl" />
      <div className="absolute -bottom-8 -right-8 size-44 rounded-full bg-pink-600/20 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-32 rounded-full bg-cyan-400/10 blur-xl" />

      {/* SVG Balloon and Pump Art */}
      <svg
        viewBox="0 0 200 200"
        className="size-[88%] drop-shadow-[0_16px_32px_rgba(244,63,94,0.35)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Balloon 3D Radial Gradient */}
          <radialGradient id="thumb-balloon" cx="36%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ff5e88" />
            <stop offset="28%" stopColor="var(--g-danger)" />
            <stop offset="72%" stopColor="#be123c" />
            <stop offset="100%" stopColor="#700926" />
          </radialGradient>

          {/* Specular Highlight */}
          <linearGradient id="thumb-spec" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Nozzle Gradient */}
          <linearGradient id="thumb-nozzle" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          {/* Brass Collar */}
          <linearGradient id="thumb-brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#b45309" />
            <stop offset="50%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>

          {/* Glow Filter */}
          <filter id="thumb-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Ring / Aura */}
        <circle cx="100" cy="90" r="65" stroke="var(--g-danger)" strokeWidth="1" strokeDasharray="4 6" opacity="0.3" />

        {/* Air Burst Lines */}
        <path d="M 68 142 L 56 154" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <path d="M 132 142 L 144 154" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <path d="M 48 95 L 36 95" stroke="var(--g-danger)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M 152 95 L 164 95" stroke="var(--g-danger)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />

        {/* Balloon Body (Egg Shape) */}
        <path
          d="M 100 148 C 65 148, 40 120, 40 82 C 40 44, 66 18, 100 18 C 134 18, 160 44, 160 82 C 160 120, 135 148, 100 148 Z"
          fill="url(#thumb-balloon)"
          filter="url(#thumb-glow)"
        />

        {/* Inner Specular Highlight */}
        <ellipse
          cx="78"
          cy="52"
          rx="22"
          ry="12"
          transform="rotate(-28 78 52)"
          fill="url(#thumb-spec)"
        />
        <circle cx="68" cy="44" r="3" fill="#ffffff" opacity="0.9" />

        {/* Balloon Knot Tie */}
        <path d="M 94 148 H 106 L 109 158 H 91 Z" fill="#9f1239" />
        <ellipse cx="100" cy="158" rx="8" ry="2" fill="#4c0519" />

        {/* Pump Brass Collar */}
        <rect x="92" y="158" width="16" height="4" rx="1.5" fill="url(#thumb-brass)" />

        {/* Chrome Piston Neck */}
        <rect x="96" y="162" width="8" height="12" fill="url(#thumb-nozzle)" />

        {/* Pump Metal Base */}
        <path d="M 80 174 H 120 L 126 190 H 74 Z" fill="#334155" />
        <rect x="70" y="188" width="60" height="5" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
        <circle cx="100" cy="182" r="3" fill="#38bdf8" />

        {/* Floating Multiplier Tag */}
        <g transform="translate(112, 42)">
          <rect width="64" height="24" rx="6" fill="#0f172a" fillOpacity="0.85" stroke="var(--g-danger)" strokeWidth="1.5" />
          <text x="32" y="16" fill="#ffffff" fontSize="12" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
            10.00x
          </text>
        </g>
      </svg>
    </div>
  );
});
