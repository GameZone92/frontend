import { memo } from 'react';

interface SnakesThumbnailProps {
  className?: string;
}

export const SnakesThumbnail = memo(function SnakesThumbnail({
  className = '',
}: SnakesThumbnailProps) {
  return (
    <div
      className={`relative flex size-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c131a] via-[#101b24] to-[#081016] ${className}`}
    >
      {/* Background glow effects */}
      <div className="absolute -top-12 -left-12 size-36 rounded-full bg-emerald-500/20 blur-2xl" />
      <div className="absolute -bottom-10 -right-10 size-40 rounded-full bg-amber-500/15 blur-2xl" />

      {/* 3D Dice and Snake Graphic */}
      <svg
        viewBox="0 0 200 200"
        className="size-[85%] drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="snk-body" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="snk-belly" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="snk-die1" x1="40" y1="60" x2="100" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="snk-die2" x1="100" y1="80" x2="160" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Coiled snake body behind dice */}
        <path
          d="M 40 140 C 20 100, 50 40, 100 45 C 150 50, 175 100, 150 145 C 130 175, 70 175, 45 155"
          stroke="url(#snk-body)"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          filter="url(#glow)"
        />

        {/* Die 1 (Left tilt) */}
        <g transform="translate(48, 65) rotate(-12)">
          <rect
            width="54"
            height="54"
            rx="12"
            fill="url(#snk-die1)"
            stroke="#94a3b8"
            strokeWidth="1.5"
            className="drop-shadow-lg"
          />
          {/* Pips for 5 */}
          <circle cx="16" cy="16" r="4.5" fill="#0f172a" />
          <circle cx="38" cy="16" r="4.5" fill="#0f172a" />
          <circle cx="27" cy="27" r="4.5" fill="#ef4444" />
          <circle cx="16" cy="38" r="4.5" fill="#0f172a" />
          <circle cx="38" cy="38" r="4.5" fill="#0f172a" />
        </g>

        {/* Die 2 (Right tilt) */}
        <g transform="translate(100, 78) rotate(16)">
          <rect
            width="54"
            height="54"
            rx="12"
            fill="url(#snk-die2)"
            stroke="#94a3b8"
            strokeWidth="1.5"
            className="drop-shadow-lg"
          />
          {/* Pips for 4 */}
          <circle cx="16" cy="16" r="4.5" fill="#0f172a" />
          <circle cx="38" cy="16" r="4.5" fill="#0f172a" />
          <circle cx="16" cy="38" r="4.5" fill="#0f172a" />
          <circle cx="38" cy="38" r="4.5" fill="#0f172a" />
        </g>

        {/* Snake Head with glowing ruby eyes and tongue */}
        <g transform="translate(142, 60)">
          {/* Head base */}
          <ellipse cx="12" cy="12" rx="16" ry="14" fill="#059669" />
          <ellipse cx="10" cy="10" rx="14" ry="12" fill="#10b981" />
          {/* Eyes */}
          <circle cx="5" cy="5" r="3.2" fill="#ef4444" />
          <circle cx="15" cy="5" r="3.2" fill="#ef4444" />
          <circle cx="5.8" cy="4.2" r="1.2" fill="#fff" />
          <circle cx="15.8" cy="4.2" r="1.2" fill="#fff" />
          {/* Forked red tongue */}
          <path
            d="M 10 22 L 10 32 L 6 38 M 10 32 L 14 38"
            stroke="#ef4444"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Multiplier pill badge */}
        <g transform="translate(68, 145)">
          <rect width="64" height="24" rx="12" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" />
          <text
            x="32"
            y="16"
            fill="#34d399"
            fontSize="12"
            fontWeight="bold"
            textAnchor="middle"
            fontFamily="monospace"
          >
            18.5x
          </text>
        </g>
      </svg>
    </div>
  );
});
