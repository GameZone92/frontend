import type { GameTheme } from '../core';

/**
 * Fish Prawn Crab frame theme: the site's own stage and surfaces, its violet for
 * the accent (the countdown bar, the stakes on the board, the amount hint) and
 * the game's three colors. Override any `--g-*` token here to re-skin the game.
 */
export const FISH_PRAWN_CRAB_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  // Close enough that a die this small visibly narrows towards its far edges.
  '--g-perspective': '320px',
  '--g-fish-prawn-crab-red': '#FF4D5A',
  '--g-fish-prawn-crab-green': '#2FCB74',
  '--g-fish-prawn-crab-blue': '#3B9CFF',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 * `fish-prawn-crab-symbol-<symbol>` replaces one symbol on the dice, the board,
 * the players panel and the history.
 */
export const FISH_PRAWN_CRAB_SKIN_HOOKS = {
  slots: [
    'game-logo-fish-prawn-crab',
    'fish-prawn-crab-symbol-fish',
    'fish-prawn-crab-symbol-crab',
    'fish-prawn-crab-symbol-gourd',
    'fish-prawn-crab-symbol-deer',
    'fish-prawn-crab-symbol-prawn',
    'fish-prawn-crab-symbol-rooster',
  ],
  tokens: [
    '--g-fish-prawn-crab-red',
    '--g-fish-prawn-crab-green',
    '--g-fish-prawn-crab-blue',
    '--g-die',
    '--g-perspective',
  ],
} as const;
