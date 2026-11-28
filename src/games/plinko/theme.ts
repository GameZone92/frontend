import type { GameTheme } from '../core';

/** Plinko frame theme. Override any `--g-*` token here to re-skin the game. */
export const PLINKO_THEME: GameTheme = {
  '--g-accent': 'var(--g-pink)',
};

/**
 * DEFAULT canvas palette for the peg board. The canvas cannot use CSS variables
 * directly, so `PlinkoStage` reads the matching `--g-plinko-*` custom properties
 * (see `PLINKO_VARS` below / the README) through `useSkinVars` and falls back to
 * these values, re-drawing whenever the skin changes. Any CSS colour is accepted
 * in a token (hex, rgb, oklch, color-mix …); slot fills are lightened / darkened
 * to build bevels.
 */
export const PLINKO_COLORS = {
  font: 'avertastd, "Nunito Sans", ui-sans-serif, system-ui',
  /** Recessed board backdrop (vertical gradient) and its rails. */
  boardTop: '#171a2300',
  boardBottom: '#0b0d1200',
  boardStroke: 'rgba(255,255,255,0.0)',
  railLight: '#3a3f4d00',
  railDark: '#12141b00',
  /** Peg sphere ramp: highlight, body, shade. */
  peg: '#e3e8f0',
  pegHighlight: '#ffffff',
  pegShade: '#7d8699',
  pegShadow: 'rgba(0,0,0,0.5)',
  slots: {
    // success (muted) -> gold -> danger (hot): low payouts calm, high payouts hot
    low: { fill: '#2f7d5c', text: '#e9fff4' },
    mid: { fill: '#43d484', text: '#0b0e14' },
    high: { fill: '#f2c230', text: '#0b0e14' },
    mega: { fill: '#f0483f', text: '#fff4f2' },
  },
  slotShadow: 'rgba(0,0,0,0.45)',
  slotShine: 'rgba(255,255,255,0.24)',
  slotPulse: '#ffffff',
  ballTrail: '#ffb627',
  ballGlow: 'rgba(255,182,39,0.7)',
  ballGradient: ['#fff7d0', '#ffd66a', '#b86f00'] as const,
  ballHighlight: 'rgba(255,255,255,0.7)',
  ballShadow: 'rgba(0,0,0,0.4)',
  /** Strength (0 to 1) of the dark inner shadow along the top of the board. */
  recess: '0',
  /** Ink outline drawn around pegs, ball and buckets (width in px; 0 = none). */
  outline: '#1a1a1a',
  outlineWidth: '0',
} as const;

/** CSS variable → default, for every colour the canvas reads. */
export const PLINKO_VARS = {
  '--g-plinko-board': PLINKO_COLORS.boardTop,
  '--g-plinko-slab': "transparent",
  '--g-shadow': "none",
  '--g-plinko-board-bottom': PLINKO_COLORS.boardBottom,
  '--g-plinko-rim': PLINKO_COLORS.boardStroke,
  '--g-plinko-rail': PLINKO_COLORS.railLight,
  '--g-plinko-rail-dark': PLINKO_COLORS.railDark,
  '--g-plinko-peg': PLINKO_COLORS.peg,
  '--g-plinko-peg-highlight': PLINKO_COLORS.pegHighlight,
  '--g-plinko-peg-shade': PLINKO_COLORS.pegShade,
  '--g-plinko-peg-shadow': PLINKO_COLORS.pegShadow,
  '--g-plinko-slot-low': PLINKO_COLORS.slots.low.fill,
  '--g-plinko-slot-low-text': PLINKO_COLORS.slots.low.text,
  '--g-plinko-slot-mid': PLINKO_COLORS.slots.mid.fill,
  '--g-plinko-slot-mid-text': PLINKO_COLORS.slots.mid.text,
  '--g-plinko-slot-high': PLINKO_COLORS.slots.high.fill,
  '--g-plinko-slot-high-text': PLINKO_COLORS.slots.high.text,
  '--g-plinko-slot-mega': PLINKO_COLORS.slots.mega.fill,
  '--g-plinko-slot-mega-text': PLINKO_COLORS.slots.mega.text,
  '--g-plinko-slot-shine': PLINKO_COLORS.slotShine,
  '--g-plinko-slot-pulse': PLINKO_COLORS.slotPulse,
  '--g-plinko-ball': PLINKO_COLORS.ballGradient[1],
  '--g-plinko-ball-light': PLINKO_COLORS.ballGradient[0],
  '--g-plinko-ball-dark': PLINKO_COLORS.ballGradient[2],
  '--g-plinko-ball-glow': PLINKO_COLORS.ballGlow,
  '--g-plinko-ball-trail': PLINKO_COLORS.ballTrail,
  '--g-plinko-ball-highlight': PLINKO_COLORS.ballHighlight,
  '--g-plinko-ball-shadow': PLINKO_COLORS.ballShadow,
  '--g-plinko-recess': PLINKO_COLORS.recess,
  '--g-plinko-outline': PLINKO_COLORS.outline,
  '--g-plinko-outline-w': PLINKO_COLORS.outlineWidth,
  '--g-plinko-font': PLINKO_COLORS.font,
  '--g-finish': 'glossy',
} as const;

/** Everything a skin can hook into in Plinko (also documented in the README). */
export const PLINKO_SKIN_HOOKS = {
  slots: [
    'plinko-ball: image URL only (canvas). Square, ball centred and filling the box; drawn at 2 × ball radius (about 12 to 20 px) instead of the shaded sphere.',
    'plinko-peg: image URL only (canvas). Square, peg centred and filling the box; drawn at 2 × peg radius (about 5 to 8 px) for every peg.',
    'plinko-bucket: image URL only (canvas). Stretched over each multiplier bucket (roughly 36 × 36 px, wider on few rows); the multiplier label is drawn on top, so keep the middle clear.',
  ],
  tokens: [
    '--g-plinko-board / --g-plinko-board-bottom: board gradient top and bottom (a flat finish uses the top colour only)',
    '--g-plinko-rim: 1px stroke around the board',
    '--g-plinko-rail / --g-plinko-rail-dark: side rails (light edge to dark edge; flat finish: the light colour)',
    '--g-plinko-peg / -peg-highlight / -peg-shade: peg sphere ramp (flat finish: --g-plinko-peg solid)',
    '--g-plinko-peg-shadow: soft offset shadow under every peg',
    'The drop hole above the board is painted from the peg tokens (-peg / -peg-highlight / -peg-shade / -peg-shadow) and the outline tokens, so every skin gets a matching hole',
    '--g-plinko-slot-{low,mid,high,mega} (+ -text): bucket fill and label colour per payout tone (below 1x, below 2x, below 10x, 10x and up)',
    '--g-plinko-slot-shine: glossy strip on top of a bucket; --g-plinko-slot-pulse: flash colour when a ball lands',
    '--g-plinko-ball / -ball-light / -ball-dark: ball colour ramp (flat finish: --g-plinko-ball solid)',
    '--g-plinko-ball-glow / -ball-highlight / -ball-shadow / -ball-trail: glow, specular dot, contact shadow and trail colour',
    '--g-plinko-outline / --g-plinko-outline-w: ink outline (colour, px width, default 0) around pegs, ball and buckets',
    '--g-plinko-recess: strength 0 to 1 of the inner shadow along the top of the board (default 0.55)',
    '--g-plinko-font: canvas font family for the bucket labels',
    '--g-plinko-slab: colour of the extruded edge under the board frame',
    '--g-finish: flat draws solid shapes only (no gradients, highlights, bevels, glow or shadows)',
  ],
} as const;
