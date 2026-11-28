import type { GameTheme } from '../core';

/**
 * Slots Samurai frame theme. Like the other games (e.g. Video Poker) it keeps the
 * platform's own colours for the frame, controls, footer, My Bets / Stats and
 * dialogs, and only sets the per-game accent. The machine on the stage (reel
 * frame, pill, overlays) reads the `--ss-*` tokens at the top of `skin.css`.
 */
export const SLOTS_SAMURAI_THEME: GameTheme = {
  '--g-accent': 'var(--g-gold)',
};

/** Everything a skin can hook into (also listed in README.md). */
export const SLOTS_SAMURAI_SKIN_HOOKS = {
  tokens: [
    '--ss-crimson: samurai red (ribbons)',
    '--ss-gold / --ss-gold-light: gold accents, wins, titles',
    '--ss-slate / --ss-slate-2 / --ss-slate-3: the reel frame and panels on the stage',
    '--ss-mist: light text on the reel frame',
    '--ss-night: the Free Spins tint',
    '--ss-leaf: drifting bamboo leaves',
  ],
} as const;
