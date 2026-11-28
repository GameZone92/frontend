import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '../store/tarotStore';
import type { MinorSuit, TarotCardData, TarotDifficulty } from '../types';

interface TarotCardProps {
  card: TarotCardData | null;
  isFlipped: boolean;
  position: 'left' | 'middle' | 'right';
  isActiveFlipping?: boolean;
}

function getBackTheme(difficulty: TarotDifficulty) {
  switch (difficulty) {
    case 'easy':
      return {
        iconColor: '#10b981',
        border: 'border-[#202323]/45',
        innerBorder: 'border-[#202323]/45',
        glyphColor: '#202323',
        compassStroke: '#202323',
        textColor: 'text-white/60',
        subtextColor: 'text-white/40',
      };
    case 'hard':
      return {
        iconColor: '#a855f7',
        border: 'border-[#202323]/45',
        innerBorder: 'border-[#202323]/45',
        glyphColor: '#202323',
        compassStroke: '#202323',
        textColor: 'text-white/60',
        subtextColor: 'text-white/40',
      };
    case 'expert':
      return {
        iconColor: '#ef4444',
        border: 'border-[#202323]/45',
        innerBorder: 'border-[#202323]/45',
        glyphColor: '#202323',
        compassStroke: '#202323',
        textColor: 'text-white/60',
        subtextColor: 'text-white/40',
      };
    case 'medium':
    default:
      return {
        iconColor: '#fbbf24',
        border: 'border-[#202323]/45',
        innerBorder: 'border-[#202323]/45',
        glyphColor: '#202323',
        compassStroke: '#202323',
        textColor: 'text-white/60',
        subtextColor: 'text-white/40',
      };
  }
}

function getFrontTheme(card: TarotCardData | null, isMajor: boolean) {
  if (card?.isBust) {
    return {
      outerBorder: 'border-red-500/80',
      innerBorder: 'border-red-500/40 bg-red-950/25',
      titleText: 'text-red-400',
      nameText: 'text-red-300',
      badge: 'bg-red-500/25 text-red-400 border-red-500/60',
      patternColor: '#ef4444',
      glow: '',
    };
  }

  if (isMajor || card?.arcana === 'major') {
    return {
      outerBorder: 'border-amber-400/90',
      innerBorder: 'border-amber-400/40 bg-amber-950/20',
      titleText: 'text-amber-300',
      nameText: 'text-amber-200',
      badge: 'bg-amber-400/25 text-amber-300 border-amber-400/60',
      patternColor: '#fbbf24',
      glow: '',
    };
  }

  switch (card?.suit) {
    case 'wands':
      return {
        outerBorder: 'border-orange-400/90',
        innerBorder: 'border-orange-400/40 bg-orange-950/20',
        titleText: 'text-orange-300',
        nameText: 'text-orange-200',
        badge: 'bg-orange-500/25 text-orange-300 border-orange-400/60',
        patternColor: '#f97316',
        glow: '',
      };
    case 'pentacles':
      return {
        outerBorder: 'border-emerald-400/90',
        innerBorder: 'border-emerald-400/40 bg-emerald-950/20',
        titleText: 'text-emerald-300',
        nameText: 'text-emerald-200',
        badge: 'bg-emerald-500/25 text-emerald-300 border-emerald-400/60',
        patternColor: '#10b981',
        glow: '',
      };
    case 'swords':
      return {
        outerBorder: 'border-indigo-400/90',
        innerBorder: 'border-indigo-400/40 bg-indigo-950/20',
        titleText: 'text-indigo-300',
        nameText: 'text-indigo-200',
        badge: 'bg-indigo-500/25 text-indigo-300 border-indigo-400/60',
        patternColor: '#818cf8',
        glow: '',
      };
    case 'cups':
    default:
      return {
        outerBorder: 'border-cyan-400/90',
        innerBorder: 'border-cyan-400/40 bg-cyan-950/20',
        titleText: 'text-cyan-300',
        nameText: 'text-cyan-200',
        badge: 'bg-cyan-500/25 text-cyan-300 border-cyan-400/60',
        patternColor: '#06b6d4',
        glow: '',
      };
  }
}

