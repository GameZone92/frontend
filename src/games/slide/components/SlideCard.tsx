import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import { cn } from '../../core';
import type { SlideCardData } from '../types';
import { formatMult } from '../utils/slide';

/** 3D Rounded Triangle Icon for multipliers < 2.0x (Stake-style soft rounded apex & bevel) */
function ShapeTriangle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="tri-top" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="tri-side" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <filter id="tri-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.4" />
        </filter>
      </defs>
      <g filter="url(#tri-glow)">
        {/* 3D Bottom Depth bevel extruded downward */}
        <path
          d="M32 7 C34.5 7 36.5 8.5 37.8 11 L56.8 45 C58.5 48.5 56.5 53 52.5 53 L11.5 53 C7.5 53 5.5 48.5 7.2 45 L26.2 11 C27.5 8.5 29.5 7 32 7 Z"
          fill="url(#tri-side)"
        />
        {/* 3D Top face with rounded apex and corners */}
        <path
          d="M32 9 C34 9 35.8 10.2 37 12.5 L55 44 C56.5 47 54.8 50 51.5 50 L12.5 50 C9.2 50 7.5 47 9 44 L27 12.5 C28.2 10.2 30 9 32 9 Z"
          fill="url(#tri-top)"
        />
        {/* Specular inner bevel light stroke */}
        <path
          d="M32 12 C33.2 12 34.2 12.8 35 14.2 L49.5 41"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
    </svg>
  );
}

/** 3D Isometric Diamond / Rhombus Icon for multipliers 2.0x - 4.99x */
function ShapeDiamond({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="dia-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ecfeff" />
          <stop offset="45%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="dia-side-r" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0891b2" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <linearGradient id="dia-side-l" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0e7490" />
          <stop offset="100%" stopColor="#155e75" />
        </linearGradient>
        <filter id="dia-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#06b6d4" floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter="url(#dia-glow)">
        {/* 3D Bottom Left facet */}
        <path
          d="M32 54 L11 33 C9.5 31.5 9.5 29 11 27.5 L15 23.5 L32 40 L32 54 Z"
          fill="url(#dia-side-l)"
        />
        {/* 3D Bottom Right facet */}
        <path
          d="M32 54 L53 33 C54.5 31.5 54.5 29 53 27.5 L49 23.5 L32 40 L32 54 Z"
          fill="url(#dia-side-r)"
        />
        {/* 3D Top face with rounded tips */}
        <path
          d="M30 10.5 C31.2 9.3 32.8 9.3 34 10.5 L52.5 29 C53.7 30.2 53.7 31.8 52.5 33 L34 51.5 C32.8 52.7 31.2 52.7 30 51.5 L11.5 33 C10.3 31.8 10.3 30.2 11.5 29 L30 10.5 Z"
          fill="url(#dia-top)"
        />
        {/* Top highlight specular */}
        <path
          d="M16 29 L32 13 L48 29"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>
    </svg>
  );
}

/** 3D Isometric Pentagon Icon for multipliers 5.0x - 9.99x */
function ShapePentagon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="pent-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="45%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="pent-side" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#082f49" />
        </linearGradient>
        <filter id="pent-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#0284c7" floodOpacity="0.45" />
        </filter>
      </defs>
      <g filter="url(#pent-glow)">
        <path
          d="M32 8 C33.5 8 34.8 8.8 35.8 9.8 L54 25 C55.5 26.2 56 28 55.5 29.8 L48 51.5 C47.5 53.5 45.5 55 43 55 L21 55 C18.5 55 16.5 53.5 16 51.5 L8.5 29.8 C8 28 8.5 26.2 10 25 L28.2 9.8 C29.2 8.8 30.5 8 32 8 Z"
          fill="url(#pent-side)"
        />
        <path
          d="M32 11 C33 11 34 11.6 34.6 12.4 L52.6 26.4 C53.5 27.2 53.8 28.3 53.4 29.4 L46 49 C45.5 50.5 44 51.5 42 51.5 L22 51.5 C20 51.5 18.5 50.5 18 49 L10.6 29.4 C10.2 28.3 10.5 27.2 11.4 26.4 L29.4 12.4 C30 11.6 31 11 32 11 Z"
          fill="url(#pent-top)"
        />
        <polyline
          points="16,26 32,14 48,26"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>
    </svg>
  );
}

