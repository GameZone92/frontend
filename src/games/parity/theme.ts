import type { GameTheme } from '../core';

export const PARITY_THEME: GameTheme = {
  '--g-accent': '#8b5cf6',
  '--g-parity-green': '#10b981',
  '--g-parity-red': '#ef4444',
  '--g-parity-violet': '#8b5cf6',
};

export const PARITY_SKIN_HOOKS = {
  slots: ['game-logo-parity'],
  tokens: [
    '--g-parity-green',
    '--g-parity-red',
    '--g-parity-violet',
  ],
} as const;

