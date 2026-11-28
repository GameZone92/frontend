import type { GameTheme } from '../core';

/** Bingo frame theme. Override any `--g-*` token here to re-skin the game. */
export const BINGO_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
};

/**
 * Everything a skin can hook into in Bingo. Slots render through `<GameAsset>`
 * (the built-in drawing is the fallback); tokens are CSS variables.
 */
export const BINGO_SKIN_HOOKS = {
  slots: [
    'bingo-ball', // drawn ball in the tube and the fair view: round art, number drawn on top; data: { number, tone }
    'bingo-daub', // mark over a daubed cell, square art filling the cell, number drawn on top; data: { number }
    'bingo-free', // free centre square, square art ~60% of the cell
  ],
  tokens: [
    '--g-bingo-card-bg', // fill of a card (default var(--g-surface))
    '--g-bingo-card-border', // hairline around a card (default none)
    '--g-bingo-cell', // fill of an unmarked cell (default var(--g-surface-3))
    '--g-bingo-daub', // fill of a daubed cell (default var(--g-success))
    '--g-bingo-daub-fg', // number on a daubed cell (default var(--g-success-fg))
    '--g-bingo-free', // fill of the free centre square (default var(--g-gold))
    '--g-bingo-free-fg', // star on the free square (default var(--g-gold-fg))
    '--g-bingo-win-ring', // ring, multiplier and tiles of a winning card (default a lighter --g-primary)
    '--g-bingo-win-fg', // number on a winning tile (default var(--g-fg))
    '--g-bingo-ball-fg', // number on non-gold balls (default per tone)
    '--g-bingo-well-ring', // ring around the latest ball (default none)
    '--g-bingo-tray-bg', // background of the card plate (any CSS background image / gradient)
    '--g-bingo-tube-bg', // background of the ball tube (any CSS background image / gradient)
  ],
} as const;