function TarotBackPattern({ strokeColor = '#202323' }: { strokeColor?: string }) {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 160"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Geometric Diamond Lattice Trellis (Uniform light tone matching border line at 85% opacity) */}
      <g stroke={strokeColor} opacity="0.45" strokeLinejoin="round" strokeLinecap="round">
        {/* Outer Inset Framing Border */}
        <rect
          x="4"
          y="4"
          width="92"
          height="152"
          rx="5"
          strokeWidth="2"
        />

        {/* Central Primary Diamond */}
        <polygon
          points="50,22 95,80 50,138 5,80"
          strokeWidth="2"
          fill="none"
        />

        {/* Middle Concentric Diamond */}
        <polygon
          points="50,30 90,80 50,130 10,80"
          strokeWidth="1.6"
          strokeDasharray="3 2"
          fill="none"
        />

        {/* Inner Concentric Diamond framing center emblem */}
        <polygon
          points="50,42 78,80 50,118 22,80"
          strokeWidth="2"
          fill="none"
        />

        {/* Top diamond chevrons / cap */}
        <polyline points="10,-28 50,12 90,-28" strokeWidth="2" />
        <polyline points="16,-34 50,4 84,-34" strokeWidth="1.6" />

        {/* Bottom diamond chevrons / cap */}
        <polyline points="10,188 50,148 90,188" strokeWidth="2" />
        <polyline points="16,194 50,156 84,194" strokeWidth="1.6" />

        {/* Diagonal intersecting bands / lattice grid connecting points */}
        {/* Down-Right Diagonals */}
        <line x1="-25" y1="20" x2="85" y2="160" strokeWidth="2" />
        <line x1="15" y1="-25" x2="125" y2="110" strokeWidth="2" />

        {/* Down-Left Diagonals */}
        <line x1="125" y1="20" x2="15" y2="160" strokeWidth="2" />
        <line x1="85" y1="-25" x2="-25" y2="110" strokeWidth="2" />

        {/* Corner Accent Chevrons */}
        <polyline points="4,22 22,4" strokeWidth="1.8" />
        <polyline points="96,22 78,4" strokeWidth="1.8" />
        <polyline points="4,138 22,156" strokeWidth="1.8" />
        <polyline points="96,138 78,156" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

function TarotFrontPattern({ strokeColor }: { strokeColor: string }) {
  const gradId = `front-glow-${strokeColor.replace('#', '')}`;

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 160"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.14" />
          <stop offset="60%" stopColor={strokeColor} stopOpacity="0.04" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.005" />
        </radialGradient>
      </defs>

      {/* Subtle ambient center glow */}
      <rect width="100" height="160" fill={`url(#${gradId})`} />

      {/* Ornate Open-Card Pattern: Celestial Sunburst, Astral Arches, Sacred Geometry & Corner Filigree */}
      <g stroke={strokeColor}>
        {/* Top Astrological Arch Framing */}
        <path d="M 8 34 Q 50 14 92 34" strokeWidth="1" fill="none" opacity="0.32" />
        <path d="M 14 36 Q 50 20 86 36" strokeWidth="0.7" strokeDasharray="2 1.5" fill="none" opacity="0.22" />

        {/* Bottom Astrological Arch Framing */}
        <path d="M 8 126 Q 50 146 92 126" strokeWidth="1" fill="none" opacity="0.32" />
        <path d="M 14 124 Q 50 140 86 124" strokeWidth="0.7" strokeDasharray="2 1.5" fill="none" opacity="0.22" />

        {/* Central Astral Rays (16 Sunburst Rays emanating behind artwork at cx=50, cy=78) */}
        <g opacity="0.22" strokeWidth="0.8">
          <line x1="50" y1="28" x2="50" y2="44" />
          <line x1="50" y1="112" x2="50" y2="128" />
          <line x1="16" y1="78" x2="30" y2="78" />
          <line x1="70" y1="78" x2="84" y2="78" />

          <line x1="26" y1="42" x2="36" y2="54" />
          <line x1="64" y1="102" x2="74" y2="114" />
          <line x1="74" y1="42" x2="64" y2="54" />
          <line x1="36" y1="102" x2="26" y2="114" />

          <line x1="38" y1="34" x2="43" y2="48" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="62" y1="34" x2="57" y2="48" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="38" y1="122" x2="43" y2="108" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="62" y1="122" x2="57" y2="108" strokeDasharray="1.5 1.5" opacity="0.6" />

          <line x1="20" y1="62" x2="33" y2="68" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="80" y1="62" x2="67" y2="68" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="20" y1="94" x2="33" y2="88" strokeDasharray="1.5 1.5" opacity="0.6" />
          <line x1="80" y1="94" x2="67" y2="88" strokeDasharray="1.5 1.5" opacity="0.6" />
        </g>

        {/* Concentric Halo Orbital Rings framing central artwork */}
        <circle cx="50" cy="78" r="42" strokeWidth="0.8" opacity="0.22" strokeDasharray="3 2" />
        <circle cx="50" cy="78" r="35" strokeWidth="1" opacity="0.28" />
        <circle cx="50" cy="78" r="27" strokeWidth="0.7" opacity="0.18" strokeDasharray="1.5 2" />

        {/* Interlaced Sacred Geometry Triangles (Hexagram Seal) behind artwork */}
        <polygon
          points="50,48 76,93 24,93"
          strokeWidth="0.8"
          fill={strokeColor}
          fillOpacity="0.03"
          opacity="0.24"
        />
        <polygon
          points="50,108 76,63 24,63"
          strokeWidth="0.8"
          fill={strokeColor}
          fillOpacity="0.03"
          opacity="0.24"
        />

        {/* Vertical Celestial Axis & Astral Diamonds */}
        <line x1="50" y1="6" x2="50" y2="28" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.3" />
        <line x1="50" y1="128" x2="50" y2="154" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.3" />
        <polygon points="50,9 52.5,12 50,15 47.5,12" fill={strokeColor} opacity="0.45" />
        <polygon points="50,145 52.5,148 50,151 47.5,148" fill={strokeColor} opacity="0.45" />

        {/* Corner Filigree Brackets & Stars (All 4 corners) */}
        {/* Top-Left */}
        <path d="M 7 24 L 7 9 L 24 9" strokeWidth="1" fill="none" opacity="0.35" />
        <path d="M 11 19 L 11 13 L 19 13" strokeWidth="0.6" fill="none" opacity="0.22" />
        <circle cx="11" cy="9" r="1" fill={strokeColor} opacity="0.5" />
        <circle cx="7" cy="13" r="1" fill={strokeColor} opacity="0.5" />

        {/* Top-Right */}
        <path d="M 93 24 L 93 9 L 76 9" strokeWidth="1" fill="none" opacity="0.35" />
        <path d="M 89 19 L 89 13 L 81 13" strokeWidth="0.6" fill="none" opacity="0.22" />
        <circle cx="89" cy="9" r="1" fill={strokeColor} opacity="0.5" />
        <circle cx="93" cy="13" r="1" fill={strokeColor} opacity="0.5" />

        {/* Bottom-Left */}
        <path d="M 7 136 L 7 151 L 24 151" strokeWidth="1" fill="none" opacity="0.35" />
        <path d="M 11 141 L 11 147 L 19 147" strokeWidth="0.6" fill="none" opacity="0.22" />
        <circle cx="11" cy="151" r="1" fill={strokeColor} opacity="0.5" />
        <circle cx="7" cy="147" r="1" fill={strokeColor} opacity="0.5" />

        {/* Bottom-Right */}
        <path d="M 93 136 L 93 151 L 76 151" strokeWidth="1" fill="none" opacity="0.35" />
        <path d="M 89 141 L 89 147 L 81 147" strokeWidth="0.6" fill="none" opacity="0.22" />
        <circle cx="89" cy="151" r="1" fill={strokeColor} opacity="0.5" />
        <circle cx="93" cy="147" r="1" fill={strokeColor} opacity="0.5" />

        {/* Flanking Constellation Sparkles */}
        <circle cx="16" cy="50" r="0.9" fill={strokeColor} opacity="0.4" />
        <circle cx="84" cy="50" r="0.9" fill={strokeColor} opacity="0.4" />
        <circle cx="16" cy="106" r="0.9" fill={strokeColor} opacity="0.4" />
        <circle cx="84" cy="106" r="0.9" fill={strokeColor} opacity="0.4" />
      </g>
    </svg>
  );
}

