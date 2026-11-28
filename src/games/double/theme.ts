import type { GameTheme } from '../core';

/** Double frame theme. Override any `--g-*` token here to re-skin the game. */
export const DOUBLE_THEME: GameTheme = {
  '--g-accent': 'var(--g-danger)',
};

/** Everything a skin can hook into in Double (also documented in the README). */
export const DOUBLE_SKIN_HOOKS = {
  slots: [
    'double-tile-red: face art of a red carousel tile (image URL, element or component with data { number, size }); a square background layer (80 x 80 px) under the number',
    'double-tile-black: the same for black tiles',
    'double-tile-green: the same for the green tile (the default gem stays on top)',
    'double-pointer: the small pointer above / below the centre line, drawn at 12 x 10 px pointing DOWN (the bottom one is the same art rotated 180deg; component assets get data { flip })',
  ],
  tokens: [
    '--g-double-red / --g-double-black / --g-double-green: tile and pick-button colours (defaults --g-danger, a darkened --g-surface-3, --g-success)',
    '--g-double-red-fg / --g-double-black-fg / --g-double-green-fg: number and label colour on those tiles (defaults --g-fg, --g-fg, --g-success-fg)',
    '--g-perspective / --g-tilt: perspective and rotateX(16deg * tilt) of the carousel track (`none` / 0 = flat strip)',
    '--g-gold: pointer and centre line colour; --g-glow scales the line and winner halos',
    '--g-input: window background and its edge vignette; --g-surface-2 + --g-edge-scale: bezel around the window',
  ],
} as const;