/** 3D Hexagon Icon for purple tier 10.0x - 99.99x */
function ShapeHexagon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="hex-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#faf5ff" />
          <stop offset="45%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="hex-side" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7e22ce" />
          <stop offset="100%" stopColor="#3b0764" />
        </linearGradient>
        <filter id="hex-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#a855f7" floodOpacity="0.5" />
        </filter>
      </defs>
      <g filter="url(#hex-glow)">
        <path
          d="M32 6 C33.5 6 35 7 36 8 L54 19 C55.5 20 56.5 21.5 56.5 23.5 L56.5 43.5 C56.5 45.5 55.5 47 54 48 L36 59 C35 60 33.5 60.5 32 60.5 C30.5 60.5 29 60 28 59 L10 48 C8.5 47 7.5 45.5 7.5 43.5 L7.5 23.5 C7.5 21.5 8.5 20 10 19 L28 8 C29 7 30.5 6 32 6 Z"
          fill="url(#hex-side)"
        />
        <path
          d="M32 9 C33.2 9 34.5 9.8 35.2 10.6 L52.2 20.6 C53.4 21.4 54 22.6 54 24 L54 41 C54 42.4 53.4 43.6 52.2 44.4 L35.2 54.4 C34.5 55.2 33.2 56 32 56 C30.8 56 29.5 55.2 28.8 54.4 L11.8 44.4 C10.6 43.6 10 42.4 10 41 L10 24 C10 22.6 10.6 21.4 11.8 20.6 L28.8 10.6 C29.5 9.8 30.8 9 32 9 Z"
          fill="url(#hex-top)"
        />
        <polyline
          points="15,22 32,12 49,22"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      </g>
    </svg>
  );
}

/** 3D Gold Star / Shield Icon for 100x+ */
function ShapeGoldGem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="gold-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
        <linearGradient id="gold-side" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>
        <filter id="gold-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#fbbf24" floodOpacity="0.65" />
        </filter>
      </defs>
      <g filter="url(#gold-glow)">
        <polygon points="32,6 39,18 53,18 43,28 47,42 33,36 19,44 23,30 13,18 27,18" fill="url(#gold-side)" />
        <polygon points="32,8 38,19 51,19 42,28 45,40 33,35 21,42 24,29 15,19 28,19" fill="url(#gold-top)" />
        <polygon points="32,16 36,24 44,24 38,29 40,36 32,32 24,36 26,29 20,24 28,24" fill="#ffffff" opacity="0.9" />
      </g>
    </svg>
  );
}

interface SlideCardProps {
  card: SlideCardData;
  idx?: number;
  x?: MotionValue<number>;
  cardSlot?: number;
  cardWidth?: number;
  containerWidth?: number;
  isCenter?: boolean;
  isSettled?: boolean;
  isResolved?: boolean;
  isWin?: boolean;
  isLoss?: boolean;
  isWinner?: boolean;
  isSliding?: boolean;
  target?: number;
  className?: string;
}