function CardBackFace({
  difficulty,
  position,
}: {
  difficulty: TarotDifficulty;
  position: 'left' | 'middle' | 'right';
}) {
  const backTheme = getBackTheme(difficulty);

  return (
    <div
      className="w-full h-full rounded-[10px] sm:rounded-[14px] bg-(--g-surface-2) border-2 sm:border-[2.5px] border-[#202323]/45 p-1 sm:p-2 flex flex-col items-center justify-between shadow-2xl select-none"
    >
      {/* Inner Ornate Filigree Border with bold framing */}
      <div
        className="w-full h-full border-[1.5px] border-[#202323]/45 rounded-[7px] sm:rounded-lg p-1 sm:p-2.5 flex flex-col items-center justify-between relative overflow-hidden bg-(--g-surface-2)"
      >
        {/* Geometric Diamond Lattice Background Pattern (Fixed #202323 stripes, uniform light border tone) */}
        <TarotBackPattern strokeColor="#202323" />

        {/* Corner Celestial Glyphs */}
        <span
          className="absolute top-0.5 left-1 sm:top-1 sm:left-1.5 text-[8px] sm:text-[10px] font-bold select-none text-[#202323]/45"
        >
          ✦
        </span>
        <span
          className="absolute top-0.5 right-1 sm:top-1 sm:right-1.5 text-[8px] sm:text-[10px] font-bold select-none text-[#202323]/45"
        >
          ✦
        </span>
        <span
          className="absolute bottom-0.5 left-1 sm:bottom-1 sm:left-1.5 text-[8px] sm:text-[10px] font-bold select-none text-[#202323]/45"
        >
          ✦
        </span>
        <span
          className="absolute bottom-0.5 right-1 sm:bottom-1 sm:right-1.5 text-[8px] sm:text-[10px] font-bold select-none text-[#202323]/45"
        >
          ✦
        </span>

        {/* Top Astrological Symbol */}
        <div
          className="relative z-10 text-[7px] sm:text-[11px] font-serif font-bold tracking-tight sm:tracking-widest uppercase px-1.5 py-0.5 sm:px-2.5 sm:py-0.5 rounded backdrop-blur-[2px] bg-(--g-surface-2)/80 border border-white/5 text-white/60"
        >
          {position === 'middle' ? 'MAJOR ARCANA' : 'MINOR ARCANA'}
        </div>

        {/* GameZone Emblem Medallion (Framed in Stake-style concentric rings with GameZone gamepad SVG) */}
        <div className="relative z-10 w-14 h-14 xs:w-16 xs:h-16 sm:w-24 sm:h-24 flex items-center justify-center">
          {/* Concentric Medallion Rings & Gamepad SVG */}
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Outer Ring */}
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="#202323"
              strokeWidth="2"
              opacity="0.45"
            />
            {/* Mid Ring */}
            <circle
              cx="50"
              cy="50"
              r="39"
              fill="none"
              stroke="#202323"
              strokeWidth="1.6"
              strokeDasharray="3 2"
              opacity="0.45"
            />
            {/* Inner Ring around icon (Uniform light matching other lines, no dark black disc) */}
            <circle
              cx="50"
              cy="50"
              r="32"
              fill="none"
              stroke="#202323"
              strokeWidth="1.8"
              opacity="0.45"
            />

            {/* Gamepad Controller SVG Icon (ONLY this changes color across easy, medium, hard, expert) */}
            <g
              transform="translate(28.4, 28.4) scale(1.8)"
              stroke={backTheme.iconColor}
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors duration-300"
            >
              {/* Controller Outline */}
              <path
                d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"
                fill={backTheme.iconColor}
                fillOpacity="0.14"
              />
              {/* D-Pad Cross */}
              <line x1="5.8" y1="11.2" x2="9.2" y2="11.2" strokeWidth="1.8" />
              <line x1="7.5" y1="9.5" x2="7.5" y2="12.9" strokeWidth="1.8" />
              {/* 4 Action Buttons */}
              <circle cx="16.5" cy="9.6" r="0.85" fill={backTheme.iconColor} stroke="none" />
              <circle cx="18.1" cy="11.2" r="0.85" fill={backTheme.iconColor} stroke="none" />
              <circle cx="16.5" cy="12.8" r="0.85" fill={backTheme.iconColor} stroke="none" />
              <circle cx="14.9" cy="11.2" r="0.85" fill={backTheme.iconColor} stroke="none" />
            </g>
          </svg>
        </div>

        {/* Bottom Subtle Label */}
        <div
          className="relative z-10 text-[7px] sm:text-[10px] tracking-tight sm:tracking-widest font-serif font-bold uppercase px-1.5 py-0.5 sm:px-2.5 sm:py-0.5 rounded backdrop-blur-[2px] bg-(--g-surface-2)/80 border border-white/5 text-white/40"
        >
          GAMEZONE TAROT
        </div>
      </div>
    </div>
  );
}

