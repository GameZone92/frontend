import type { GameTheme } from '../core';

/**
 * Bubble Shooter frame theme: the site's own stage and surfaces, with the
 * green of the bottom bubbles as the accent. Override any `--g-*` token here
 * to re-skin the game.
 */
export const BUBBLE_SHOOTER_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
};

/**
 * Everything a skin can hook into in Bubble Shooter (also in README.md). The
 * images live in `assets.ts`; tokens are CSS variables with the current look
 * as their default (see `skin.css`).
 */
export const BUBBLE_SHOOTER_SKIN_HOOKS = {
  tokens: [
    '--g-bs-well: the dark shaft between the walls the bubbles sit in',
    '--g-bs-reach: glow of a hovered bubble the croc can chop',
  ],
} as const;
