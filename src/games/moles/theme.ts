import type { GameTheme } from '../core';

/**
 * Moles frame theme. Inherits the platform's surface ladder, background,
 * and primary brand color so it matches the website theme seamlessly.
 */
export const MOLES_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
};
