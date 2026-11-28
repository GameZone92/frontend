import { memo } from 'react';
import type { PlanetData } from '../types';

interface PlanetNodeProps {
  planet: PlanetData;
  isCurrent: boolean;
  isTarget: boolean;
  isPassed: boolean;
  isCrashed: boolean;
  size?: number;
}

export const PlanetNode = memo(function PlanetNode({
  planet,
  isCurrent,
  isTarget,
  isPassed,
  isCrashed,
  size = 92,
}: PlanetNodeProps) {
  const { step, multiplier, theme } = planet;

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* 1. Green Flag Planted Above Center of Passed / Secured Planet */}
      {isPassed && !isCurrent && (
        <div className="absolute -top-7 left-1/2 -translate-x-[35%] z-20 pointer-events-none drop-shadow-[0_2px_8px_rgba(16,185,129,0.55)]">
          <svg viewBox="0 0 54 44" className="w-10 h-8 overflow-visible g-stellar-flag">
            {/* White Flagpole */}
            <line
              x1="10"
              y1="4"
              x2="10"
              y2="38"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Pole Finial Ball Cap */}
            <circle cx="10" cy="4" r="2.8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.8" />

            {/* Waving Bright Green Flag */}
            <path
              d="M 11 6 Q 22 2 32 8 Q 40 12 46 7 L 45 22 Q 38 26 30 21 Q 20 16 11 20 Z"
              fill="#10b981"
              stroke="#059669"
              strokeWidth="1.2"
            />
            {/* Flag Ripple Highlight */}
            <path
              d="M 11 8 Q 22 4 32 10 L 32 13 Q 22 7 11 11 Z"
              fill="#34d399"
              opacity="0.6"
            />
          </svg>
        </div>
      )}

      {/* 2. Green Crystal Indicator Triangle (Above the Active/Target Planet) */}
      {isTarget && !isCrashed && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20 g-stellar-indicator pointer-events-none">
          <svg viewBox="0 0 24 22" className="size-5 drop-shadow-[0_0_10px_rgba(16,185,129,0.9)]">
            <polygon
              points="12,20 2,4 22,4"
              fill="#10b981"
              stroke="#34d399"
              strokeWidth="1.5"
            />
            <polygon
              points="12,20 7,4 17,4"
              fill="#6ee7b7"
              opacity="0.5"
            />
          </svg>
        </div>
      )}

      {/* 3. Crash Indicator Marker */}
      {isCrashed && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-20 text-rose-500 font-bold text-xs uppercase animate-bounce pointer-events-none drop-shadow-[0_0_8px_rgba(244,63,94,0.9)]">
          💥 BUST
        </div>
      )}

      {/* 3. Planet SVG Sphere */}
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full overflow-visible transition-all duration-500 ${
          isCurrent
            ? 'scale-110 drop-shadow-[0_0_20px_rgba(6,182,212,0.6)]'
            : isPassed
              ? 'opacity-85'
              : 'opacity-70 hover:opacity-90'
        } ${isCrashed ? 'drop-shadow-[0_0_25px_rgba(239,68,68,0.9)]' : ''}`}
      >
        <defs>
          {/* Planet Theme 1: Red Craters (Planet 1) */}
          <radialGradient id={`redPlanetGrad-${step}`} cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="45%" stopColor="#ef4444" />
            <stop offset="85%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>

          {/* Planet Theme 2: Gold Rings (Saturn style) */}
          <radialGradient id={`goldPlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="45%" stopColor="#eab308" />
            <stop offset="85%" stopColor="#a16207" />
            <stop offset="100%" stopColor="#422006" />
          </radialGradient>

          {/* Planet Theme 3: Cyan Gas Giant */}
          <radialGradient id={`cyanPlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="45%" stopColor="#06b6d4" />
            <stop offset="85%" stopColor="#0e7490" />
            <stop offset="100%" stopColor="#164e63" />
          </radialGradient>

          {/* Planet Theme 4: Emerald Biosphere */}
          <radialGradient id={`emeraldPlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="45%" stopColor="#10b981" />
            <stop offset="85%" stopColor="#047857" />
            <stop offset="100%" stopColor="#064e3b" />
          </radialGradient>

          {/* Planet Theme 5: Orange Jupiter */}
          <radialGradient id={`orangePlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="45%" stopColor="#f97316" />
            <stop offset="85%" stopColor="#c2410c" />
            <stop offset="100%" stopColor="#431407" />
          </radialGradient>

          {/* Planet Theme 6: Purple Alien */}
          <radialGradient id={`purplePlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#d8b4fe" />
            <stop offset="45%" stopColor="#a855f7" />
            <stop offset="85%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#3b0764" />
          </radialGradient>

          {/* Planet Theme 7: Golden Sol */}
          <radialGradient id={`solPlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="80%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>

          {/* Planet Theme 8: Earth Home */}
          <radialGradient id={`earthPlanetGrad-${step}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="85%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </radialGradient>

          {/* Atmospheric Halo */}
          <radialGradient id={`haloGrad-${step}`} cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="95%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.45" />
          </radialGradient>
        </defs>

        {/* Outer Ring for Saturn Theme (Rendered Behind Planet) */}
        {theme === 'gold_rings' && (
          <ellipse
            cx="50"
            cy="50"
            rx="52"
            ry="18"
            fill="none"
            stroke="#fde047"
            strokeWidth="5"
            strokeOpacity="0.45"
            transform="rotate(-22 50 50)"
          />
        )}

        {/* Planet Main Sphere Body */}
        <circle
          cx="50"
          cy="50"
          r="42"
          fill={
            theme === 'red_craters'
              ? `url(#redPlanetGrad-${step})`
              : theme === 'gold_rings'
                ? `url(#goldPlanetGrad-${step})`
                : theme === 'cyan_gas'
                  ? `url(#cyanPlanetGrad-${step})`
                  : theme === 'emerald_biosphere'
                    ? `url(#emeraldPlanetGrad-${step})`
                    : theme === 'orange_jupiter'
                      ? `url(#orangePlanetGrad-${step})`
                      : theme === 'purple_alien'
                        ? `url(#purplePlanetGrad-${step})`
                        : theme === 'golden_sol'
                          ? `url(#solPlanetGrad-${step})`
                          : `url(#earthPlanetGrad-${step})`
          }
          stroke={
            isCurrent
              ? '#22d3ee'
              : isPassed
                ? '#10b981'
                : 'rgba(255, 255, 255, 0.2)'
          }
          strokeWidth={isCurrent ? '2.5' : '1.2'}
        />

        {/* Surface Texture Details based on theme */}
        {theme === 'red_craters' && (
          <g fill="#7f1d1d" opacity="0.4">
            <circle cx="38" cy="38" r="8" />
            <circle cx="62" cy="62" r="6" />
            <circle cx="34" cy="66" r="5" />
            <circle cx="66" cy="36" r="4.5" />
          </g>
        )}

        {theme === 'cyan_gas' && (
          <g stroke="#38bdf8" strokeWidth="2.5" opacity="0.35" fill="none">
            <path d="M 12 45 Q 50 35 88 45" />
            <path d="M 16 58 Q 50 50 84 62" />
          </g>
        )}

        {theme === 'emerald_biosphere' && (
          <g fill="#047857" opacity="0.4">
            <ellipse cx="44" cy="40" rx="10" ry="7" />
            <ellipse cx="60" cy="58" rx="8" ry="12" />
          </g>
        )}

        {theme === 'earth_home' && (
          <g fill="#22c55e" opacity="0.45">
            <path d="M 32 36 Q 44 32 46 44 Q 40 48 32 36 Z" />
            <path d="M 52 52 Q 68 50 64 64 Q 54 66 52 52 Z" />
          </g>
        )}

        {/* Ring Front Arc (Gold Rings) */}
        {theme === 'gold_rings' && (
          <path
            d="M 12 56 A 52 18 0 0 0 88 44"
            fill="none"
            stroke="#fef08a"
            strokeWidth="4"
            strokeOpacity="0.65"
            transform="rotate(-22 50 50)"
          />
        )}

        {/* Specular 3D Glass / Light Curve */}
        <path
          d="M 22 28 A 42 42 0 0 1 78 28"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeOpacity="0.3"
          strokeLinecap="round"
        />

        {/* Target Orbit Pulse Ring */}
        {isTarget && (
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#10b981"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            className="animate-spin"
            style={{ animationDuration: '8s' }}
          />
        )}
      </svg>

      {/* 4. Multiplier Label inside / on the planet (matching 1.27x, 1.46x, 1.69x) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span
          className={`font-mono font-bold tracking-tight text-base sm:text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
            isCrashed
              ? 'text-rose-400 line-through'
              : isPassed || isCurrent
                ? 'text-white'
                : 'text-white/80'
          }`}
        >
          {multiplier.toFixed(2)}x
        </span>
      </div>
    </div>
  );
});

