import { DARTS_COLORS, DARTS_RING_COLORS } from '../theme';
import type { DartsRisk } from '../types';
import { DARTS_RINGS, type DartsTone } from './darts';

/** Board geometry in SVG units; the scoring face has radius FACE_R. */
export const VIEW = 440;
export const C = VIEW / 2;
export const FACE_R = 168;

/** Tones of the winning rings below the bullseye by rank, smallest win first: yellow, orange, violet. */
const WIN_TONES: DartsTone[] = ['even', 'mid', 'high'];
/** Tones of the losing rings by rank, lowest payout first: the dark inner disc, then slate. */
const LOSS_TONES: DartsTone[] = ['lowest', 'low'];

/**
 * Tone of ring `index` (0 = bullseye) on the `risk` board. The bullseye is
 * always the top prize (green); the other rings rank from the lowest payout
 * up among the winners or the losers. Rings are listed with falling payouts,
 * so the ones listed after a ring are the ones it beats.
 */
export function ringTone(risk: DartsRisk, index: number): DartsTone {
  if (index === 0) return 'mega';
  const table = DARTS_RINGS[risk];
  const wins = table[index]!.multiplier >= 1;
  const tones = wins ? WIN_TONES : LOSS_TONES;
  const rank = table.filter((ring, i) => i > index && (ring.multiplier >= 1) === wins).length;
  return tones[Math.min(rank, tones.length - 1)]!;
}

/** Fill of ring `index`: its tone's colour. */
export function ringColor(risk: DartsRisk, index: number): string {
  return DARTS_RING_COLORS[ringTone(risk, index)];
}

/** Board point (unit disc) as a % position in the board box, for HTML overlays. */
export function boardPercent(x: number, y: number) {
  return {
    left: `${((C + x * FACE_R) / VIEW) * 100}%`,
    top: `${((C + y * FACE_R) / VIEW) * 100}%`,
  };
}

/** Text colour that reads on a tile filled with the ring's colour: light on the greys and the deep violet, dark on the bright colours. */
export function ringInk(risk: DartsRisk, index: number): string {
  const tone = ringTone(risk, index);
  return tone === 'lowest' || tone === 'low' || tone === 'high' ? 'var(--g-fg)' : DARTS_COLORS.gap;
}
