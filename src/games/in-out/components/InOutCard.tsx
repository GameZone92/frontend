import { type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { PlayingCardSuit } from '../../core/ui/PlayingCard';
import type { InOutCard } from '../types';

export interface InOutCardFaceProps {
  rank: string;
  suit: PlayingCardSuit;
  size?: 'sm' | 'md' | 'lg';
  state?: 'none' | 'win' | 'highlight';
  className?: string;
  style?: CSSProperties;
}

export interface InOutCardViewProps {
  card: InOutCard;
  isMatch?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  index?: number;
}

const isRed = (s: PlayingCardSuit) => s === 'hearts' || s === 'diamonds';

/** High-precision vector SVG suit shapes */
export function InOutSuitIcon({ suit, className }: { suit: PlayingCardSuit; className?: string }) {
  if (suit === 'spades') {
    return (
      <svg viewBox="0 0 100 100" fill="currentColor" className={className} aria-hidden="true">
        <path d="M50 6 C54 18 90 38 90 61 C90 74 79 83 67 83 C59 83 53 79 50 73 C47 79 41 83 33 83 C21 83 10 74 10 61 C10 38 46 18 50 6 Z" />
        <path d="M43 68 H57 V74 C57 87 61 93 68 97 H32 C39 93 43 87 43 74 Z" />
      </svg>
    );
  }
  if (suit === 'hearts') {
    return (
      <svg viewBox="0 0 100 100" fill="currentColor" className={className} aria-hidden="true">
        <path d="M50 88 C46 83 10 58 10 31 C10 16 22 7 35 7 C44 7 50 12 50 19 C50 12 56 7 65 7 C78 7 90 16 90 31 C90 58 54 83 50 88 Z" />
      </svg>
    );
  }
  if (suit === 'diamonds') {
    return (
      <svg viewBox="0 0 100 100" fill="currentColor" className={className} aria-hidden="true">
        <path d="M50 5 Q65 30 90 50 Q65 70 50 95 Q35 70 10 50 Q35 30 50 5 Z" />
      </svg>
    );
  }
  // clubs
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="50" cy="29" r="19" />
      <circle cx="27" cy="58" r="19" />
      <circle cx="73" cy="58" r="19" />
      <path d="M43 50 H57 V62 C57 78 61 88 68 96 H32 C39 88 43 78 43 62 Z" />
    </svg>
  );
}

/** Standard casino card pip positions (x%, y%, rotated) mapped directly across full card face */
const PIPS_LAYOUT: Record<string, [number, number, boolean][]> = {
  '2': [
    [50, 30, false],
    [50, 70, true],
  ],
  '3': [
    [50, 28, false],
    [50, 50, false],
    [50, 72, true],
  ],
  '4': [
    [34, 30, false],
    [66, 30, false],
    [34, 70, true],
    [66, 70, true],
  ],
  '5': [
    [34, 30, false],
    [66, 30, false],
    [50, 50, false],
    [34, 70, true],
    [66, 70, true],
  ],
  '6': [
    [34, 28, false],
    [66, 28, false],
    [34, 50, false],
    [66, 50, false],
    [34, 72, true],
    [66, 72, true],
  ],
  '7': [
    [34, 28, false],
    [66, 28, false],
    [50, 39, false],
    [34, 50, false],
    [66, 50, false],
    [34, 72, true],
    [66, 72, true],
  ],
  '8': [
    [34, 28, false],
    [66, 28, false],
    [50, 38, false],
    [34, 50, false],
    [66, 50, false],
    [50, 62, true],
    [34, 72, true],
    [66, 72, true],
  ],
  '9': [
    [34, 26, false],
    [66, 26, false],
    [34, 42, false],
    [66, 42, false],
    [50, 50, false],
    [34, 58, true],
    [66, 58, true],
    [34, 74, true],
    [66, 74, true],
  ],
  '10': [
    [34, 25, false],
    [66, 25, false],
    [50, 33, false],
    [34, 42, false],
    [66, 42, false],
    [34, 58, true],
    [66, 58, true],
    [50, 67, true],
    [34, 75, true],
    [66, 75, true],
  ],
};

const COURT_RANKS = new Set(['J', 'Q', 'K']);

