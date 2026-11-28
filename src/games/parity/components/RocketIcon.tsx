import { memo } from 'react';

interface RocketIconProps {
  color?: 'green' | 'violet' | 'red';
  className?: string;
}

export const RocketIcon = memo(function RocketIcon({
  color = 'green',
  className = 'size-12',
}: RocketIconProps) {
  const isGreen = color === 'green';
  const isViolet = color === 'violet';

  // Body gradient colors
  const bodyGradient = isGreen
    ? { top: '#4ade80', mid: '#22c55e', bot: '#15803d' }
    : isViolet
    ? { top: '#c084fc', mid: '#a855f7', bot: '#7e22ce' }
    : { top: '#f87171', mid: '#ef4444', bot: '#b91c1c' };

  const finGradient = isGreen
    ? { light: '#86efac', dark: '#166534' }
    : isViolet
    ? { light: '#d8b4fe', dark: '#6b21a8' }
    : { light: '#fca5a5', dark: '#991b1b' };

  const flameGradient = isGreen
    ? { core: '#fef08a', inner: '#4ade80', outer: '#15803d' }
    : isViolet
    ? { core: '#fef08a', inner: '#c084fc', outer: '#7e22ce' }
    : { core: '#fef08a', inner: '#fb923c', outer: '#dc2626' };

  const glowColor = isGreen
    ? 'rgba(34, 197, 94, 0.45)'
    : isViolet
    ? 'rgba(168, 85, 247, 0.45)'
    : 'rgba(239, 68, 68, 0.45)';

  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ filter: `drop-shadow(0 4px 12px ${glowColor})` }}
      aria-hidden="true"
    >
      <defs>
        {/* Main Body Gradient */}
        <linearGradient id={`rocket-body-${color}`} x1="14" y1="14" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="25%" stopColor={bodyGradient.top} />
          <stop offset="65%" stopColor={bodyGradient.mid} />
          <stop offset="100%" stopColor={bodyGradient.bot} />
        </linearGradient>

        {/* Fins Gradient */}
        <linearGradient id={`rocket-fins-${color}`} x1="20" y1="36" x2="48" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={finGradient.light} />
          <stop offset="100%" stopColor={finGradient.dark} />
        </linearGradient>

        {/* Flame Gradient */}
        <linearGradient id={`rocket-flame-${color}`} x1="18" y1="52" x2="6" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={flameGradient.core} />
          <stop offset="40%" stopColor={flameGradient.inner} />
          <stop offset="100%" stopColor={flameGradient.outer} stopOpacity="0.1" />
        </linearGradient>

        {/* Window Glass Gradient */}
        <linearGradient id={`rocket-window-${color}`} x1="38" y1="24" x2="46" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="60%" stopColor="#0891b2" />
          <stop offset="100%" stopColor="#164e63" />
        </linearGradient>
      </defs>

      {/* Thruster Flame Exhaust */}
      <g>
        {/* Outer Flame Trail */}
        <path
          d="M22 48 C 16 54, 8 60, 6 68 C 14 66, 20 58, 26 52 Z"
          fill={`url(#rocket-flame-${color})`}
        />
        {/* Inner Core Jet */}
        <path
          d="M21 49 C 17 53, 11 58, 10 64 C 15 62, 19 56, 24 51 Z"
          fill="#fef08a"
          opacity="0.9"
        />
      </g>

      {/* Rear Engine Nozzle */}
      <path
        d="M20 46 L 24 50 L 28 46 L 24 42 Z"
        fill="#334155"
        stroke="#1e293b"
        strokeWidth="1.5"
      />

      {/* Left Wing / Fin */}
      <path
        d="M25 43 L 13 47 C 11 41, 15 32, 21 31 L 27 37 Z"
        fill={`url(#rocket-fins-${color})`}
        stroke="#ffffff"
        strokeWidth="1"
        strokeOpacity="0.4"
      />

      {/* Right Wing / Fin */}
      <path
        d="M43 25 L 47 13 C 41 11, 32 15, 31 21 L 37 27 Z"
        fill={`url(#rocket-fins-${color})`}
        stroke="#ffffff"
        strokeWidth="1"
        strokeOpacity="0.4"
      />

      {/* Rocket Main Fuselage */}
      <path
        d="M58 14 C 42 16, 24 30, 22 46 C 24 48, 26 48, 28 46 C 44 44, 58 26, 60 12 C 59 13, 58 14, 58 14 Z"
        fill={`url(#rocket-body-${color})`}
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />

      {/* Central Dorsal Fin */}
      <path
        d="M28 44 C 32 38, 38 32, 44 28 C 42 34, 34 42, 28 44 Z"
        fill={finGradient.dark}
        opacity="0.6"
      />

      {/* Cockpit Porthole Rim */}
      <circle
        cx="43"
        cy="29"
        r="6.5"
        fill="#e2e8f0"
        stroke="#cbd5e1"
        strokeWidth="1"
      />

      {/* Cockpit Porthole Glass */}
      <circle
        cx="43"
        cy="29"
        r="5"
        fill={`url(#rocket-window-${color})`}
      />

      {/* Glass Highlight */}
      <circle
        cx="41.5"
        cy="27.5"
        r="1.5"
        fill="#ffffff"
        opacity="0.85"
      />
    </svg>
  );
});

