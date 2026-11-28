import type { GameTheme } from '../core';

/**
 * Ring of Fortune frame theme: the site's own stage and surfaces (see
 * core/styles/games.css), with the wheel colors set to match its SVG artwork.
 * Override any `--g-*` token here to re-skin
 * the game.
 */
export const COLOR_ORBIT_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  '--g-color-orbit-blue': '#99A4B0',
  '--g-color-orbit-pink': '#8F4BFF',
  '--g-color-orbit-gold': '#FF842E',
  '--g-color-orbit-pearl': '#24EE89',
};

/**
 * Skin hooks: asset slot and variables a skin can use to restyle this game.
 */
export const COLOR_ORBIT_SKIN_HOOKS = {
  slots: ['game-logo-color-orbit'],
  tokens: [
    '--g-color-orbit-blue',
    '--g-color-orbit-pink',
    '--g-color-orbit-gold',
    '--g-color-orbit-pearl',
  ],
} as const;