/** Premium Casino Face Card (Used for both Dealt Cards & Target Joker) */
export function InOutCardFace({
  rank,
  suit,
  size = 'sm',
  state = 'none',
  className = '',
  style,
}: InOutCardFaceProps) {
  const red = isRed(suit);
  const colorClass = red ? 'text-[#e11d48]' : 'text-[#0f172a]';
  const isCourt = COURT_RANKS.has(rank);
  const isAce = rank === 'A';
  const pips = PIPS_LAYOUT[rank];

  // Sizing definitions
  const sizeClasses =
    size === 'md'
      ? 'w-[82px] h-[118px] rounded-[10px]'
      : size === 'lg'
      ? 'w-[98px] h-[142px] rounded-[12px]'
      : 'w-[68px] h-[98px] rounded-[8px]';

  const stateClasses =
    state === 'win'
      ? 'ring-2 ring-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.5),0_4px_12px_rgba(0,0,0,0.45)]'
      : state === 'highlight'
      ? 'ring-2 ring-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.5),0_4px_12px_rgba(0,0,0,0.45)]'
      : 'shadow-[0_4px_12px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.2)]';

  // Corner indices: mini index labels directly under the corner rank
  const cornerRankSize =
    size === 'md' ? 'text-[14px]' : size === 'lg' ? 'text-[17px]' : 'text-[11px]';
  const cornerSuitSize =
    size === 'md' ? 'size-2' : size === 'lg' ? 'size-2.5' : 'size-[7px]';

  return (
    <div
      className={`relative shrink-0 select-none overflow-hidden transition-all duration-200 ${sizeClasses} ${stateClasses} ${colorClass} ${className}`}
      style={{
        background: 'linear-gradient(168deg, #f8fafc 0%, #f1f5f9 55%, #e2e8f0 100%)',
        ...style,
      }}
    >
      {/* Delicate inner hairline frame */}
      <div className="pointer-events-none absolute inset-[3px] rounded-[inherit] border border-slate-300/80" />

      {/* Top-Left Corner Index */}
      <div className="pointer-events-none absolute left-1.5 top-1 flex flex-col items-center leading-none">
        <span
          className={`font-black tracking-tight ${cornerRankSize}`}
          style={{ letterSpacing: rank === '10' ? '-0.07em' : '-0.02em' }}
        >
          {rank}
        </span>
        <div className={`mt-[1px] ${cornerSuitSize}`}>
          <InOutSuitIcon suit={suit} className="size-full" />
        </div>
      </div>

      {/* Bottom-Right Corner Index (Rotated 180deg) */}
      <div className="pointer-events-none absolute right-1.5 bottom-1 flex rotate-180 flex-col items-center leading-none">
        <span
          className={`font-black tracking-tight ${cornerRankSize}`}
          style={{ letterSpacing: rank === '10' ? '-0.07em' : '-0.02em' }}
        >
          {rank}
        </span>
        <div className={`mt-[1px] ${cornerSuitSize}`}>
          <InOutSuitIcon suit={suit} className="size-full" />
        </div>
      </div>

      {/* Center Artwork */}
      {isAce ? (
        /* ACE: Ornate Grand Center Suit */
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            {/* Subtle luxury glow ring behind Ace */}
            <div
              className={`absolute size-14 rounded-full opacity-15 ${
                red ? 'bg-rose-500' : 'bg-slate-700'
              }`}
            />
            <div className={size === 'md' ? 'size-12' : size === 'lg' ? 'size-14' : 'size-10'}>
              <InOutSuitIcon suit={suit} className="size-full drop-shadow-sm" />
            </div>
          </div>
        </div>
      ) : isCourt ? (
        /* COURT CARDS (J, Q, K): Royal Crest with Crown & Rank Emblem */
        <div className="pointer-events-none absolute inset-x-[20%] inset-y-[15%] flex flex-col items-center justify-center">
          <div
            className={`relative flex size-full flex-col items-center justify-center rounded-[6px] border ${
              red ? 'border-rose-200/90 bg-rose-50/40' : 'border-slate-200/90 bg-slate-50/50'
            }`}
          >
            {/* Top crown icon */}
            <div className="absolute top-1 flex items-center justify-center opacity-85">
              <CourtCrown rank={rank} isRed={red} size={size} />
            </div>

            {/* Central prominent rank */}
            <span
              className={`font-black leading-none drop-shadow-sm ${
                size === 'md'
                  ? 'text-[34px]'
                  : size === 'lg'
                  ? 'text-[42px]'
                  : 'text-[25px]'
              }`}
            >
              {rank}
            </span>

            {/* Bottom mini suit accent */}
            <div
              className={`absolute bottom-1 flex items-center gap-1 ${
                size === 'md' ? 'size-2.5' : size === 'lg' ? 'size-3' : 'size-2'
              }`}
            >
              <InOutSuitIcon suit={suit} className="size-full opacity-80" />
            </div>
          </div>
        </div>
      ) : pips ? (
        /* NUMBER CARDS (2 - 10): Authentic Casino Pip Array */
        <div className="pointer-events-none absolute inset-0">
          {pips.map(([x, y, rotated], idx) => {
            const pipSize =
              size === 'md'
                ? rank === '10' || rank === '9'
                  ? 'size-3'
                  : rank === '7' || rank === '8'
                  ? 'size-3.5'
                  : 'size-4'
                : size === 'lg'
                ? rank === '10' || rank === '9'
                  ? 'size-3.5'
                  : rank === '7' || rank === '8'
                  ? 'size-4'
                  : 'size-5'
                : rank === '10' || rank === '9'
                ? 'size-2'
                : rank === '7' || rank === '8'
                ? 'size-2.5'
                : rank === '5' || rank === '6'
                ? 'size-2.5'
                : 'size-[13px]';
            return (
              <div
                key={idx}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${pipSize} ${
                  rotated ? 'rotate-180' : ''
                }`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <InOutSuitIcon suit={suit} className="size-full" />
              </div>
            );
          })}
        </div>
      ) : (
        /* Fallback */
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-8">
            <InOutSuitIcon suit={suit} className="size-full" />
          </div>
        </div>
      )}
    </div>
  );
}

/** Court Royal Crown SVG Motif */
function CourtCrown({ rank, isRed: red, size }: { rank: string; isRed: boolean; size: string }) {
  const crownSize = size === 'md' ? 'h-3.5 w-6' : size === 'lg' ? 'h-4 w-7' : 'h-2.5 w-5';
  const fill = red ? '#e11d48' : '#0f172a';

  if (rank === 'K') {
    // King's Imperial Arched Crown
    return (
      <svg viewBox="0 0 40 24" fill={fill} className={crownSize} aria-hidden="true">
        <path d="M20 2 L22 6 L26 4 L24 10 L34 7 L30 18 H10 L6 7 L16 10 L14 4 L18 6 Z" />
        <rect x="10" y="19" width="20" height="3" rx="1" />
        <circle cx="20" cy="2" r="1.5" />
      </svg>
    );
  }
  if (rank === 'Q') {
    // Queen's Tiara / Diadem
    return (
      <svg viewBox="0 0 40 24" fill={fill} className={crownSize} aria-hidden="true">
        <path d="M7 17 L10 9 L15 13 L20 4 L25 13 L30 9 L33 17 Z" />
        <rect x="7" y="18" width="26" height="3" rx="1" />
        <circle cx="20" cy="4" r="1.5" />
        <circle cx="10" cy="9" r="1.2" />
        <circle cx="30" cy="9" r="1.2" />
      </svg>
    );
  }
  // Jack: Prince's Noble Coronet (Sharp 3-Point Royal Coronet)
  return (
    <svg viewBox="0 0 40 24" fill={fill} className={crownSize} aria-hidden="true">
      <path d="M12 18 L14 8 L18 13 L20 3 L22 13 L26 8 L28 18 Z" />
      <rect x="11" y="19" width="18" height="3" rx="1" />
      <circle cx="20" cy="3" r="1.5" />
      <circle cx="14" cy="8" r="1.2" />
      <circle cx="26" cy="8" r="1.2" />
    </svg>
  );
}

/** Luxury Casino Card Back for Target Joker / Hidden Cards */
export function InOutCardBack({
  size = 'md',
  className = '',
  style,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: CSSProperties;
}) {
  const sizeClasses =
    size === 'md'
      ? 'w-[82px] h-[118px] rounded-[10px]'
      : size === 'lg'
      ? 'w-[98px] h-[142px] rounded-[12px]'
      : 'w-[68px] h-[98px] rounded-[8px]';

  return (
    <div
      className={`relative shrink-0 select-none overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.45),0_1px_3px_rgba(0,0,0,0.3)] ${sizeClasses} ${className}`}
      style={{
        background: 'linear-gradient(135deg, #047857 0%, #064e3b 60%, #022c22 100%)',
        ...style,
      }}
    >
      {/* Outer border & white edge */}
      <div className="absolute inset-[3px] rounded-[inherit] border border-amber-300/30" />

      {/* Intricate Diamond Guilloche Pattern */}
      <div className="absolute inset-[6px] overflow-hidden rounded-[4px] border border-amber-400/20 bg-emerald-950/40">
        <svg
          viewBox="0 0 60 90"
          className="size-full opacity-35"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <pattern id="cardBackPattern" width="10" height="10" patternUnits="userSpaceOnUse">
              <path
                d="M5 0 L10 5 L5 10 L0 5 Z"
                fill="none"
                stroke="#34d399"
                strokeWidth="0.8"
              />
              <circle cx="5" cy="5" r="1" fill="#fbbf24" />
            </pattern>
          </defs>
          <rect width="60" height="90" fill="url(#cardBackPattern)" />
        </svg>

        {/* Center Medallion with Spade */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex size-9 items-center justify-center rounded-full border border-amber-400/50 bg-emerald-900/90 shadow-[0_0_8px_rgba(251,191,36,0.3)]">
            <div className="size-4 text-amber-300">
              <InOutSuitIcon suit="spades" className="size-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Animated Card View for IN and OUT Reels */
export function InOutCardView({
  card,
  isMatch = false,
  size = 'sm',
  className = '',
}: InOutCardViewProps) {
  return (
    <motion.div
      layout="position"
      initial={{ scale: 0.7, y: -14, opacity: 0 }}
      animate={{ scale: isMatch ? 1.04 : 1, y: 0, opacity: 1 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={`relative shrink-0 select-none ${className}`}
    >
      <InOutCardFace
        rank={card.rank}
        suit={card.suit}
        size={size}
        state={isMatch ? 'win' : 'none'}
      />
      {isMatch && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, type: 'spring', stiffness: 350, damping: 22 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-emerald-400/80 backdrop-blur-[2px] border border-emerald-200/60 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-[0_4px_12px_rgba(0,0,0,0.35)] z-20 pointer-events-none"
        >
          Match!
        </motion.div>
      )}
    </motion.div>
  );
}
