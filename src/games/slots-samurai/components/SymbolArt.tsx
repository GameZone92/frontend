import { memo, type ReactNode } from 'react';
import { SYMBOLS, type SymbolId } from '../engine/symbols';
import { CLIPPED, ICON_FILE, iconOf, type SymbolIcon } from './symbolIcons';

/**
 * Slots Samurai symbol art on a 100 × 100 canvas.
 *
 * Symbols are painted icons from `src/assets/games/slots-samurai/images/symbols/`
 * (see symbolIcons.ts); a symbol without an icon file is drawn as vector art.
 *
 * <SymbolDefs/> holds the shared gradients, clip paths and filters and must be
 * mounted wherever symbols are drawn; <SymbolSprite/> holds every symbol as a
 * <symbol> (the source the reel images are pre-rendered from).
 */

const O = '#14212b'; // outline
const C = {
  red: '#d8352a',
  gold: '#f2b632',
  goldDark: '#c48612',
  blue: '#2f6fe0',
  blueDark: '#1d48a6',
  yellow: '#f5c542',
  orange: '#ef7d22',
  skin: '#f4c7a1',
  steel: '#e6edf2',
  slate: '#263744',
  ivory: '#f6efdc',
};

/** Shared gradients, clip paths and filters. */
export const SymbolDefs = memo(function SymbolDefs() {
  return (
    <svg className="ss-symbol-defs" aria-hidden width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <radialGradient id="ss-sun" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="1" stopColor="#e8442a" />
        </radialGradient>
        {/* Icons cut off below a line (the katana's loose glow under the blade). */}
        {CLIPPED.map(({ id, bottom }) => (
          <clipPath key={id} id={`ss-clip-${id}`}>
            <rect x="-10" y="-10" width="120" height={bottom + 10} />
          </clipPath>
        ))}
        {/* Swaps the red and blue channels: the red samurai icon becomes the Blue Samurai. */}
        <filter id="ss-tint-blue" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 1 0 0  0 1 0 0 0  1 0 0 0 0  0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
  );
});

const FILTER_OF = { 'swap-red-blue': 'ss-tint-blue' } as const;

/** A painted icon, scaled about the cell centre (clipped / recoloured as its frame says). */
function Icon({ id, icon }: { id: SymbolId; icon: SymbolIcon }) {
  const { src, frame, recolor } = icon;
  const size = 100 * frame.scale;
  const offset = (100 - size) / 2;
  return (
    <image
      href={src}
      x={offset}
      y={offset + frame.dy}
      width={size}
      height={size}
      preserveAspectRatio="xMidYMid meet"
      clipPath={frame.clipBottom !== undefined ? `url(#ss-clip-${id})` : undefined}
      filter={recolor ? `url(#${FILTER_OF[recolor]})` : undefined}
    />
  );
}

// ── Vector art, for symbols without an icon file ────────────────────────────

