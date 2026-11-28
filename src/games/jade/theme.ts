import type { GameTheme } from '../core';

/**
 * Jade frame theme: the site's own stage and surfaces (see
 * core/styles/games.css), with its violet for the accent (buttons, focus).
 * Override any `--g-*` token here to re-skin the game.
 */
export const JADE_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
};
