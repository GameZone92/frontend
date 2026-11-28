import { useId } from 'react';
import { cn } from '../../core';

const W = 1000;
const H = 600;
const FLOOR_Y = 440;

export interface JadeMineProps {
  /** Veins to light (0: empty stone, or nothing revealed yet). */
  lit: number;
  /** A stone is being cut: the central lamp swings. */
  cutting?: boolean;
  className?: string;
}

/**
 * Atmospheric Crystal Mine Cavern backdrop matching the game artwork:
 * - Dark cavern rock arches and jagged stalactites
 * - Multiple hanging miners' lanterns with warm golden glowing light
 * - Curving minecart tracks receding into the distant tunnel
 * - Wooden minecart piled high with glowing purple crystals, pickaxe leaning on it
 * - Glowing purple crystal clusters along the cavern floor that light up on wins
 */
export function JadeMine({ lit, cutting, className }: JadeMineProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `${uid}-${name}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={cn('g-jade-mine', className)}
      aria-hidden
    >
      <defs>
        {/* Deep cave ambient background gradient */}
        <linearGradient id={id('caveBg')} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#0b0f14" />
          <stop offset="45%" stopColor="#141a22" />
          <stop offset="85%" stopColor="#19202a" />
          <stop offset="100%" stopColor="#10141b" />
        </linearGradient>

        {/* Lantern warm radial glow */}
        <radialGradient id={id('lanternGlow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.85" />
          <stop offset="35%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#d97706" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Purple crystal cluster atmospheric glow */}
        <radialGradient id={id('crystalGlow')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e879f9" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#a855f7" stopOpacity="0.4" />
          <stop offset="80%" stopColor="#6b21a8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Win find halo when crystal veins light up */}
        <radialGradient id={id('findHalo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" className="g-jade-find-stop" stopOpacity="0.9" />
          <stop offset="50%" className="g-jade-find-stop" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* Light cone from center lamp */}
        <linearGradient id={id('lightCone')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" className="g-jade-light-stop" stopOpacity="0.3" />
          <stop offset="100%" className="g-jade-light-stop" stopOpacity="0" />
        </linearGradient>

        {/* Minecart wood */}
        <linearGradient id={id('cartWood')} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6e5038" />
          <stop offset="50%" stopColor="#543b27" />
          <stop offset="100%" stopColor="#3b2718" />
        </linearGradient>
      </defs>

      {/* 1. Deep Cavern Ambient Wall */}
      <rect width={W} height={H} fill={`url(#${id('caveBg')})`} />

      {/* 2. Distant Tunnel Entrance & Curved Railroad Tracks */}
      <g opacity="0.85">
        {/* Dark tunnel archway */}
        <path
          d="M610 210 Q740 185 960 220 L1000 320 Q780 280 610 210 Z"
          fill="#0c1016"
        />
        {/* Rails */}
        <path
          d="M590 232 Q750 220 980 262"
          stroke="#334155"
          strokeWidth="3.5"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M585 242 Q755 230 990 274"
          stroke="#263140"
          strokeWidth="3.5"
          fill="none"
          opacity="0.8"
        />
        {/* Railroad ties / sleepers */}
        {Array.from({ length: 15 }).map((_, i) => {
          const x = 605 + i * 25;
          const y = 230 + i * 2.8;
          return (
            <line
              key={i}
              x1={x}
              y1={y - 7}
              x2={x + 7}
              y2={y + 13}
              stroke="#1e2632"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.7"
            />
          );
        })}
      </g>

      {/* 3. Cavern Ceiling Stalactites & Upper Rock Arches */}
      <path
        d="M0 0 L1000 0 L1000 95 L950 55 L900 105 L845 45 L795 82 L745 40 L690 95 L625 45 L570 125 L510 50 L450 102 L390 42 L320 128 L270 48 L210 92 L150 38 L90 98 L0 60 Z"
        fill="#131922"
      />
      <path
        d="M0 0 L1000 0 L1000 55 L930 30 L860 60 L780 25 L720 50 L630 25 L540 62 L470 25 L380 58 L300 20 L230 52 L140 20 L0 36 Z"
        fill="#0a0e14"
      />
      {/* Central rock column */}
      <path
        d="M485 70 Q502 185 478 260 L542 260 Q520 165 528 70 Z"
        fill="#161c25"
      />

      {/* 4. Hanging Lanterns & Lights */}
      {/* Light cone from swinging center-left lamp */}
      <polygon
        points={`484,148 516,148 590,${H} 410,${H}`}
        fill={`url(#${id('lightCone')})`}
        className="g-jade-cone"
      />

      {/* Lantern 1 (Mid-Left) */}
      <g>
        <line x1="455" y1="45" x2="455" y2="120" stroke="#475569" strokeWidth="1.5" />
        <circle cx="455" cy="138" r="62" fill={`url(#${id('lanternGlow')})`} opacity="0.65" />
        <rect x="445" y="120" width="20" height="26" rx="3" fill="#2d3748" />
        <rect x="449" y="124" width="12" height="17" rx="2" fill="#fbbf24" opacity="0.95" />
      </g>

      {/* Lantern 2 (Center - swings when cutting) */}
      <g
        className={cn('g-jade-lamp', cutting && 'is-swinging')}
        style={{ transformOrigin: '585px 40px' }}
      >
        <line x1="585" y1="35" x2="585" y2="80" stroke="#475569" strokeWidth="1.5" />
        <circle cx="585" cy="98" r="54" fill={`url(#${id('lanternGlow')})`} opacity="0.6" />
        <rect x="576" y="80" width="18" height="24" rx="3" fill="#2d3748" />
        <rect x="580" y="84" width="10" height="15" rx="2" fill="#fbbf24" opacity="0.95" />
      </g>

      {/* Lantern 3 (Right) */}
      <g>
        <line x1="702" y1="60" x2="702" y2="142" stroke="#475569" strokeWidth="1.5" />
        <circle cx="702" cy="158" r="58" fill={`url(#${id('lanternGlow')})`} opacity="0.65" />
        <rect x="693" y="142" width="18" height="24" rx="3" fill="#2d3748" />
        <rect x="697" y="146" width="10" height="15" rx="2" fill="#fbbf24" opacity="0.95" />
      </g>

      {/* Lantern 4 (Far-Right Tunnel Marker) */}
      <g>
        <line x1="858" y1="75" x2="858" y2="168" stroke="#475569" strokeWidth="1.5" />
        <circle cx="858" cy="186" r="60" fill={`url(#${id('lanternGlow')})`} opacity="0.7" />
        <rect x="848" y="168" width="20" height="26" rx="3" fill="#2d3748" />
        <rect x="852" y="172" width="12" height="17" rx="2" fill="#fbbf24" opacity="0.95" />
      </g>

      {/* 5. Midground Wooden Minecart filled with Glowing Purple Crystals */}
      <g transform="translate(530, 208)">
        {/* Crystal atmospheric halo */}
        <circle cx="48" cy="24" r="68" fill={`url(#${id('crystalGlow')})`} opacity="0.95" />

        {/* Glowing Purple Crystals inside Cart */}
        <polygon points="26,24 36,-6 49,22" fill="#d946ef" className="g-jade-crystal" />
        <polygon points="38,18 51,-14 64,18" fill="#f0abfc" className="g-jade-crystal-face" />
        <polygon points="53,22 70,-4 80,24" fill="#c084fc" className="g-jade-crystal" />
        <polygon points="15,26 29,6 42,26" fill="#a855f7" className="g-jade-crystal" />
        <polygon points="66,24 82,8 90,26" fill="#a855f7" className="g-jade-crystal-face" />

        {/* Wooden Cart Basin */}
        <polygon
          points="10,24 88,24 78,66 18,66"
          fill={`url(#${id('cartWood')})`}
          stroke="#261a12"
          strokeWidth="2.5"
        />
        {/* Metal reinforcement straps */}
        <line x1="18" y1="24" x2="24" y2="66" stroke="#1e293b" strokeWidth="3" />
        <line x1="80" y1="24" x2="73" y2="66" stroke="#1e293b" strokeWidth="3" />
        <line x1="49" y1="24" x2="49" y2="66" stroke="#1e293b" strokeWidth="3" />

        {/* Minecart Wheels */}
        <circle cx="34" cy="72" r="10.5" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
        <circle cx="64" cy="72" r="10.5" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />

        {/* Leaning Mining Pickaxe */}
        <line
          x1="18"
          y1="40"
          x2="-10"
          y2="86"
          stroke="#b45309"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M-22 86 Q-10 82 2 84"
          stroke="#94a3b8"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* 6. Glowing Purple Crystal Clusters on Cavern Floor */}
      {/* Cluster A: Mid-Left */}
      <g transform="translate(290, 228)" className={cn('g-jade-vein', lit > 0 && 'is-lit')}>
        <circle cx="26" cy="20" r="44" fill={`url(#${id('crystalGlow')})`} opacity="0.85" />
        <polygon points="10,36 23,4 35,36" fill="#d946ef" className="g-jade-crystal" />
        <polygon points="27,36 39,-2 50,36" fill="#f0abfc" className="g-jade-crystal-face" />
        <polygon points="2,36 13,12 25,36" fill="#a855f7" className="g-jade-crystal" />
      </g>

      {/* Cluster B: Ground Left */}
      <g transform="translate(385, 244)" className={cn('g-jade-vein', lit > 1 && 'is-lit')}>
        <circle cx="24" cy="18" r="38" fill={`url(#${id('crystalGlow')})`} opacity="0.8" />
        <polygon points="8,32 18,5 29,32" fill="#c084fc" className="g-jade-crystal" />
        <polygon points="22,32 33,0 42,32" fill="#e879f9" className="g-jade-crystal-face" />
        <polygon points="34,32 44,10 52,32" fill="#a855f7" className="g-jade-crystal" />
      </g>

      {/* Cluster C: Mid-Floor */}
      <g transform="translate(422, 308)" className={cn('g-jade-vein', lit > 2 && 'is-lit')}>
        <circle cx="20" cy="16" r="32" fill={`url(#${id('crystalGlow')})`} opacity="0.75" />
        <polygon points="5,26 15,3 26,26" fill="#a855f7" className="g-jade-crystal" />
        <polygon points="18,26 29,-1 38,26" fill="#e879f9" className="g-jade-crystal-face" />
      </g>

      {/* Cluster D: Right Floor */}
      <g transform="translate(705, 248)" className={cn('g-jade-vein', lit > 3 && 'is-lit')}>
        <circle cx="32" cy="20" r="50" fill={`url(#${id('crystalGlow')})`} opacity="0.9" />
        <polygon points="10,36 25,2 38,36" fill="#d946ef" className="g-jade-crystal" />
        <polygon points="29,36 42,-6 54,36" fill="#f0abfc" className="g-jade-crystal-face" />
        <polygon points="46,36 58,6 68,36" fill="#a855f7" className="g-jade-crystal" />
      </g>

      {/* Cluster E: Far-Right Floor */}
      <g transform="translate(925, 312)" className={cn('g-jade-vein', lit > 4 && 'is-lit')}>
        <circle cx="24" cy="18" r="42" fill={`url(#${id('crystalGlow')})`} opacity="0.85" />
        <polygon points="8,36 21,2 34,36" fill="#d946ef" className="g-jade-crystal" />
        <polygon points="25,36 38,-4 48,36" fill="#e879f9" className="g-jade-crystal-face" />
      </g>

      {/* 7. Cavern Floor Strata before the Conveyor Belt */}
      <path
        d={`M0 365 Q250 340 500 360 Q750 345 1000 370 L1000 ${H} L0 ${H} Z`}
        fill="#121720"
      />
      <path
        d={`M0 ${FLOOR_Y} Q300 425 600 435 Q850 420 1000 ${FLOOR_Y} L1000 ${H} L0 ${H} Z`}
        fill="#0d1117"
      />
    </svg>
  );
}
