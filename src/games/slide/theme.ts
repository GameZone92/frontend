import type { GameTheme } from '../core';

/** Slide frame theme matching platform success green & dark carbon look. */
export const SLIDE_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
  '--g-accent-rgb': '91, 231, 136',
};

export const SLIDE_SKIN_HOOKS = {
  slots: [
    'slide-card: individual multiplier card on the tape',
    'slide-pointer: the center top and bottom arrows and alignment laser',
  ],
  tokens: [
    '--g-slide-track: background of the sliding carousel',
    '--g-slide-green: Stake neon green accent',
    '--g-slide-purple: purple tier accent',
    '--g-slide-gold: gold tier accent',
  ],
} as const;
