import type { GameTheme } from '../core';

export const DRAGON_TOWER_THEME: GameTheme = {
  '--g-accent': 'var(--g-success, oklch(0.83 0.18 151))',
  '--g-accent-soft': 'color-mix(in oklab, var(--g-success) 15%, transparent)',
  '--g-stage': '#202323',
  '--g-tower-safe': '#00e701',
  '--g-tower-danger': '#ef4444',
  '--g-tower-active': '#00e701',
};
