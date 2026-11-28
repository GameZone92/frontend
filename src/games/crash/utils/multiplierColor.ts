import { CRASH_COLORS } from '../theme';

/**
 * Colour of the live multiplier as it climbs: low (1x) -> mid (2x) -> high (10x+).
 * Returns a CSS colour built only from design tokens (see CRASH_COLORS.ramp).
 */
export function multiplierColor(m: number): string {
  const [low, mid, high] = CRASH_COLORS.ramp;
  if (m <= 2) {
    const p = Math.round(Math.max(0, Math.min(1, m - 1)) * 100);
    return `color-mix(in oklab, ${mid} ${p}%, ${low})`;
  }
  const p = Math.round(Math.max(0, Math.min(1, (m - 2) / 8)) * 100);
  return `color-mix(in oklab, ${high} ${p}%, ${mid})`;
}
