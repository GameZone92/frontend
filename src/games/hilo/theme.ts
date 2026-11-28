import type { GameTheme } from '../core';

/** Hi-Lo frame theme. Override any `--g-*` token here to re-skin the game. */
export const HILO_THEME: GameTheme = {
  '--g-accent': 'var(--g-violet)',
};

/**
 * Skin hooks: asset slots and variables a skin can use to restyle this game.
 * The card slots (`card-back`, `card-suit-*`, `card-court-*`, `card-face-<rank>-<suit>`) are shared (see core/ui/PlayingCard.tsx).
 */
export const HILO_SKIN_HOOKS = {
  slots: ['hilo-deck', 'hilo-higher', 'hilo-lower', 'hilo-skip', 'game-logo-hilo', 'card-back', 'card-suit-spades', 'card-suit-hearts', 'card-suit-diamonds', 'card-suit-clubs', 'card-court-J', 'card-court-Q', 'card-court-K', 'card-face-<rank>-<suit>'],
  tokens: ['--g-card-paper', '--g-card-ink', '--g-card-red', '--g-card-edge', '--g-card-font', '--g-card-back-shade', '--g-tex-card-face', '--g-tex-card-back', '--g-tex-felt', '--g-flip-mode', '--g-tilt'],
} as const;
