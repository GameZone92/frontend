import type { GameTheme } from '../core';

/** Dice frame theme. Override any `--g-*` token here to re-skin the game. */
export const DICE_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
};

/**
 * Everything a skin can hook into in Dice (also documented in README.md).
 * Asset slots render through `<GameAsset>`; tokens are CSS variables with the
 * current look as their default.
 */
export const DICE_SKIN_HOOKS = {
  slots: [
    'dice-handle: the target grip on the track. Vertical art, about 24 x 44 px, centred on the target; data { pct }',
    'die-face-1 … die-face-6: art shown on a die face (replaces the pips); square, data { value }',
  ],
  tokens: [
    '--g-dice-handle: base colour of the handle',
    '--g-dice-handle-hi: top colour of the handle gradient (glossy finish only)',
    '--g-dice-handle-lo: bottom colour of the handle gradient (glossy finish only)',
    '--g-dice-handle-grip: colour of the three grip lines on the handle',
  ],
} as const;
