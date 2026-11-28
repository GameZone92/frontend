import type { CSSProperties } from 'react';

import type { DepthTone } from '../../core';
import type { DoubleColor } from '../types';

export const COLOR_TONE: Record<DoubleColor, DepthTone> = {
  red: 'danger',
  black: 'neutral',
  green: 'success',
};

/**
 * Tile colour per outcome. A skin can recolour them with `--g-double-red|black|green`;
 * the defaults are the tone tokens (black = the neutral tone pushed darker so it
 * reads on the dark stage).
 */
const TILE_COLOR: Record<DoubleColor, string> = {
  red: 'var(--g-double-red, var(--g-danger))',
  black: 'var(--g-double-black, color-mix(in oklab, var(--g-surface-3) 70%, black))',
  green: 'var(--g-double-green, var(--g-success))',
};

/** Label colour on each tile (override with `--g-double-<colour>-fg`). */
const TILE_FG: Record<DoubleColor, string> = {
  red: 'var(--g-double-red-fg, var(--g-fg))',
  black: 'var(--g-double-black-fg, var(--g-fg))',
  green: 'var(--g-double-green-fg, var(--g-success-fg))',
};

export const tileColorStyle = (c: DoubleColor): CSSProperties =>
  ({ ['--tile' as string]: TILE_COLOR[c], color: TILE_FG[c] }) as CSSProperties;