const stroke = { stroke: O, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** The Blue Samurai: helmet with a crescent crest, face, mask and shoulders. */
function BlueSamurai() {
  return (
    <g>
      <path d="M12 100 Q14 85 30 83 H70 Q86 85 88 100 Z" fill={C.blue} {...stroke} />
      <path d="M20 92 H80" stroke={C.gold} strokeWidth="2.5" />
      <path d="M17 58 Q50 50 83 58 L89 78 Q50 70 11 78 Z" fill={C.blueDark} {...stroke} />
      <path d="M15 68 Q50 60 85 68" stroke={C.gold} strokeWidth="2" fill="none" />
      <path d="M22 50 L8 43 L12 60 L26 60 Z" fill={C.blue} {...stroke} />
      <path d="M78 50 L92 43 L88 60 L74 60 Z" fill={C.blue} {...stroke} />
      <path d="M32 50 H68 V66 Q68 80 50 82 Q32 80 32 66 Z" fill={C.skin} {...stroke} />
      <path d="M36.5 56 L45.5 59" stroke={O} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M63.5 56 L54.5 59" stroke={O} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="42" cy="62.5" r="2.7" fill={O} />
      <circle cx="58" cy="62.5" r="2.7" fill={O} />
      <path d="M34 68 Q50 63.5 66 68 L64 76 Q50 87 36 76 Z" fill={C.ivory} {...stroke} />
      <path d="M38.5 70.5 Q44 67.5 50 70.5 Q56 67.5 61.5 70.5" stroke="#7d8ea6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M44.5 76.5 H55.5" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 50 Q24 19 50 17 Q76 19 76 50 Z" fill={C.blue} {...stroke} />
      <path d="M50 18 V48 M38 21 Q35 34 35 48 M62 21 Q65 34 65 48" stroke={C.blueDark} strokeWidth="2.2" fill="none" />
      <path d="M19 47.5 H81 Q83 54 77 55.5 H23 Q17 54 19 47.5 Z" fill={C.gold} {...stroke} />
      <path d="M22 9 Q50 37 78 9 Q50 27 22 9 Z" fill={C.steel} {...stroke} strokeWidth={2.5} />
      <circle cx="50" cy="29" r="4.5" fill={C.gold} {...stroke} strokeWidth={2.2} />
    </g>
  );
}

function Mask() {
  return (
    <g>
      <path d="M29 31 Q15 15 22 2 Q29 17 40 24 Z" fill={C.ivory} {...stroke} strokeWidth={2.6} />
      <path d="M71 31 Q85 15 78 2 Q71 17 60 24 Z" fill={C.ivory} {...stroke} strokeWidth={2.6} />
      <path d="M50 13 Q79 13 81 44 Q81 71 67 85 Q58 95 50 95 Q42 95 33 85 Q19 71 19 44 Q21 13 50 13 Z" fill={C.gold} {...stroke} />
      <path d="M30 22 Q50 14 70 22 Q60 20 50 21 Q40 20 30 22 Z" fill="#ffd772" />
      <path d="M26 41 Q36 31 47 41 L45 45.5 Q36 38 29 44.5 Z" fill={C.red} {...stroke} strokeWidth={2.2} />
      <path d="M74 41 Q64 31 53 41 L55 45.5 Q64 38 71 44.5 Z" fill={C.red} {...stroke} strokeWidth={2.2} />
      <path d="M30 48.5 Q38 43.5 45 49.5 Q38 53.5 30 48.5 Z" fill="#ffffff" {...stroke} strokeWidth={2} />
      <path d="M70 48.5 Q62 43.5 55 49.5 Q62 53.5 70 48.5 Z" fill="#ffffff" {...stroke} strokeWidth={2} />
      <circle cx="39" cy="48.8" r="2.3" fill={C.red} />
      <circle cx="61" cy="48.8" r="2.3" fill={C.red} />
      <path d="M50 51 Q46 60 43.5 63 Q50 67 56.5 63 Q54 60 50 51 Z" fill={C.goldDark} {...stroke} strokeWidth={2} />
      <path d="M31 70 Q50 63 69 70 Q67 81 50 83.5 Q33 81 31 70 Z" fill="#5a0d12" {...stroke} strokeWidth={2.6} />
      <path d="M34.5 70.8 Q50 66.5 65.5 70.8 L64.6 74 Q50 70 35.4 74 Z" fill="#ffffff" />
      <path d="M37.5 72.5 L40 79.5 L42.5 72.5 Z M57.5 72.5 L60 79.5 L62.5 72.5 Z" fill="#ffffff" />
      <path d="M23 58 Q28 64 26 72 M77 58 Q72 64 74 72" stroke={C.red} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Ribbon({ y, text, fill, color, size = 15 }: { y: number; text: string; fill: string; color: string; size?: number }) {
  return (
    <g>
      <path d={`M3 ${y} L97 ${y} L91 ${y + 10.5} L97 ${y + 21} L3 ${y + 21} L9 ${y + 10.5} Z`} fill={fill} {...stroke} strokeWidth={2.6} />
      <text
        x="50"
        y={y + 15.6}
        textAnchor="middle"
        fontFamily="'Nunito Sans', 'Arial Black', 'Segoe UI', system-ui, sans-serif"
        fontWeight="900"
        fontSize={size}
        letterSpacing="1"
        fill={color}
      >
        {text}
      </text>
    </g>
  );
}

function Rays({ count, inner, outer, cy = 50, colors }: { count: number; inner: number; outer: number; cy?: number; colors: string[] }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = (Math.PI * 2 * i) / count;
        const w = Math.PI / count;
        const p = (r: number, d: number) => `${(50 + Math.cos(a + d) * r).toFixed(1)} ${(cy + Math.sin(a + d) * r).toFixed(1)}`;
        return <path key={i} d={`M${p(inner, -w * 0.35)} L${p(outer, -w * 0.55)} L${p(outer, w * 0.55)} L${p(inner, w * 0.35)} Z`} fill={colors[i % colors.length]} />;
      })}
    </>
  );
}

