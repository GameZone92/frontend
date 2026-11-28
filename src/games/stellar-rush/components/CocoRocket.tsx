import { memo } from 'react';

interface CocoRocketProps {
  isTravelling?: boolean;
  className?: string;
  size?: number;
}

export const CocoRocket = memo(function CocoRocket({
  isTravelling = false,
  className = '',
  size = 76,
}: CocoRocketProps) {
  return (
    <div
      className={`relative select-none pointer-events-none transition-transform duration-300 ${
        !isTravelling ? 'g-stellar-bob' : 'scale-105'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_16px_rgba(6,182,212,0.4)]"
      >
        <defs>
          {/* Energy Shield Glow */}
          <radialGradient id="shieldGrad" cx="50%" cy="50%" r="50%">
            <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.12" />
            <stop offset="90%" stopColor="#14b8a6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.65" />
          </radialGradient>

          {/* Fuselage Shading */}
          <linearGradient id="rocketBodyGrad" x1="0%" y1="0%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>

          {/* Red Accents (Nose & Fins) */}
          <linearGradient id="redAccentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="60%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>

          {/* Helmet Visor Reflection */}
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#0284c7" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#0369a1" stopOpacity="0.35" />
          </linearGradient>

          {/* Thruster Flame Gradient */}
          <linearGradient id="flameGrad" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="35%" stopColor="#facc15" />
            <stop offset="70%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>

        {/* 1. Transparent Cyan Bubble Shield */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="url(#shieldGrad)"
          stroke="#22d3ee"
          strokeWidth="1.5"
          strokeDasharray="4 2"
          className="opacity-90"
        />

        {/* 2. Thruster Flame (Facing left/back as rocket points right) */}
        <g
          className="g-stellar-flame"
          transform={isTravelling ? 'scale(1.4) translate(-8, -12)' : 'translate(0, 0)'}
        >
          {/* Outer Orange Flame */}
          <path
            d="M 28 64 Q 12 70 8 73 Q 18 64 26 58 Z"
            fill="url(#flameGrad)"
            opacity={isTravelling ? '1' : '0.85'}
          />
          {/* Inner Yellow Core */}
          <path
            d="M 27 63 Q 16 68 12 70 Q 20 64 26 60 Z"
            fill="#fef08a"
          />
        </g>

        {/* 3. Rocket Pod Fuselage */}
        {/* Rear Wing / Fin */}
        <path
          d="M 28 54 L 18 66 L 34 68 Z"
          fill="url(#redAccentGrad)"
          stroke="#991b1b"
          strokeWidth="0.8"
        />

        {/* Main Body (Egg-shaped cockpit hull) */}
        <path
          d="M 32 62 C 30 75 52 82 72 74 C 82 70 85 60 80 54 C 68 44 40 46 32 62 Z"
          fill="url(#rocketBodyGrad)"
          stroke="#94a3b8"
          strokeWidth="1.2"
        />

        {/* Red Nose Cone Tip */}
        <path
          d="M 72 74 C 79 71 85 64 80 54 C 76 56 73 60 70 66 Z"
          fill="url(#redAccentGrad)"
        />

        {/* Lower Stabilizer Fin */}
        <path
          d="M 44 76 L 38 86 L 56 80 Z"
          fill="url(#redAccentGrad)"
          stroke="#991b1b"
          strokeWidth="0.8"
        />

        {/* 4. Astronaut Coco (Authentic coral-orange dinosaur mascot matching screenshot) */}
        {/* Dorsal crest bumps on back of head */}
        <circle cx="43" cy="40" r="2.8" fill="#c2410c" />
        <circle cx="45" cy="35" r="2.6" fill="#c2410c" />

        {/* Coral Orange Dinosaur Head inside cockpit */}
        <circle cx="54" cy="46" r="18" fill="#ea580c" stroke="#c2410c" strokeWidth="0.8" />
        {/* Lighter orange muzzle / snout */}
        <ellipse cx="63" cy="49" rx="8.5" ry="6.5" fill="#f97316" />

        {/* Cute Smiling Mouth with White Teeth */}
        <path
          d="M 58 51 Q 65 57 71 50"
          fill="#7c2d12"
          stroke="#9a3412"
          strokeWidth="1.2"
        />
        {/* Tiny white teeth */}
        <polygon points="62,51 63.5,53.5 65,51" fill="#ffffff" />
        <polygon points="66,51 67.5,53.5 69,50.5" fill="#ffffff" />

        {/* Big Expressive Cartoon Eyes */}
        {/* Left Eye */}
        <circle cx="52" cy="39" r="6.2" fill="#fef9c3" stroke="#9a3412" strokeWidth="0.8" />
        <circle cx="53.5" cy="39" r="3.4" fill="#0f172a" />
        <circle cx="55" cy="37.5" r="1.3" fill="#ffffff" />

        {/* Right Eye */}
        <circle cx="63" cy="40" r="5.6" fill="#fef9c3" stroke="#9a3412" strokeWidth="0.8" />
        <circle cx="64.5" cy="40" r="3" fill="#0f172a" />
        <circle cx="65.8" cy="38.5" r="1.1" fill="#ffffff" />

        {/* Rosy Cheek Blush */}
        <ellipse cx="58" cy="50" rx="3.2" ry="2" fill="#f43f5e" opacity="0.6" />

        {/* White Spacesuit Collar */}
        <path
          d="M 40 56 Q 52 64 68 56 Q 54 60 40 56 Z"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />

        {/* 5. Clear Bubble Helmet Dome */}
        <circle
          cx="55"
          cy="45"
          r="21"
          fill="url(#visorGrad)"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />

        {/* Visor Specular Reflection Curve */}
        <path
          d="M 42 34 Q 52 28 66 32"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
        <circle cx="44" cy="38" r="1.5" fill="#ffffff" opacity="0.8" />
      </svg>
    </div>
  );
});

