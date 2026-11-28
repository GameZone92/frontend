import type { GameTheme } from '../core';

/** Keno frame theme. Override any `--g-*` token here to re-skin the game. */
export const KENO_THEME: GameTheme = {
  '--g-accent': 'var(--g-info)',
};

/**
 * Everything a skin can hook into in Keno. Slots render through `<GameAsset>`
 * (the built-in drawing is the fallback); tokens are CSS variables.
 */
export const KENO_SKIN_HOOKS = {
  slots: [
    'gem', // fallback for keno-hit (shared slot)
    'keno-ball', // marker on a drawn number: square art filling the cell, number drawn on top; data: { number }
    'keno-hit', // marker on a matched pick, square art ~52% of the cell, number below; data: { number }
    'keno-miss-mark', // mark over a pick that was not drawn, square art ~64% of the cell; data: { number }
  ],
  tokens: [
    '--g-keno-hit', // tint and landing ring of a hit (default var(--g-success))
    '--g-keno-drawn', // dot on a drawn number (default var(--g-info))
    '--g-keno-miss', // slash on a missed pick (default var(--g-danger))
    '--g-keno-tray-bg', // background of the board plate (any CSS background image / gradient)
  ],
} as const;
