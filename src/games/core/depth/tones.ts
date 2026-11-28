/** Colour roles available to every depth primitive. Values are theme tokens. */
export type DepthTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'danger'
  | 'gold'
  | 'info'
  | 'pink'
  | 'violet';

export const TONE_COLOR: Record<DepthTone, string> = {
  neutral: 'var(--g-surface-3)',
  accent: 'var(--g-accent)',
  success: 'var(--g-success)',
  danger: 'var(--g-danger)',
  gold: 'var(--g-gold)',
  info: 'var(--g-info)',
  pink: 'var(--g-pink)',
  violet: 'var(--g-violet)',
};

/** Mix helpers for SVG / inline styles (Chrome, Safari and Firefox support color-mix). */
export const lighten = (c: string, pct: number) =>
  `color-mix(in oklab, ${c} ${100 - pct}%, white)`;
export const darken = (c: string, pct: number) =>
  `color-mix(in oklab, ${c} ${100 - pct}%, black)`;
