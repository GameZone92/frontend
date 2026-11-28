import type { GameTheme } from '../core';

/** Tower frame theme. Override any `--g-*` token here to re-skin the game. */
export const TOWER_THEME: GameTheme = {
  '--g-accent': 'var(--g-danger)',
};

/**
 * Everything a skin can hook into in Tower. Slots render through `<GameAsset>`
 * (the built-in drawing is the fallback); tokens are CSS variables.
 */
export const TOWER_SKIN_HOOKS = {
  slots: [
    'gem', // safe picked tile (shared slot, square art)
    'bomb', // fallback for tower-trap (shared slot)
    'tower-trap', // what hides in a bust tile, square; data: { lit, faded }
    'tower-step-hidden', // art on an unrevealed tile, fills the tile; data: { active }
    'tower-multiplier-pill', // background behind a row multiplier, stretched (preserveAspectRatio none); data: { active, cleared, multiplier, row }
  ],
  tokens: [
    '--g-tower-safe', // tint of cleared tiles / multipliers (default var(--g-success))
    '--g-tower-danger', // tint and shockwave of a bust tile (default var(--g-danger))
    '--g-tower-active', // highlight of the row being climbed (default var(--g-accent))
    '--g-tower-tray-bg', // background of the tower plate (any CSS background image / gradient)
  ],
} as const;
