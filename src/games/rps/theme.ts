import type { GameTheme } from '../core';

/** Rock Paper Scissors frame theme. Override any `--g-*` token here to re-skin the game. */
export const RPS_THEME: GameTheme = {
  // The bet-button violet, so the move buttons carry `--g-primary-fg` labels legibly.
  '--g-accent': 'var(--g-primary)',
};

/** Everything a skin can hook into in Rock Paper Scissors (also documented in the README). */
export const RPS_SKIN_HOOKS = {
  slots: [
    'rps-hand-rock | rps-hand-paper | rps-hand-scissors: hand art on cards and move buttons. Square art (e.g. 96x96), centred, drawn for the player; data { move, side: "player" | "opponent" }.',
    "card-back: the opponent's face-down card (shared with the card games).",
  ],
  tokens: [
    "--g-rps-player-hi / --g-rps-player-lo: light and shaded fill of the player's hand (default gold)",
    "--g-rps-opponent-hi / --g-rps-opponent-lo: the same for the opponent's hand (default fg / muted)",
    '--g-rps-hand-ink: the dark crease under the hand',
    '--g-rps-card: face colour of the hand cards (default --g-surface-2)',
    "--g-perspective sets the depth of the opponent card's turn-over (it always flips; --g-flip-mode is ignored); --g-depth-scale and --g-shadow scale the card lift and shadow",
  ],
} as const;