function CardFrontFace({ card, isMajor }: { card: TarotCardData; isMajor: boolean }) {
  const frontTheme = getFrontTheme(card, isMajor);
  const isBust = card.isBust;

  return (
    <div
      className={`w-full h-full rounded-[10px] sm:rounded-[14px] p-1 sm:p-2 flex flex-col justify-between border sm:border-2 ${frontTheme.outerBorder} bg-(--g-surface-3) ${frontTheme.glow} shadow-2xl select-none`}
    >
      {/* Inner Decorative Container */}
      <div
        className={`w-full h-full rounded-[7px] sm:rounded-lg border p-1 sm:p-2 flex flex-col items-center justify-between relative overflow-hidden ${frontTheme.innerBorder} bg-(--g-surface-3)`}
      >
        {/* Background Pattern for Open Card (Distinct mystical celestial sunburst & sacred geometry) */}
        <TarotFrontPattern strokeColor={frontTheme.patternColor} />

        {/* Top Row: Roman Numeral / Card Type Header */}
        <div className="relative z-10 w-full flex items-center justify-between text-[9px] sm:text-xs px-0.5 sm:px-1">
          <span className={`font-serif font-black tracking-tight sm:tracking-widest ${frontTheme.titleText}`}>
            {card.roman ?? (card.suit ? card.suit.toUpperCase() : '✦')}
          </span>
          <span className="text-[7px] sm:text-[9px] uppercase tracking-normal sm:tracking-wider text-white/40">
            {isMajor ? 'Major Arcana' : 'Modifier'}
          </span>
        </div>

        {/* Central Artwork */}
        <div className="relative z-10 my-auto w-12 h-12 xs:w-14 xs:h-14 sm:w-28 sm:h-28 flex items-center justify-center">
          {isBust ? (
            <BustArtwork />
          ) : isMajor ? (
            <MajorArtwork name={card.name} />
          ) : (
            <MinorArtwork suit={card.suit ?? 'swords'} />
          )}
        </div>

        {/* Bottom Title & Multiplier Badge */}
        <div className="relative z-10 w-full flex flex-col items-center gap-0.5 sm:gap-1">
          <span
            className={`text-[8px] sm:text-xs font-serif font-bold text-center tracking-tight line-clamp-1 ${frontTheme.nameText}`}
          >
            {card.name}
          </span>

          {/* Multiplier Tag with suit-matched theme */}
          <div
            className={`px-1.5 py-0.5 sm:px-3 sm:py-0.5 rounded-full font-mono font-black text-[9px] sm:text-sm tracking-tight border shadow-md ${frontTheme.badge}`}
          >
            {isBust ? '0x BUST' : `${card.multiplier.toFixed(2)}x`}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TarotCard({ card, isFlipped, position, isActiveFlipping: _isActiveFlipping }: TarotCardProps) {
  const difficulty = useTarotStore((s) => s.difficulty);
  const dealId = useTarotStore((s) => s.dealId);
  const isMajor = position === 'middle' || card?.arcana === 'major';

  // Stagger delays for deal-in animation (Middle -> Left -> Right)
  const dealDelay = position === 'middle' ? 0 : position === 'left' ? 0.05 : 0.1;

  // Track which face is shown during the 3D flip (switch happens when edge-on at 90deg)
  const [showFront, setShowFront] = useState(isFlipped);

  useEffect(() => {
    if (isFlipped) {
      // Halfway through the 3D flip (at 240ms, when card is turned 90deg edge-on)
      const timer = setTimeout(() => {
        setShowFront(true);
      }, 240);
      return () => clearTimeout(timer);
    }
    // Immediately show face-down back on deal / reset
    setShowFront(false);
    return undefined;
  }, [isFlipped, dealId]);

  return (
    <div className="relative w-full aspect-[230/324] max-w-[230px] select-none [perspective:1200px]">
      <motion.div
        key={`deal-${dealId}`}
        className="w-full h-full relative"
        initial={dealId > 0 ? { y: 76, opacity: 0.2 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          duration: 1.5,
          delay: dealDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {/* 2. 3D FLIPPER (Crisp, fast and tactile 3D flip without overlap or bleed-through) */}
        {!showFront ? (
          <motion.div
            key="card-back"
            className="w-full h-full relative"
            animate={
              isFlipped
                ? { rotateY: 90, y: -16, scale: 1.05 }
                : { rotateY: 0, y: 0, scale: 1 }
            }
            transition={{
              duration: 0.24,
              ease: [0.38, 0, 0.7, 1],
            }}
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            <CardBackFace difficulty={difficulty} position={position} />
          </motion.div>
        ) : (
          card && (
            <motion.div
              key="card-front"
              className="w-full h-full relative"
              initial={{ rotateY: -90, y: -16, scale: 1.05 }}
              animate={{ rotateY: 0, y: 0, scale: 1 }}
              transition={{
                duration: 0.28,
                ease: [0.15, 0.85, 0.3, 1],
              }}
              style={{
                transformStyle: 'preserve-3d',
              }}
            >
              <CardFrontFace card={card} isMajor={isMajor} />
            </motion.div>
          )
        )}
      </motion.div>
    </div>
  );
}

function BustArtwork() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2" opacity="0.6" />
      {/* Broken Crossed Swords */}
      <line x1="25" y1="25" x2="75" y2="75" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
      <line x1="75" y1="25" x2="25" y2="75" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="50" r="14" fill="#450a0a" stroke="#ef4444" strokeWidth="2" />
      {/* Skull Icon */}
      <path
        d="M42 45 C42 38, 58 38, 58 45 C58 50, 56 52, 54 54 L54 58 L46 58 L46 54 C44 52, 42 50, 42 45 Z"
        fill="#fca5a5"
      />
      <circle cx="47" cy="46" r="1.5" fill="#450a0a" />
      <circle cx="53" cy="46" r="1.5" fill="#450a0a" />
    </svg>
  );
}

function MajorArtwork({ name }: { name: string }) {
  const lower = name.toLowerCase();

  if (lower.includes('sun')) {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <circle cx="50" cy="50" r="22" fill="url(#sunGoldGrad)" stroke="#fde047" strokeWidth="2" />
        {/* Radiating Sun Rays */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 360) / 12;
          return (
            <line
              key={i}
              x1="50"
              y1="20"
              x2="50"
              y2="10"
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${angle}, 50, 50)`}
            />
          );
        })}
        {/* Smiling Mystic Face */}
        <circle cx="43" cy="47" r="2" fill="#78350f" />
        <circle cx="57" cy="47" r="2" fill="#78350f" />
        <path d="M44 54 Q50 60 56 54" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
        <defs>
          <radialGradient id="sunGoldGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        </defs>
      </svg>
    );
  }

  if (lower.includes('moon')) {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          {/* Luminous Warm Golden-Yellow Moon Gradient */}
          <linearGradient id="moonYellowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf0" />
            <stop offset="20%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#facc15" />
            <stop offset="80%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>

          {/* Warm Celestial Moon Atmosphere Halo */}
          <radialGradient id="moonYellowHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
          </radialGradient>

          {/* Golden Starlight Gradient */}
          <radialGradient id="goldStarAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="60%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>

        {/* Soft Warm Outer Lunar Atmosphere Halo */}
        <circle cx="50" cy="50" r="46" fill="url(#moonYellowHalo)" />

        {/* Delicate Golden Orbital Starlight Ring */}
        <ellipse cx="50" cy="50" rx="43" ry="17" fill="none" stroke="#fde047" strokeWidth="0.8" strokeDasharray="2.5 3" opacity="0.45" transform="rotate(-25 50 50)" />

        {/* Dark Full Moon Sphere (The Unlit Body with warm bronze hue) */}
        <circle cx="50" cy="50" r="36" fill="#1c1917" stroke="#78350f" strokeWidth="0.9" opacity="0.85" />

        {/* Faint Lunar Maria / Dark Plains on Unlit Disc */}
        <path d="M 52 32 Q 62 28 68 36 Q 64 48 54 44 Z" fill="#292524" opacity="0.8" />
        <path d="M 54 52 Q 66 50 72 60 Q 64 72 52 66 Z" fill="#292524" opacity="0.8" />
        <circle cx="68" cy="46" r="3" fill="#292524" opacity="0.7" />
        <circle cx="60" cy="74" r="3.5" fill="#292524" opacity="0.7" />

        {/* The Radiant Yellow Crescent Moon (Illuminated Body) */}
        <path
          d="M 50 14 A 36 36 0 0 0 50 86 C 60 72 60 28 50 14 Z"
          fill="url(#moonYellowGrad)"
          stroke="#fef9c3"
          strokeWidth="1.2"
        />

        {/* Warm Golden Lunar Craters on the Crescent */}
        <ellipse cx="36" cy="30" rx="4" ry="5" fill="#ca8a04" fillOpacity="0.4" stroke="#fef08a" strokeWidth="0.7" />
        <ellipse cx="35.5" cy="29.5" rx="2" ry="2.5" fill="#92400e" fillOpacity="0.35" />

        <ellipse cx="32" cy="62" rx="4.5" ry="6" fill="#ca8a04" fillOpacity="0.4" stroke="#fef08a" strokeWidth="0.7" />
        <ellipse cx="31" cy="61.5" rx="2.2" ry="3" fill="#92400e" fillOpacity="0.35" />

        <circle cx="42" cy="74" r="2.5" fill="#ca8a04" fillOpacity="0.45" stroke="#fef08a" strokeWidth="0.6" />
        <circle cx="27" cy="46" r="2.8" fill="#ca8a04" fillOpacity="0.4" stroke="#fef08a" strokeWidth="0.6" />

        {/* Serene Mystic Moon Profile Face (Warm Mahogany Outline & Golden Blush) */}
        <path d="M 38 43 Q 43 47 48 43" fill="none" stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="41" y1="45" x2="40" y2="47.5" stroke="#451a03" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="45" y1="45" x2="46" y2="47.5" stroke="#451a03" strokeWidth="0.9" strokeLinecap="round" />
        <ellipse cx="36" cy="52" rx="3.5" ry="2" fill="#fde047" opacity="0.6" />
        <path d="M 40 55 Q 44 58 48 55" fill="none" stroke="#451a03" strokeWidth="1.3" strokeLinecap="round" />

        {/* Radiant 8-Pointed Golden North Star */}
        <g transform="translate(73, 26)">
          <polygon points="0,-10 2.5,-3 10,0 2.5,3 0,10 -2.5,3 -10,0 -2.5,-3" fill="url(#goldStarAura)" stroke="#fef08a" strokeWidth="0.5" />
          <circle cx="0" cy="0" r="1.8" fill="#ffffff" />
        </g>

        {/* Mystic Golden 4-Pointed Star (Bottom-Right) */}
        <g transform="translate(70, 70)">
          <polygon points="0,-7 1.8,-1.8 7,0 1.8,1.8 0,7 -1.8,1.8 -7,0 -1.8,-1.8" fill="#fde047" stroke="#fef08a" strokeWidth="0.5" />
          <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
        </g>

        {/* Distant Golden Starlet */}
        <polygon points="83,48 84,49.5 86,50 84,50.5 83,52 82,50.5 80,50 82,49.5" fill="#fde047" opacity="0.85" />

        {/* Traditional Tarot Dewdrop Sparks (Yods) */}
        <polygon points="56,38 57,40.5 59,41.5 57,42.5 56,45 55,42.5 53,41.5 55,40.5" fill="#fde047" opacity="0.85" />
        <polygon points="62,64 63,66 65,67 63,68 62,70 61,68 59,67 61,66" fill="#fde047" opacity="0.8" />
      </svg>
    );
  }

  if (lower.includes('star')) {
    return (
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <polygon
          points="50,12 55,38 78,35 60,50 72,75 50,60 28,75 40,50 22,35 45,38"
          fill="#facc15"
          stroke="#fef08a"
          strokeWidth="1.5"
        />
        <circle cx="50" cy="50" r="5" fill="#ffffff" />
      </svg>
    );
  }

  // Default Major Arcana Symbol (Cosmic Eye / Sacred Geometry)
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <polygon points="50,15 82,75 18,75" fill="none" stroke="#fbbf24" strokeWidth="2" />
      <polygon points="50,85 82,25 18,25" fill="none" stroke="#d97706" strokeWidth="1.5" opacity="0.8" />
      <circle cx="50" cy="50" r="16" fill="#d97706" stroke="#fde047" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="6" fill="#fbbf24" />
    </svg>
  );
}

function MinorArtwork({ suit }: { suit: MinorSuit }) {
  switch (suit) {
    case 'swords':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <line x1="50" y1="15" x2="50" y2="75" stroke="#93c5fd" strokeWidth="4" strokeLinecap="round" />
          <polygon points="50,10 44,22 56,22" fill="#bfdbfe" />
          <line x1="34" y1="65" x2="66" y2="65" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" />
          <circle cx="50" cy="82" r="4" fill="#3b82f6" />
        </svg>
      );
    case 'cups':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path
            d="M32 25 L68 25 C68 55, 60 62, 53 65 L53 80 L62 82 L62 86 L38 86 L38 82 L47 80 L47 65 C40 62, 32 55, 32 25 Z"
            fill="#a78bfa"
            stroke="#ddd6fe"
            strokeWidth="1.5"
          />
          <circle cx="50" cy="40" r="6" fill="#c084fc" />
        </svg>
      );
    case 'wands':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <line x1="30" y1="80" x2="70" y2="20" stroke="#f87171" strokeWidth="5" strokeLinecap="round" />
          <polygon points="68,16 78,22 72,30" fill="#fca5a5" />
          <circle cx="45" cy="55" r="3" fill="#fef08a" />
          <circle cx="55" cy="42" r="3" fill="#fef08a" />
        </svg>
      );
    case 'pentacles':
    default:
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="34" fill="#065f46" stroke="#34d399" strokeWidth="3" />
          <polygon
            points="50,22 58,42 80,42 62,56 68,76 50,64 32,76 38,56 20,42 42,42"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="2"
          />
          <circle cx="50" cy="50" r="6" fill="#34d399" />
        </svg>
      );
  }
}
