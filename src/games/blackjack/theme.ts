import type { GameTheme } from '../core';

/** Blackjack frame theme. Override any `--g-*` token here to re-skin the game. */
export const BLACKJACK_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 * The card slots (`card-back`, `card-suit-*`, `card-court-*`, `card-face-<rank>-<suit>`) are shared (see core/ui/PlayingCard.tsx).
 */
export const BLACKJACK_SKIN_HOOKS = {
  slots: ['blackjack-shoe', 'blackjack-bet-circle', 'chip', 'game-logo-blackjack', 'card-back', 'card-suit-spades', 'card-suit-hearts', 'card-suit-diamonds', 'card-suit-clubs', 'card-court-J', 'card-court-Q', 'card-court-K', 'card-face-<rank>-<suit>'],
  tokens: ['--g-card-paper', '--g-card-ink', '--g-card-red', '--g-card-edge', '--g-card-font', '--g-card-back-shade', '--g-tex-card-face', '--g-tex-card-back', '--g-tex-felt', '--g-flip-mode', '--g-tilt'],
} as const;
