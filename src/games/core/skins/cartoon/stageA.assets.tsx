/**
 * Cartoon art for the "stage A" games: dice, limbo and wheel.
 *
 * Thick #1a1a1a outlines, flat saturated fills, two to four tones. Colours use
 * the palette tokens (`var(--g-*)`) so the art follows the active skin. Every
 * component gets `{ slot, className, style, data }`; see each game's README
 * ("Skin hooks") for the size and orientation convention of its slots.
 *
 * Register with: `registerGameSkin('cartoon', { assets: { ...existing, ...stageAAssets } })`.
 */
import type { GameAssetMap, GameAssetRenderProps } from '../../skin';

const INK = '#1a1a1a';

const svgBase = { 'aria-hidden': true, overflow: 'visible' } as const;

/* ------------------------------------------------------------------ dice */

type PipCell = [number, number];
const PIP_POS: Record<number, PipCell[]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

function makeDieFace(value: number) {
  return function CartoonDieFace({ className, style }: GameAssetRenderProps) {
    const cells = PIP_POS[value] ?? [];
    return (
      <svg viewBox="0 0 100 100" className={className} style={style} {...svgBase}>
        {cells.map(([r, c]) => {
          const x = 20 + c * 30;
          const y = 20 + r * 30;
          const big = value === 1;
          return (
            <g key={`${r}-${c}`}>
              <circle cx={x} cy={y} r={big ? 20 : 12} fill={value === 1 || value === 4 ? 'var(--g-danger)' : INK} stroke={INK} strokeWidth="4" />
              <circle cx={x - (big ? 7 : 4)} cy={y - (big ? 7 : 4)} r={big ? 4.5 : 3} fill="#fff" />
            </g>
          );
        })}
      </svg>
    );
  };
}

