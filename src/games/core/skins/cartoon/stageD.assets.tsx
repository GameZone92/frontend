/**
 * Cartoon art for Coin Flip, Double, Plinko and Scratch Cards (stage D).
 *
 * Thick ink outlines, flat saturated fills. Register it from the cartoon skin:
 * `registerGameSkin('cartoon', { assets: { ...cartoonAssets, ...stageDAssets } })`.
 * Component assets receive `{ slot, className, style, data }`; the plinko art
 * are image URLs (data URIs) because that game draws on a canvas.
 */
import type { ReactNode } from 'react';

import type { GameAssetMap, GameAssetRenderProps } from '../../skin';

const INK = '#1a1a1a';

/** Wraps an SVG string into a `data:` image URL. */
const svgUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

// ---- coin faces (100 x 100, fill ~82% of the coin) -------------------------

/** HEADS: a smiling sun. */
function CoinSun({ className, style }: GameAssetRenderProps) {
  const rays = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      {rays.map((a) => (
        <path
          key={a}
          d="M50 6 58 24H42Z"
          transform={`rotate(${a} 50 50)`}
          fill="#ff8a1f"
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      ))}
      <circle cx="50" cy="50" r="27" fill="#ffd23f" stroke={INK} strokeWidth="5" />
      <ellipse cx="41" cy="45" rx="4.2" ry="5.6" fill={INK} />
      <ellipse cx="59" cy="45" rx="4.2" ry="5.6" fill={INK} />
      <circle cx="42.5" cy="43" r="1.5" fill="#fff" />
      <circle cx="60.5" cy="43" r="1.5" fill="#fff" />
      <path d="M38 56q12 14 24 0" fill="#fff" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="56" r="4.5" fill="#ff6b6b" opacity=".75" />
      <circle cx="67" cy="56" r="4.5" fill="#ff6b6b" opacity=".75" />
    </svg>
  );
}

/** TAILS: a happy star. */
function CoinStar({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <path
        d="m50 8 11.5 25.4 27.7 3-20.6 18.7 5.8 27.2L50 68.6 25.6 82.3l5.8-27.2L10.8 36.4l27.7-3z"
        fill="#ff5a8a"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="m50 18 7.5 17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      <ellipse cx="42" cy="50" rx="3.6" ry="4.8" fill={INK} />
      <ellipse cx="58" cy="50" rx="3.6" ry="4.8" fill={INK} />
      <circle cx="43.2" cy="48.4" r="1.3" fill="#fff" />
      <circle cx="59.2" cy="48.4" r="1.3" fill="#fff" />
      <path d="M43 59q7 8 14 0" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}

// ---- Double pointer (12 x 8, points down) ----------------------------------

function CartoonPointer({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 12 9" className={className} style={style} aria-hidden>
      <path d="M1.2 1h9.6L6 8z" fill="#ffc400" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

// ---- Scratch symbols (64 x 64) ---------------------------------------------

const S = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

function Sym({ children, className, style }: Pick<GameAssetRenderProps, 'className' | 'style'> & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      {children}
    </svg>
  );
}

const Cherry = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="M22 44C22 28 32 16 46 8M42 46C42 32 44 20 46 8" fill="none" {...S} />
    <path d="M46 8c8-2 12 2 14 8-8 2-13 0-14-8z" fill="#2ecc71" {...S} strokeWidth={3} />
    <circle cx="21" cy="46" r="12" fill="#ff3b4e" {...S} />
    <circle cx="43" cy="48" r="12" fill="#ff3b4e" {...S} />
    <path d="M15 42q2-4 6-4M37 44q2-4 6-4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </Sym>
);

const Lemon = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path
      d="M8 34C8 22 20 12 34 14c8-6 18-2 20 6 6 4 4 14-2 18-6 10-18 14-30 10C14 46 8 42 8 34z"
      fill="#ffe14d"
      {...S}
    />
    <path d="M18 30c2-6 8-9 14-9" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="28" cy="38" r="2.2" fill={INK} />
    <circle cx="40" cy="38" r="2.2" fill={INK} />
    <path d="M30 44q5 4 10 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </Sym>
);

