import type { GameTheme } from '../core';

/**
 * Sic Bo frame theme: the site's own stage and surfaces, its violet for the
 * accent (the countdown bar, the stakes on the board, the amount hint), and the
 * board's two sides: small in green, big in red. Override any `--g-*` token
 * here to re-skin the game.
 */
export const SICBO_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  '--g-sicbo-small': '#22C55E',
  '--g-sicbo-big': '#F0284A',
  /** The red pips of the one and the four, as on traditional dice. */
  '--g-sicbo-pip-red': '#E5243B',
  /** The felt the dice land on in the shaker (its rim and knob are `--g-gold`). */
  '--g-sicbo-felt': '#6B1730',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 */
export const SICBO_SKIN_HOOKS = {
  slots: ['game-logo-sicbo'],
  tokens: ['--g-sicbo-small', '--g-sicbo-big', '--g-sicbo-pip-red', '--g-sicbo-felt', '--g-die'],
} as const;
