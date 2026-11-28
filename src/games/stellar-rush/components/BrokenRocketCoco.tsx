import { memo } from 'react';

interface BrokenRocketCocoProps {
  size?: number;
  className?: string;
}

export const BrokenRocketCoco = memo(function BrokenRocketCoco({
  size = 84,
  className = '',
}: BrokenRocketCocoProps) {
  return (
    <div
      className={`relative select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_20px_rgba(239,68,68,0.5)]"
      >
        <defs>
          {/* Cracked Visor Gradient */}
          <radialGradient id="brokenVisorGrad" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.5" />
          </radialGradient>

          {/* Broken Rocket Hull Gradient */}
          <linearGradient id="brokenHullGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          {/* Red Accent Gradient */}
          <linearGradient id="brokenRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="60%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>

          {/* Glass Shard Gradient */}
          <linearGradient id="glassShardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* 1. Rising Cartoon Smoke Puffs from Wreckage */}
        <g className="g-stellar-smoke-1" opacity="0.75">
          <circle cx="36" cy="40" r="10" fill="#475569" />
          <circle cx="44" cy="34" r="8" fill="#64748b" />
          <circle cx="32" cy="32" r="7" fill="#94a3b8" />
        </g>
        <g className="g-stellar-smoke-2" opacity="0.65">
          <circle cx="72" cy="38" r="9" fill="#475569" />
          <circle cx="80" cy="32" r="7" fill="#64748b" />
          <circle cx="70" cy="28" r="6" fill="#94a3b8" />
        </g>

        {/* 2. Broken Rocket Fuselage - Back Half (Tilted down-left) */}
        <g transform="translate(18, 62) rotate(-22)">
          {/* Jagged split edge */}
          <path
            d="M 10 15 L 26 8 L 22 18 L 28 24 L 8 28 Z"
            fill="url(#brokenHullGrad)"
            stroke="#475569"
            strokeWidth="1.2"
          />
          {/* Broken lower fin */}
          <path
            d="M 6 22 L -4 34 L 14 30 Z"
            fill="url(#brokenRedGrad)"
            stroke="#991b1b"
            strokeWidth="1"
          />
          {/* Sputtering engine nozzle with spark */}
          <rect x="-2" y="18" width="6" height="8" rx="2" fill="#1e293b" />
          <circle cx="-5" cy="22" r="2.5" fill="#facc15" className="animate-ping" />
        </g>

        {/* 3. Broken Rocket Nose Cone - Front Half (Blown off & spinning) */}
        <g transform="translate(78, 54) rotate(32)" className="g-stellar-debris-float">
          <path
            d="M 0 4 L 18 10 C 24 16 22 24 14 26 L 2 20 L 6 12 Z"
            fill="url(#brokenRedGrad)"
            stroke="#7f1d1d"
            strokeWidth="1.2"
          />
          <path
            d="M 12 18 L 18 10 C 22 14 20 22 14 26 Z"
            fill="#b91c1c"
          />
        </g>

        {/* 4. Flying Detached Fin Debris */}
        <g transform="translate(90, 26) rotate(65)" className="g-stellar-debris-drift">
          <polygon
            points="0,0 14,8 4,16"
            fill="url(#brokenRedGrad)"
            stroke="#991b1b"
            strokeWidth="0.8"
          />
        </g>

        {/* 5. Astronaut Coco - Dizzy & Shocked in Wreckage */}
        <g transform="translate(50, 48)">
          {/* Dorsal bumps */}
          <circle cx="-5" cy="0" r="2.5" fill="#c2410c" />
          <circle cx="-3" cy="-5" r="2.2" fill="#c2410c" />

          {/* Coco Coral Orange Head */}
          <circle cx="6" cy="4" r="17" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
          <ellipse cx="14" cy="7" rx="8" ry="6" fill="#f97316" />

          {/* Wide Shocked Open Mouth 'O' */}
          <ellipse cx="12" cy="11" rx="4" ry="5.5" fill="#1e293b" />
          <path d="M 10 8 L 12 10 L 14 8 Z" fill="#ffffff" /> {/* Tiny sharp tooth */}

          {/* Left Eye - Dizzy Spiral / Cross */}
          <circle cx="3" cy="-1" r="5.5" fill="#fef9c3" stroke="#9a3412" strokeWidth="0.8" />
          <path
            d="M 0 -4 L 6 2 M 0 2 L 6 -4"
            stroke="#0f172a"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Right Eye - Dizzy Spiral / Cross */}
          <circle cx="13" cy="0" r="5" fill="#fef9c3" stroke="#9a3412" strokeWidth="0.8" />
          <path
            d="M 10 -3 L 16 3 M 10 3 L 16 -3"
            stroke="#0f172a"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Comic Sweat Drop Flying Off Coco's Brow */}
          <path
            d="M 22 -6 C 24 -10 26 -10 26 -6 C 26 -3 22 -3 22 -6 Z"
            fill="#38bdf8"
            className="animate-bounce"
          />

          {/* Spacesuit Collar (Scorched) */}
          <path
            d="M -7 14 Q 6 22 20 14 Q 6 18 -7 14 Z"
            fill="#94a3b8"
            stroke="#475569"
            strokeWidth="1"
          />

          {/* 6. SHATTERED BUBBLE HELMET with Realistic Cracks */}
          {/* Cracked Helmet Silhouette with broken chunk missing on top-right */}
          <path
            d="M -14 3 C -15 -10 -2 -19 12 -18 C 18 -18 23 -14 25 -10 L 18 -4 L 24 5 C 25 15 15 22 3 22 C -10 22 -14 15 -14 3 Z"
            fill="url(#brokenVisorGrad)"
            stroke="#ffffff"
            strokeWidth="2"
            strokeDasharray="14 3 22 2"
          />

          {/* Spiderweb Glass Fracture Lines (Impact Center at cx=18, cy=-4) */}
          <g stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.95">
            {/* Main radiating fractures */}
            <path d="M 18 -4 L 2 -12 L -8 -8" />
            <path d="M 18 -4 L 8 2 L -2 12" />
            <path d="M 18 -4 L 24 -14" />
            <path d="M 18 -4 L 26 6" />
            <path d="M 18 -4 L 6 -2 L -10 4" />
            <path d="M 18 -4 L 14 -16" />

            {/* Concentric connecting web lines */}
            <path d="M 10 -10 Q 14 -6 14 0" fill="none" strokeWidth="1" />
            <path d="M 4 -7 Q 8 -2 8 6" fill="none" strokeWidth="1" />
            <path d="M -3 -3 Q 2 4 4 10" fill="none" strokeWidth="0.8" />
          </g>

          {/* Sharp Glass Shards Bursting Away into Space */}
          {/* Shard 1 (Top Right) */}
          <polygon
            points="28,-14 36,-18 32,-10"
            fill="url(#glassShardGrad)"
            stroke="#ffffff"
            strokeWidth="0.8"
            className="g-stellar-shard-1"
          />
          {/* Shard 2 (Upper) */}
          <polygon
            points="14,-24 22,-28 18,-20"
            fill="url(#glassShardGrad)"
            stroke="#ffffff"
            strokeWidth="0.8"
            className="g-stellar-shard-2"
          />
          {/* Shard 3 (Right) */}
          <polygon
            points="32,2 40,-2 34,8"
            fill="url(#glassShardGrad)"
            stroke="#ffffff"
            strokeWidth="0.8"
            className="g-stellar-shard-3"
          />
          {/* Shard 4 (Bottom Right) */}
          <polygon
            points="22,24 28,28 20,30"
            fill="url(#glassShardGrad)"
            stroke="#ffffff"
            strokeWidth="0.8"
            className="g-stellar-shard-4"
          />
          {/* Shard 5 (Top Left) */}
          <polygon
            points="-8,-20 -2,-26 -4,-18"
            fill="url(#glassShardGrad)"
            stroke="#ffffff"
            strokeWidth="0.8"
            className="g-stellar-shard-5"
          />
        </g>
      </svg>
    </div>
  );
});

