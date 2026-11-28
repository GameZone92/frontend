import type { GameTheme } from '../core';

/** Crash frame theme. Override any `--g-*` token here to re-skin the game. */
export const CRASH_THEME: GameTheme = {
  '--g-accent': 'var(--g-success)',
};

/** `var(--g-crash-<name>, <current value>)`: every colour is a skin token. */
const t = (name: string, fallback: string) => `var(--g-crash-${name}, ${fallback})`;

/** Neutral "ink" (outlines, shadows) and "shine" (highlights) at `pct` opacity. */
export const crashInk = (pct: number) =>
  `color-mix(in oklab, ${t('ink', 'black')} ${pct}%, transparent)`;
export const crashShine = (pct: number) =>
  `color-mix(in oklab, ${t('shine', 'white')} ${pct}%, transparent)`;

/**
 * Every colour the crash chart draws, in one place. Each value is a CSS colour
 * `var(--g-crash-<token>, <current default>)`; a skin changes one by setting
 * the token (see CRASH_SKIN_HOOKS).
 */
export const CRASH_COLORS = {
  /** The live multiplier / curve colour ramp (1x -> 2x -> 10x). */
  ramp: [
    t('curve-low', 'var(--g-info)'),
    t('curve-mid', 'var(--g-success)'),
    t('curve-high', 'var(--g-gold)'),
  ],
  curveIdle: t('curve-idle', 'var(--g-muted)'),
  curveCrashed: t('curve-crashed', 'var(--g-danger)'),
} as const;

/**
 * Everything a skin can hook into in Crash (also documented in README.md).
 * Asset slots render through `<GameAsset>`; tokens are CSS variables whose
 * defaults are the current look (see CRASH_COLORS).
 */
export const CRASH_SKIN_HOOKS = {
  slots: [],
  tokens: [
    '--g-crash-curve-low / -mid / -high: the live curve and multiplier colour ramp (1x, 2x, 10x+)',
    '--g-crash-curve-idle: the curve colour before take-off',
    '--g-crash-curve-crashed: the curve colour after the crash',
    '--g-crash-ink / --g-crash-shine: neutral dark and light used for outlines and highlights',
  ],
} as const;