export function SlideCard({
  card,
  idx = 0,
  x,
  cardSlot = 136,
  cardWidth = 124,
  containerWidth = 700,
  isCenter = false,
  isSettled,
  isResolved = false,
  isWin,
  isLoss,
  isWinner,
  target,
  className,
}: SlideCardProps) {
  const { multiplier, tier } = card;

  // Resolve win/loss state: handles both active bet result and target cleared verification
  const hasExplicitWin = isWinner !== undefined ? isWinner : isWin;
  const resolvedWin = hasExplicitWin !== undefined
    ? hasExplicitWin
    : target !== undefined
    ? multiplier >= target
    : multiplier >= 2.0;

  const hasExplicitLoss = isLoss;
  const resolvedLoss = hasExplicitLoss !== undefined
    ? hasExplicitLoss
    : target !== undefined
    ? multiplier < target
    : multiplier < 2.0;

  const isCompact = cardWidth < 105;
  const maxHeight = isCompact ? 144 : 176;
  const minHeight = isCompact ? 96 : 116;

  const fallbackX = useMotionValue(0);
  const activeX = x ?? fallbackX;

  // Real-time dynamic height computation: card expands as it nears the center pointer
  const height = useTransform(activeX, (currentX) => {
    if (!x) {
      return `${isCenter ? maxHeight : minHeight}px`;
    }

    const cardCenterX = currentX + idx * cardSlot + cardWidth / 2;
    const distFromCenter = Math.abs(cardCenterX - containerWidth / 2);
    const slotsAway = distFromCenter / cardSlot;

    if (slotsAway >= 4.0) {
      return `${minHeight}px`;
    }

    // Cosine-squared bell curve creates a smooth arch with the peak right at the center
    const factor = Math.pow(Math.cos((slotsAway / 4.0) * (Math.PI / 2)), 2);
    const calculated = Math.round(minHeight + (maxHeight - minHeight) * factor);
    return `${calculated}px`;
  });

  const tierStyles = {
    slate: {
      bg: 'bg-[#15232d]',
      border: 'border-[#243746]',
      text: 'text-slate-300',
      pillBg: 'bg-[#0d171f]/85',
    },
    green: {
      bg: 'bg-[#132832]',
      border: 'border-[#22d3ee]/50',
      text: 'text-[#22d3ee]',
      pillBg: 'bg-[#0b1a22]/85',
    },
    purple: {
      bg: 'bg-[#221634]',
      border: 'border-[#a855f7]/50',
      text: 'text-[#d8b4fe]',
      pillBg: 'bg-[#170e24]/85',
    },
    gold: {
      bg: 'bg-[#2c200c]',
      border: 'border-[#fbbf24]/60',
      text: 'text-[#fde047]',
      pillBg: 'bg-[#1d1405]/85',
    },
  }[tier];

  // Settled check: Tape has come to a stop or fair result provided
  const settled = isSettled ?? (isResolved || isWinner !== undefined);
  const isCenterWin = isCenter && settled && resolvedWin;
  const isCenterLoss = isCenter && settled && resolvedLoss && !resolvedWin;
  const isCenterResolved = isCenter && settled;
  // All other non-center cards become dull/dimmed on landing
  const isDull = settled && !isCenter;

  // Stake-style large icon sizing: ~60% of card width for bold 3D presence
  const iconClass = isCompact
    ? 'w-[52px] h-[52px]'
    : 'w-[68px] h-[68px] sm:w-[78px] sm:h-[78px]';

  return (
    <motion.div
      style={{
        height,
        width: cardWidth,
      }}
      className={cn(
        'relative flex shrink-0 select-none flex-col items-center justify-between rounded-2xl border p-2 sm:p-2.5 transition-all duration-500 ease-out',
        isDull
          ? 'border-[#243746]/80 bg-[#14232e] opacity-65'
          : isCenterWin
          ? 'bg-gradient-to-b from-[color-mix(in_oklab,var(--g-success)_12%,#0d171f)] to-[#09151c]'
          : isCenterLoss
          ? 'bg-gradient-to-b from-[#241215] to-[#12090b]'
          : [tierStyles.bg, tierStyles.border],
        // Center card styling: Greenish glowing highlight matching 4.05x tab (--g-success)
        isCenterResolved && (
          isCenterWin
            ? 'border border-(--g-success) shadow-[0_0_12px_color-mix(in_oklab,var(--g-success)_40%,transparent)] z-20 opacity-100 scale-[1.01]'
            : isCenterLoss
            ? 'border border-[#ef4444] shadow-[0_0_10px_rgba(239,68,68,0.35)] z-10 opacity-100'
            : 'border border-(--g-success) shadow-[0_0_12px_color-mix(in_oklab,var(--g-success)_40%,transparent)] z-20 opacity-100 scale-[1.01]'
        ),
        className,
      )}
    >
      {/* Center 3D Shape Icon with large presence & celebratory spring pop animation on stop & highlight */}
      <div className="flex flex-1 items-center justify-center w-full min-h-0 py-1">
        <motion.div
          animate={
            isCenterResolved
              ? {
                  scale: [1, 1.35, 1.18],
                  filter: isCenterWin
                    ? [
                        'drop-shadow(0 0 0px rgba(91,231,136,0))',
                        'drop-shadow(0 0 12px rgba(91,231,136,0.6))',
                        'drop-shadow(0 0 6px rgba(91,231,136,0.4))',
                      ]
                    : isCenterLoss
                    ? [
                        'drop-shadow(0 0 0px rgba(239,68,68,0))',
                        'drop-shadow(0 0 10px rgba(239,68,68,0.5))',
                        'drop-shadow(0 0 5px rgba(239,68,68,0.35))',
                      ]
                    : [
                        'drop-shadow(0 0 0px rgba(91,231,136,0))',
                        'drop-shadow(0 0 12px rgba(91,231,136,0.6))',
                        'drop-shadow(0 0 6px rgba(91,231,136,0.4))',
                      ],
                }
              : isDull
              ? {
                  scale: 0.95,
                  filter: 'drop-shadow(0 0 0px rgba(0,0,0,0)) brightness(0.85) contrast(0.95)',
                }
              : {
                  scale: 1,
                  filter: 'drop-shadow(0 0 0px rgba(0,0,0,0))',
                }
          }
          transition={{
            duration: 0.55,
            ease: [0.34, 1.56, 0.64, 1], // energetic spring pop
          }}
          className="flex items-center justify-center transition-all duration-500"
        >
          {multiplier < 2.0 ? (
            <ShapeTriangle className={iconClass} />
          ) : multiplier < 5.0 ? (
            <ShapeDiamond className={iconClass} />
          ) : multiplier < 10.0 ? (
            <ShapePentagon className={iconClass} />
          ) : multiplier < 100.0 ? (
            <ShapeHexagon className={iconClass} />
          ) : (
            <ShapeGoldGem className={iconClass} />
          )}
        </motion.div>
      </div>

      {/* Bottom Multiplier Pill with bright highlight on stop, muted when dull */}
      <div
        className={cn(
          'w-full rounded-lg py-1 px-1 text-center font-bold tabular-nums transition-all duration-300',
          isCenterWin
            ? 'bg-[color-mix(in_oklab,var(--g-success)_15%,transparent)] text-(--g-success) border border-(--g-success)/70 shadow-[0_0_6px_color-mix(in_oklab,var(--g-success)_30%,transparent)] scale-[1.01]'
            : isCenterLoss
            ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/70 shadow-[0_0_6px_rgba(239,68,68,0.25)]'
            : isCenterResolved
            ? 'bg-[color-mix(in_oklab,var(--g-success)_15%,transparent)] text-(--g-success) border border-(--g-success)/70 shadow-[0_0_6px_color-mix(in_oklab,var(--g-success)_30%,transparent)] scale-[1.01]'
            : isDull
            ? 'bg-[#0f1b24]/90 text-slate-300 border border-[#233543]'
            : tierStyles.pillBg,
          !isCenterResolved && !isDull && 'border border-white/5',
          'text-xs sm:text-[13px] tracking-tight',
          !isCenterResolved && !isDull && tierStyles.text,
        )}
      >
        {formatMult(multiplier)}
      </div>
    </motion.div>
  );
}
