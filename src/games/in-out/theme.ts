import type { GameTheme } from '../core';

export const IN_OUT_THEME: GameTheme = {
  '--g-accent': 'oklch(0.75 0.17 195)', // Cyan accent matching IN zone
};

export const IN_OUT_SKIN_HOOKS = {
  slots: [
    'in-out-pad-in',
    'in-out-pad-out',
    'card-back',
    'card-suit-spades',
    'card-suit-hearts',
    'card-suit-diamonds',
    'card-suit-clubs',
    'card-court-J',
    'card-court-Q',
    'card-court-K',
    'card-face-<rank>-<suit>',
  ],
  tokens: [
    '--g-card-paper',
    '--g-card-ink',
    '--g-card-red',
    '--g-card-edge',
    '--g-card-font',
    '--g-card-back-shade',
    '--g-tex-card-face',
    '--g-tex-card-back',
    '--g-tex-felt',
  ],
} as const;
