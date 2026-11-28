export const HOLE_COUNT = 7;
export const MIN_MOLES = 1;
export const MAX_MOLES = 6;
/** Hits allowed per round; the 9th hit cashes out automatically. */
export const MAX_HITS = 9;
export const HOUSE_EDGE = 0.02;

/**
 * Multiplier for `step` consecutive hits with `moles` active holes out of 7.
 * Matches Stake Original Moles exact formula: (1 - 0.02) * (7 / moles)^step
 * Example: 1 mole at step 8 = 5,649,504.98x (Stake's max multiplier).
 */
export function multiplierForStep(moles: number, step: number): number {
  if (step <= 0) return 1.0;
  const raw = (1 - HOUSE_EDGE) * Math.pow(HOLE_COUNT / moles, step);
  return Math.round(raw * 100) / 100;
}

export function multiplierForMoles(moles: number): number {
  return multiplierForStep(moles, 1);
}

/**
 * Holes the moles sit in before a bet, always symmetric about the board centre.
 * Up to 3 line up on the centre row (holes 2, 3, 4); 4 fill the corners
 * (0, 1, 5, 6), 5 add the centre, and 6 fill every hole but the centre.
 */
const PREVIEW_LAYOUTS: Record<number, number[]> = {
  1: [3],
  2: [2, 4],
  3: [2, 3, 4],
  4: [0, 1, 5, 6],
  5: [0, 1, 3, 5, 6],
  6: [0, 1, 2, 4, 5, 6],
};

export function previewMoleHoles(count: number): number[] {
  return PREVIEW_LAYOUTS[count] ?? PREVIEW_LAYOUTS[4]!;
}

export function pickMoleHoles(count: number, random = Math.random): number[] {
  const holes = Array.from({ length: HOLE_COUNT }, (_, index) => index);
  for (let index = holes.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [holes[index], holes[swapIndex]] = [holes[swapIndex]!, holes[index]!];
  }
  return holes.slice(0, count).sort((a, b) => a - b);
}
