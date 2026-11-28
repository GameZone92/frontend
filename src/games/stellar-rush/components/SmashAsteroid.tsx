import { memo } from 'react';

interface SmashAsteroidProps {
  className?: string;
  size?: number;
}

export const SmashAsteroid = memo(function SmashAsteroid({
  className = '',
  size = 72,
}: SmashAsteroidProps) {
  return (
    <div
      className={`absolute pointer-events-none z-40 g-stellar-smash-asteroid ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        <defs>
          {/* Scorched Meteor Rock Shading */}
          <radialGradient id="smashAsteroidGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fed7aa" />
            <stop offset="30%" stopColor="#f97316" />
            <stop offset="65%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#292524" />
          </radialGradient>

          {/* Fiery Friction Glow */}
          <linearGradient id="smashTrailGrad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
            <stop offset="60%" stopColor="#f97316" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* 1. Fiery Motion Trail Lines Streaming Back towards Top-Right */}
        <g stroke="url(#smashTrailGrad)" strokeLinecap="round">
          <line x1="50" y1="50" x2="110" y2="-40" strokeWidth="6" opacity="0.8" />
          <line x1="65" y1="40" x2="135" y2="-30" strokeWidth="4" opacity="0.65" />
          <line x1="40" y1="65" x2="90" y2="-20" strokeWidth="3" opacity="0.5" />
          <line x1="75" y1="55" x2="120" y2="-10" strokeWidth="2.5" opacity="0.6" />
        </g>

        {/* 2. Fiery Corona Shockwave Front */}
        <circle
          cx="48"
          cy="52"
          r="38"
          fill="none"
          stroke="#f97316"
          strokeWidth="3"
          strokeOpacity="0.6"
          className="animate-pulse"
        />

        {/* 3. Heavy Craggy Asteroid Body */}
        <polygon
          points="46,14 74,22 92,48 82,78 56,92 24,84 14,56 26,24"
          fill="url(#smashAsteroidGrad)"
          stroke="#ea580c"
          strokeWidth="2"
        />

        {/* Deep Impact Craters */}
        <circle cx="42" cy="40" r="9" fill="#1c1917" opacity="0.6" />
        <circle cx="68" cy="54" r="7" fill="#1c1917" opacity="0.55" />
        <circle cx="48" cy="72" r="6" fill="#1c1917" opacity="0.5" />
        <circle cx="32" cy="56" r="4" fill="#1c1917" opacity="0.4" />

        {/* Burning Embers / Highlights */}
        <circle cx="44" cy="38" r="7" fill="#f97316" opacity="0.2" />
        <circle cx="70" cy="52" r="5" fill="#f97316" opacity="0.2" />
      </svg>
    </div>
  );
});

