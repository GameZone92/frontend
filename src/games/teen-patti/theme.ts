import type { GameTheme } from '../core';

/**
 * Teen Patti frame theme: the platform's purple for the accent (the countdown
 * bar, the amount hint, tie beads) and `--g-teen-patti-card-back` for the card
 * backs and the deck, shown at full strength. Override any `--g-*` token here to
 * re-skin the game.
 */
export const TEEN_PATTI_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
  '--g-teen-patti-card-back': '#6F00E8',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 * The game draws its own cards (components/TeenPattiCard.tsx) but honours the
 * shared card slots `card-back`, `card-suit-*` and `card-face-<rank>-<suit>`.
 * Dealt cards always turn over in 3D (`--g-flip-mode` is ignored), as the reveal is the deal.
 */
export const TEEN_PATTI_SKIN_HOOKS = {
  slots: ['game-logo-teen-patti', 'card-back', 'card-suit-spades', 'card-suit-hearts', 'card-suit-diamonds', 'card-suit-clubs', 'card-face-<rank>-<suit>'],
  tokens: ['--g-teen-patti-card-back', '--g-card-paper', '--g-card-ink', '--g-card-red', '--g-card-font', '--g-perspective'],
} as const;