/** Target handle: a chunky white grip with three ridges. 24 x 44. */
function CartoonDiceHandle({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 24 44" className={className} style={style} {...svgBase}>
      <rect x="2" y="2" width="20" height="40" rx="8" fill="var(--g-gold)" stroke={INK} strokeWidth="3.5" />
      <path d="M8 13v18M12 13v18M16 13v18" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6.5 9q0-3 3-3" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* ----------------------------------------------------------------- limbo */

/** Whole orb: thick ring, tinted dome, glossy shine. Fills its box (square). */
function CartoonLimboOrb({ className, style, data }: GameAssetRenderProps) {
  const c = (data?.color as string | undefined) ?? 'var(--g-primary)';
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} {...svgBase}>
      <circle cx="50" cy="54" r="46" fill={INK} />
      <circle cx="50" cy="50" r="46" fill="var(--g-gold)" stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="50" r="38" fill={c} stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="50" r="33" fill="color-mix(in oklab, var(--g-surface) 78%, transparent)" />
      <path d="M18 40a34 34 0 0 1 20-20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="14" cy="52" r="3" fill="#fff" />
      <path d="m84 20 2 5 5 1-4 3 1 5-4-3-5 2 2-5-3-4 5 0z" fill="var(--g-pink)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Marker that lands on the gauge: a round blob in the roll colour. 20 x 20. */
function CartoonLimboMarker({ className, style, data }: GameAssetRenderProps) {
  const c = (data?.color as string | undefined) ?? 'var(--g-primary)';
  return (
    <svg viewBox="0 0 20 20" className={className} style={style} {...svgBase}>
      <circle cx="10" cy="10" r="8" fill={c} stroke={INK} strokeWidth="2.6" />
      <circle cx="7" cy="7" r="2" fill="#fff" />
    </svg>
  );
}

/** Target handle for the gauge. 20 x 36. */
function CartoonLimboHandle({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 20 36" className={className} style={style} {...svgBase}>
      <rect x="2" y="2" width="16" height="32" rx="7" fill="var(--g-gold)" stroke={INK} strokeWidth="3.2" />
      <path d="M7.5 11v14M12.5 11v14" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/* ----------------------------------------------------------------- wheel */

/** Pointer pointing DOWN, tip at the bottom centre, 40 x 54. */
function CartoonWheelPointer({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 40 54" className={className} style={style} {...svgBase}>
      <path d="M20 52 5 14Q4 6 12 6H28Q36 6 35 14z" fill="var(--g-primary)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="20" cy="14" r="7" fill="var(--g-gold)" stroke={INK} strokeWidth="3" />
      <circle cx="18" cy="12" r="2" fill="#fff" />
    </svg>
  );
}

/** Hub cap, 144 x 144. */
function CartoonWheelHub({ className, style }: GameAssetRenderProps) {
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 30 : 14;
    return `${(72 + Math.cos(a) * r).toFixed(1)},${(72 + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 144 144" className={className} style={style} {...svgBase}>
      <circle cx="72" cy="76" r="68" fill={INK} />
      <circle cx="72" cy="72" r="68" fill="var(--g-primary)" stroke={INK} strokeWidth="6" />
      <circle cx="72" cy="72" r="48" fill="var(--g-surface)" stroke={INK} strokeWidth="5" />
      <polygon points={star} fill="var(--g-gold)" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M30 52a46 46 0 0 1 22-22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/** Rim ring, 420 x 420, transparent middle (the segments show through). */
function CartoonWheelRim({ className, style }: GameAssetRenderProps) {
  const studs = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return (
      <circle
        key={i}
        cx={210 + Math.cos(a) * 197}
        cy={210 + Math.sin(a) * 197}
        r="5"
        fill={i % 2 === 0 ? 'var(--g-gold)' : '#fff'}
        stroke={INK}
        strokeWidth="2.4"
      />
    );
  });
  return (
    <svg viewBox="0 0 420 420" className={className} style={style} {...svgBase}>
      <circle cx="210" cy="210" r="197" fill="none" stroke={INK} strokeWidth="30" />
      <circle cx="210" cy="210" r="197" fill="none" stroke="var(--g-info)" strokeWidth="22" />
      <circle cx="210" cy="210" r="186" fill="none" stroke={INK} strokeWidth="4" />
      {studs}
    </svg>
  );
}

/** Bright face under the coloured ring: alternating cream wedges. 368 x 368; rotates with the wheel. */
function CartoonWheelFace({ className, style, data }: GameAssetRenderProps) {
  const n = Math.max(2, Number(data?.segments) || 10);
  const R = 184;
  const wedges = Array.from({ length: n }, (_, i) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const p = (a: number) => `${(R + Math.cos(a) * R).toFixed(1)} ${(R + Math.sin(a) * R).toFixed(1)}`;
    return (
      <path
        key={i}
        d={`M${R} ${R}L${p(a0)}A${R} ${R} 0 0 1 ${p(a1)}z`}
        fill={i % 2 === 0 ? 'var(--g-surface)' : 'var(--g-surface-2)'}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  });
  return (
    <svg viewBox="0 0 368 368" className={className} style={style} {...svgBase}>
      {wedges}
    </svg>
  );
}

/** Art for the dice, limbo and wheel slots (see each game's README). */
export const stageAAssets: Partial<GameAssetMap> = {
  // dice
  'dice-handle': CartoonDiceHandle,
  'die-face-1': makeDieFace(1),
  'die-face-2': makeDieFace(2),
  'die-face-3': makeDieFace(3),
  'die-face-4': makeDieFace(4),
  'die-face-5': makeDieFace(5),
  'die-face-6': makeDieFace(6),
  // limbo
  'limbo-orb': CartoonLimboOrb,
  'limbo-marker': CartoonLimboMarker,
  'limbo-handle': CartoonLimboHandle,
  // wheel
  'wheel-pointer': CartoonWheelPointer,
  'wheel-hub': CartoonWheelHub,
  'wheel-rim': CartoonWheelRim,
  'wheel-face': CartoonWheelFace,
};
