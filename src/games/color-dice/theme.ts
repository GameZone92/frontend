import type { GameTheme } from '../core';

/**
 * Color Dice frame theme: the site's own stage and surfaces (see
 * core/styles/games.css; the machine is drawn in them), with its violet for the
 * accent (the prompt banner, the stakes on the board, the amount hint).
 * The six colors and the spark come from the site's palette too. Override any
 * `--g-*` token here to re-skin the game.
 */
export const COLOR_DICE_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  // Close enough that a die this small visibly narrows towards its far edges.
  '--g-perspective': '320px',
  '--g-color-dice-yellow': '#FFDF30',
  '--g-color-dice-white': '#ffffff',
  '--g-color-dice-pink': '#FF539D',
  '--g-color-dice-blue': '#0BA0FD',
  '--g-color-dice-orange': '#FF6C03',
  '--g-color-dice-green': '#5BE788',
  '--g-color-dice-spark': 'var(--g-gold)',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 * Dice faces draw a color panel; `color-dice-face-<color>`
 * replaces one panel (on the dice, the board and the history).
 */
export const COLOR_DICE_SKIN_HOOKS = {
  slots: [
    'game-logo-color-dice',
    'color-dice-face-yellow',
    'color-dice-face-white',
    'color-dice-face-pink',
    'color-dice-face-blue',
    'color-dice-face-orange',
    'color-dice-face-green',
  ],
  tokens: [
    '--g-color-dice-yellow',
    '--g-color-dice-white',
    '--g-color-dice-pink',
    '--g-color-dice-blue',
    '--g-color-dice-orange',
    '--g-color-dice-green',
    '--g-color-dice-spark',
    '--g-die',
    '--g-perspective',
  ],
} as const;