const Bell = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="M32 6v6" {...S} />
    <path d="M12 46c4-4 4-10 4-18 0-10 7-16 16-16s16 6 16 16c0 8 0 14 4 18z" fill="#ffc400" {...S} />
    <path d="M20 26c0-6 4-10 9-10" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="32" cy="54" r="6" fill="#ff8a1f" {...S} />
    <circle cx="27" cy="34" r="2.4" fill={INK} />
    <circle cx="37" cy="34" r="2.4" fill={INK} />
    <path d="M28 40q4 3 8 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </Sym>
);

const Star = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="m32 5 8.2 17.4 19 2.3-14 13 3.7 18.8L32 47.2 15.1 56.5l3.7-18.8-14-13 19-2.3z" fill="#4db8ff" {...S} />
    <path d="m32 13 4 9" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="27" cy="33" r="2.4" fill={INK} />
    <circle cx="37" cy="33" r="2.4" fill={INK} />
    <path d="M28 39q4 3.5 8 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </Sym>
);

const Gem = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="M16 10h32l12 16-28 30L4 26z" fill="#2ecc71" {...S} />
    <path d="M4 26h56M16 10l10 16 6 30M48 10 38 26l-6 30" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="m14 20 4-5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
  </Sym>
);

const Crown = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="M7 22l14 14 11-22 11 22 14-14-4 32H11z" fill="#ffc400" {...S} />
    <path d="M12 46h40" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    <circle cx="7" cy="20" r="4" fill="#ff5a8a" {...S} strokeWidth={3} />
    <circle cx="32" cy="12" r="4" fill="#ff5a8a" {...S} strokeWidth={3} />
    <circle cx="57" cy="20" r="4" fill="#ff5a8a" {...S} strokeWidth={3} />
    <circle cx="32" cy="37" r="3.6" fill="#9b5cff" stroke={INK} strokeWidth="2.5" />
  </Sym>
);

const Diamond = (p: GameAssetRenderProps) => (
  <Sym {...p}>
    <path d="M6 24 18 8h28l12 16-26 34z" fill="#ff6fb5" {...S} />
    <path d="M6 24h52M18 8l8 16 6 34M46 8l-8 16-6 34" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="m16 18 4-5" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
  </Sym>
);

// ---- Plinko (image URLs: the board is a canvas) ----------------------------

const PLINKO_BALL = svgUri(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='27' fill='#ffc400' stroke='${INK}' stroke-width='7'/><path d='M18 24q4-9 14-10' fill='none' stroke='#fff' stroke-width='6' stroke-linecap='round'/><circle cx='25' cy='36' r='3.4' fill='${INK}'/><circle cx='39' cy='36' r='3.4' fill='${INK}'/><path d='M26 44q6 6 12 0' fill='none' stroke='${INK}' stroke-width='4' stroke-linecap='round'/></svg>`,
);

const PLINKO_PEG = svgUri(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='26' fill='#ff5a36' stroke='${INK}' stroke-width='9'/><circle cx='23' cy='22' r='7' fill='#fff' opacity='.75'/></svg>`,
);

export const stageDAssets: Partial<GameAssetMap> = {
  // Coin Flip
  'coin-heads': CoinSun,
  'coin-tails': CoinStar,
  // Double
  'double-pointer': CartoonPointer,
  // Scratch (the foil is textured by --g-tex-foil in CSS)
  'scratch-symbol-cherry': Cherry,
  'scratch-symbol-lemon': Lemon,
  'scratch-symbol-bell': Bell,
  'scratch-symbol-star': Star,
  'scratch-symbol-gem': Gem,
  'scratch-symbol-crown': Crown,
  'scratch-symbol-diamond': Diamond,
  // Plinko
  'plinko-ball': PLINKO_BALL,
  'plinko-peg': PLINKO_PEG,
};
