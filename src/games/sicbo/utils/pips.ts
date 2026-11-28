import type { SicBoFace } from '../types';

const LO = 6.9;
const MID = 12;
const HI = 17.1;

/** Pip centers for each face, on a 24 × 24 face. */
export const PIPS: Record<SicBoFace, [number, number][]> = {
  1: [[MID, MID]],
  2: [
    [LO, LO],
    [HI, HI],
  ],
  3: [
    [LO, LO],
    [MID, MID],
    [HI, HI],
  ],
  4: [
    [LO, LO],
    [HI, LO],
    [LO, HI],
    [HI, HI],
  ],
  5: [
    [LO, LO],
    [HI, LO],
    [MID, MID],
    [LO, HI],
    [HI, HI],
  ],
  6: [
    [LO, LO],
    [HI, LO],
    [LO, MID],
    [HI, MID],
    [LO, HI],
    [HI, HI],
  ],
};

/** The one and the four have red pips, as on traditional dice. */
export const RED_PIPS: ReadonlySet<SicBoFace> = new Set<SicBoFace>([1, 4]);

/** The one's single pip is bigger. */
export const pipRadius = (face: SicBoFace) => (face === 1 ? 3.3 : 2.25);
