import type { GameTheme } from '../core';

/** Limbo frame theme. Override any `--g-*` token here to re-skin the game. */
export const LIMBO_THEME: GameTheme = {
  '--g-accent': 'var(--g-violet)',
};

/**
 * Everything a skin can hook into in Limbo (also documented in README.md).
 * Asset slots render through `<GameAsset>`; tokens are CSS variables with the
 * current look as their default.
 */
export const LIMBO_SKIN_HOOKS = {
  slots: [
    'limbo-orb: replaces the whole orb (bezel, groove, dome); square, fills the orb box (about 264 px), the multiplier text stays on top; data { tone: idle|rolling|win|loss, color }',
    'limbo-marker: the marker that lands on the gauge after a roll; square, about 20 px, centred on the rolled value; data { color }',
    'limbo-handle: the target grip on the gauge; vertical, about 20 x 36 px, centred on the target; data { pct }',
  ],
  tokens: [
    '--g-limbo-handle: base colour of the target handle',
    '--g-limbo-handle-hi: top colour of the handle gradient (glossy finish only)',
    '--g-limbo-handle-lo: bottom colour of the handle gradient (glossy finish only)',
    '--g-limbo-handle-grip: colour of the grip lines',
    '--g-limbo-marker: colour of the result ball on the gauge (default silver, a mix of --g-fg and --g-muted)',
  ],
} as const;
