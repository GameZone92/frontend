import type { GameTheme } from '../core';
import type { DartsTone } from './utils/darts';

/**
 * Darts frame theme: the site's own stage and surfaces (see
 * core/styles/games.css), with its violet for the accent (buttons, focus).
 * Override any `--g-*` token here to re-skin the game.
 */
export const DARTS_THEME: GameTheme = {
  '--g-accent': 'var(--g-primary)',
};

/** `var(--g-darts-<name>, <default>)`: every board colour is a skin token. */
const t = (name: string, fallback: string) => `var(--g-darts-${name}, ${fallback})`;

const GAP = t('gap', 'var(--g-bg)');

export const DARTS_COLORS = {
  /** Thick solid grey ring round the board (the outer circle). */
  frame: t('frame', '#42494A'),
  /** Board backing inside the frame; also the ink on the bright winning tiles. */
  gap: GAP,
  /** Dark rim just inside the frame. */
  rim: t('rim', `color-mix(in oklab, ${GAP} 55%, black)`),
  /** Hit marker (the dart) and its drop shadow. */
  marker: t('marker', 'var(--g-fg)'),
  markerShadow: t('marker-shadow', 'rgba(0, 0, 0, 0.4)'),
} as const;

/**
 * Ring fill per tone (see `ringTone`): the losing rings in greys (the inner
 * disc lighter, the ring round it darker), then the winning rings by rank —
 * gold for the smallest win, orange, violet for the second highest, and green
 * for the top prize (always the bullseye).
 */
export const DARTS_RING_COLORS: Record<DartsTone, string> = {
  lowest: t('ring-lowest', '#3a4042'),
  low: t('ring-low', '#292d2e'),
  even: t('ring-even', 'var(--g-gold)'),
  mid: t('ring-mid', 'color-mix(in oklab, var(--g-gold) 45%, var(--g-danger))'),
  high: t('ring-high', '#6f00e8'),
  mega: t('ring-mega', '#5BE788'),
};
