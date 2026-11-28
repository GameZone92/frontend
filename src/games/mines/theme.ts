import type { GameTheme } from '../core';

/** Mines frame theme. Override any `--g-*` token here to re-skin the game. */
export const MINES_THEME: GameTheme = {
  '--g-accent': 'var(--g-pink)',
};

/**
 * Everything a skin can hook into in Mines. Slots render through `<GameAsset>`
 * (the built-in drawing is the fallback); tokens are CSS variables with the
 * default shown in the README.
 */
export const MINES_SKIN_HOOKS = {
  slots: [
    'gem', // revealed safe tile (shared slot, data: { tone, size }, square art)
    'bomb', // revealed mine (shared slot, square art)
    'mines-tile-hidden', // art on the unrevealed tile face, square, centred; data: { index, row, col }
    'mines-shockwave', // ring that expands from a detonated tile, square, fills the tile
  ],
  tokens: [
    '--g-mines-safe', // tint of a revealed safe tile (default var(--g-success))
    '--g-mines-danger', // tint / shockwave / label of mines (default var(--g-danger))
    '--g-mines-glow', // halo around a revealed (not detonated) mine (default a translucent red)
    '--g-mines-tray-bg', // background of the board plate (any CSS background image / gradient)
    '--g-mines-perspective', // depth of the tile flip (default 600px; `none` = no perspective)
    '--g-flip-mode', // shared: `flip` rotates a tile in 3D, `fade` cross-fades it
  ],
} as const;
