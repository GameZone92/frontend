import type { CSSProperties } from 'react';
import type { ColorDiceColor } from '../types';

/** Each color's token (see theme.ts), with its default from the site's palette for use outside the frame. */
export const COLOR_FILL: Record<ColorDiceColor, string> = {
  yellow: 'var(--g-color-dice-yellow, #FFDF30)',
  white: 'var(--g-color-dice-white, #ffffff)',
  pink: 'var(--g-color-dice-pink, #FF539D)',
  blue: 'var(--g-color-dice-blue, #0BA0FD)',
  orange: 'var(--g-color-dice-orange, #FF6C03)',
  green: 'var(--g-color-dice-green, #5BE788)',
};

/** The spark's glow (see theme.ts). */
export const SPARK = 'var(--g-color-dice-spark, var(--g-gold))';

/** Text and icons on the spark's gold. */
export const SPARK_INK = 'oklch(0.25 0.05 90)';

/** The color as a lit panel (the dice faces, the board, the chips). */
export function colorPanelStyle(color: ColorDiceColor): CSSProperties {
  const fill = COLOR_FILL[color];
  return {
    backgroundImage: `linear-gradient(150deg, color-mix(in oklab, ${fill} 78%, white) 0%, ${fill} 52%, color-mix(in oklab, ${fill} 78%, black) 100%)`,
  };
}
