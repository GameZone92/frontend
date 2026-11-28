import type { GameTheme } from '../core';

/** Wheel frame theme. Override any `--g-*` token here to re-skin the game. */
export const WHEEL_THEME: GameTheme = {
  '--g-accent': 'var(--g-gold)',
};

const mix = (color: string, pct: number, base: 'black' | 'white') =>
  `color-mix(in oklab, ${color} ${pct}%, ${base})`;

/** `var(--g-wheel-<name>, <current value>)`: every colour is a skin token. */
const t = (name: string, fallback: string) => `var(--g-wheel-${name}, ${fallback})`;

/** Neutral "ink" (strokes, shadows) and "shine" (highlights) at `pct` opacity. */
export const wheelInk = (pct: number) =>
  `color-mix(in oklab, ${t('ink', 'black')} ${pct}%, transparent)`;
/** Same, scaled by the skin's gloss dial (1 = the default look). */
export const wheelInkGloss = (pct: number) =>
  `color-mix(in oklab, ${t('ink', 'black')} calc(${pct}% * var(--g-gloss)), transparent)`;
export const wheelShineGloss = (pct: number) =>
  `color-mix(in oklab, ${t('shine', 'white')} calc(${pct}% * var(--g-gloss)), transparent)`;
export const wheelShine = (pct: number) =>
  `color-mix(in oklab, ${t('shine', 'white')} ${pct}%, transparent)`;

const BRASS = t('brass', 'var(--g-gold)');

/**
 * Every colour the wheel draws, in one place. Each value is a CSS colour of the
 * form `var(--g-wheel-<token>, <current default>)`, so a skin changes any of
 * them by setting the token (see WHEEL_SKIN_HOOKS). The segment colours default
 * to theme tokens (so they follow the host palette); the steel hardware is
 * neutral metal and the brass pieces derive from `--g-gold`.
 * Used as CSS values (`style={{ fill }}` / `style={{ stopColor }}`).
 */
export const WHEEL_COLORS = {
  /** [even, odd] fills per multiplier band, drawn on the coloured ring. */
  slice: {
    zero: [
      t('slice-zero-a', 'color-mix(in oklab, var(--g-fg) 92%, transparent)'),
      t('slice-zero-b', 'color-mix(in oklab, var(--g-fg) 82%, transparent)'),
    ],
    low: [t('slice-low-a', 'var(--g-info)'), t('slice-low-b', mix('var(--g-info)', 88, 'black'))],
    mid: [t('slice-mid-a', 'var(--g-success)'), t('slice-mid-b', mix('var(--g-success)', 84, 'black'))],
    high: [t('slice-high-a', 'var(--g-gold)'), t('slice-high-b', mix('var(--g-gold)', 88, 'black'))],
    mega: [t('slice-mega-a', 'var(--g-danger)'), t('slice-mega-b', mix('var(--g-danger)', 88, 'black'))],
    /** Medium risk: the darker green used for the 2x slices. */
    deepMid: t('slice-deep-mid', mix('var(--g-success)', 72, 'black')),
  },
  /** Alternating wheel face behind the coloured ring. */
  interior: [t('interior-a', 'rgba(36, 42, 54, 0.95)'), t('interior-b', 'rgba(28, 32, 42, 0.95)')],
  steel: {
    hubBase: [t('hub-base-a', '#2a3144'), t('hub-base-b', '#0b0e16')],
    hubDome: [t('hub-dome-a', '#7b86a3'), t('hub-dome-b', '#363e55'), t('hub-dome-c', '#0f121b')],
    rim: [t('rim-a', '#8c95ab'), t('rim-b', '#3a4258'), t('rim-c', '#1b2030'), t('rim-d', '#4a536a')],
    side: [t('side-a', '#262c3d'), t('side-b', '#07080d')],
    /** Dark discs under the rim and behind the hub. */
    under: t('under', '#10131d'),
    well: t('well', '#0a0c13'),
    hubShadow: t('hub-shadow', '#05060b'),
  },
  brass: {
    base: BRASS,
    capHighlight: mix(BRASS, 35, 'white'),
    capShade: mix(BRASS, 40, 'black'),
    lightShade: mix(BRASS, 45, 'black'),
    pointerHighlight: mix(BRASS, 45, 'white'),
    pointerBack: [mix(BRASS, 90, 'black'), mix(BRASS, 45, 'black')],
  },
} as const;

/**
 * Everything a skin can hook into in the Wheel (also documented in README.md).
 * Asset slots render through `<GameAsset>`; tokens are CSS variables whose
 * defaults are the current look (see WHEEL_COLORS).
 */
export const WHEEL_SKIN_HOOKS = {
  slots: [
    'wheel-rim: full-size ring art drawn over the segments (replaces the steel rim, side, bezel and lights); square, centred on the wheel, 420 x 420 units (about 95% of the wheel box); the middle should be transparent; does not rotate',
    'wheel-hub: the centre cap (replaces base, dome and brass pin); square, 144 x 144 units, centred; does not rotate',
    'wheel-pointer: the marker at 12 o\'clock; art points DOWN with its tip at the bottom centre; 40 x 54 units, its top overhangs the rim; does not rotate',
    'wheel-face: art under the coloured ring (replaces the dark spokes); square, 368 x 368 units, centred; rotates with the wheel',
  ],
  tokens: [
    '--g-wheel-slice-zero-a / -b: the 0x slices (even / odd)',
    '--g-wheel-slice-low-a / -b: slices below 1.5x',
    '--g-wheel-slice-mid-a / -b: slices from 1.5x up to 3x',
    '--g-wheel-slice-high-a / -b: slices from 3x up to 10x',
    '--g-wheel-slice-mega-a / -b: slices of 10x and more',
    '--g-wheel-slice-deep-mid: the 2x slices in medium risk',
    '--g-wheel-interior-a / -b: alternating dark spokes behind the ring',
    '--g-wheel-hub-base-a / -b: hub base gradient (centre, edge)',
    '--g-wheel-hub-dome-a / -b / -c: hub dome gradient (highlight, mid, shade)',
    '--g-wheel-rim-a / -b / -c / -d: steel rim gradient stops',
    '--g-wheel-side-a / -b: wheel thickness gradient under the rim (top, bottom)',
    '--g-wheel-under: dark disc under the rim',
    '--g-wheel-well: dark disc behind the coloured ring',
    '--g-wheel-hub-shadow: shadow disc behind the hub',
    '--g-wheel-brass: the brass colour (rim lights, pointer, hub pin); default var(--g-gold)',
    '--g-wheel-ink: the neutral dark used for strokes and shadows (default black)',
    '--g-wheel-shine: the neutral light used for highlights (default white)',
    '--g-wheel-perspective: perspective distance of the tilted wheel (default 1100px); the tilt itself is --g-tilt',
  ],
} as const;
