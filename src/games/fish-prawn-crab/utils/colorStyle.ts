import type { FishPrawnCrabColor, FishPrawnCrabSymbol } from '../types';
import { SYMBOL_COLOR } from './fishPrawnCrab';

/** Each color's token (see theme.ts), with its default for use outside the frame. */
export const COLOR_FILL: Record<FishPrawnCrabColor, string> = {
  red: 'var(--g-fish-prawn-crab-red, #FF4D5A)',
  green: 'var(--g-fish-prawn-crab-green, #2FCB74)',
  blue: 'var(--g-fish-prawn-crab-blue, #3B9CFF)',
};

export const symbolFill = (symbol: FishPrawnCrabSymbol) => COLOR_FILL[SYMBOL_COLOR[symbol]];

/** "$10", "$2.5", "$1.5k": what fits on a chip. */
export function compactMoney(value: number): string {
  if (value >= 1_000_000) return `$${Number((value / 1_000_000).toFixed(2))}M`;
  if (value >= 1_000) return `$${Number((value / 1_000).toFixed(2))}k`;
  return `$${Number(value.toFixed(2))}`;
}
