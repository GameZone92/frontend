import type { Payline } from '../engine';

/** `data-cell` value of a resting symbol cell (reel:row): the reels set it, the win lines find symbols by it. */
export const cellKey = (reel: number, row: number): string => `${reel}:${row}`;

/** Cell height of the paytable's payline diagrams (cells are 100 wide, 0.88 as tall, as on the reels). */
export const CELL_H = 88;

/** A distinct colour per payline (golden-angle hue steps). */
export const lineColor = (lineIndex: number): string => `hsl(${(lineIndex * 137.5 + 20) % 360} 95% 62%)`;

/** SVG points through the centre of each cell a payline crosses, on the diagram's 500 × 264 canvas. */
export function linePoints(line: Payline): string {
  return line.map((row, reel) => `${reel * 100 + 50},${row * CELL_H + CELL_H / 2}`).join(' ');
}