function Scatter() {
  return (
    <g>
      <g className="ss-rays">
        <Rays count={12} inner={24} outer={49} cy={43} colors={[C.orange, C.yellow]} />
      </g>
      <circle cx="50" cy="43" r="25" fill="url(#ss-sun)" {...stroke} />
      <path d="M11 28 Q50 19 89 28 L87 35 Q50 27 13 35 Z" fill={O} />
      <rect x="19" y="35" width="62" height="5.5" fill={C.red} stroke={O} strokeWidth="2.2" />
      <rect x="23" y="46" width="54" height="4.5" fill={C.red} stroke={O} strokeWidth="2.2" />
      <rect x="29" y="35" width="7" height="34" fill={C.red} stroke={O} strokeWidth="2.2" />
      <rect x="64" y="35" width="7" height="34" fill={C.red} stroke={O} strokeWidth="2.2" />
      <Ribbon y={68} text="SCATTER" fill={C.red} color="#ffffff" size={14} />
    </g>
  );
}

/** Last resort for a symbol whose icon file is missing: a plain named badge. */
function NameBadge({ id }: { id: SymbolId }) {
  const name = SYMBOLS[id].name;
  return (
    <g>
      <circle cx="50" cy="50" r="40" fill={C.slate} stroke={C.gold} strokeWidth="4" />
      <text
        x="50"
        y="50"
        dominantBaseline="central"
        textAnchor="middle"
        fontFamily="'Nunito Sans', 'Arial Black', 'Segoe UI', system-ui, sans-serif"
        fontWeight="900"
        fontSize={name.length > 3 ? 13 : 34}
        fill="#ffffff"
      >
        {name.length > 3 ? name.split(' ').pop() : name}
      </text>
    </g>
  );
}

const VECTOR: Partial<Record<SymbolId, () => ReactNode>> = {
  BLUE_SAMURAI: () => <BlueSamurai />,
  MASK: () => <Mask />,
  SCATTER: () => <Scatter />,
};

/** The art of one symbol: its icon (own or recoloured), else its vector art. */
function art(id: SymbolId): ReactNode {
  const icon = iconOf(id);
  if (icon) return <Icon id={id} icon={icon} />;
  return VECTOR[id]?.() ?? <NameBadge id={id} />;
}

const SYMBOL_ORDER = Object.keys(ICON_FILE) as SymbolId[];

/**
 * Every symbol once, as `<symbol id="ss-sym-…">`, so a spinning reel can draw a
 * passing symbol with a cheap `<use href="#ss-sym-…">` instead of a full copy of
 * its art. Mount next to <SymbolDefs/> wherever reels spin.
 */
export const SymbolSprite = memo(function SymbolSprite() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        {SYMBOL_ORDER.map((id) => (
          <symbol key={id} id={`ss-sym-${id}`} viewBox="0 0 100 100" overflow="visible">
            {art(id)}
          </symbol>
        ))}
      </defs>
    </svg>
  );
});

export const SymbolArt = memo(function SymbolArt({ id, className }: { id: SymbolId; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false" overflow="visible">
      {art(id)}
    </svg>
  );
});
