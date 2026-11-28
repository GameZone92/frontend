import type { DartsRisk } from '../types';

export interface DartsRing {
  /** Chance the dart lands in this ring. */
  chance: number;
  multiplier: number;
}

/**
 * Zone radii per risk on the unit board (the server's DART_ZONE*_END_RADIUS / 10): the bullseye,
 * the inner losing ring and the outer losing ring end at these radii; the outer band takes the rest.
 */
const ZONE_RADII: Record<DartsRisk, [number, number, number]> = {
  low: [0.14, 0.55, 0.836],
  medium: [0.1, 0.6, 0.864],
  high: [0.07, 0.63, 0.892],
  expert: [0.045, 0.7, 0.92],
};

/** The multiplier of each ring, bullseye first: bullseye, three band rings (rarest first), two losing rings. */
const RING_MULTIPLIERS: Record<DartsRisk, number[]> = {
  low: [4, 2, 1.4, 1.1, 0.85, 0.5],
  medium: [8.5, 2.7, 1.5, 1.2, 0.8, 0.5],
  high: [50, 5, 2.5, 1.3, 0.6, 0],
  expert: [150, 8, 3, 1.5, 0.5, 0],
};

/**
 * Chance of each ring: the dart lands uniformly over the board, so a circle's chance is its area
 * and the band splits 20 / 30 / 50 % by angle (4, 6 and 10 of the server's 20 slots).
 */
function ringChances(risk: DartsRisk): number[] {
  const [bull, inner, outer] = ZONE_RADII[risk];
  const band = 1 - outer * outer;
  return [
    bull * bull,
    band * 0.2,
    band * 0.3,
    band * 0.5,
    outer * outer - inner * inner,
    inner * inner - bull * bull,
  ];
}

/**
 * Rings per risk, bullseye first, matching the server's zones one to one
 * (ZONE1, ZONE6, ZONE5, ZONE4, ZONE3, ZONE2). Every table returns ~97%.
 */
export const DARTS_RINGS: Record<DartsRisk, DartsRing[]> = Object.fromEntries(
  (Object.keys(ZONE_RADII) as DartsRisk[]).map((risk) => {
    const chances = ringChances(risk);
    return [risk, RING_MULTIPLIERS[risk].map((multiplier, i) => ({ chance: chances[i]!, multiplier }))];
  }),
) as Record<DartsRisk, DartsRing[]>;

export const RISK_OPTIONS: DartsRisk[] = ['low', 'medium', 'high', 'expert'];

/** A whole circle of the board: ring `ring` between two radii of the unit board. */
export interface DartsBoardCircle {
  ring: number;
  inner: number;
  outer: number;
}

/** One arc of the outer band, in turns clockwise from 12 o'clock. */
export interface DartsBoardSegment {
  ring: number;
  start: number;
  end: number;
}

/**
 * Where each ring sits on the unit board. From the centre out: the bullseye,
 * the rings that lose (lowest payout innermost), then one outer band the other
 * winning rings share as alternating segments.
 */
export interface DartsBoardLayout {
  circles: DartsBoardCircle[];
  band: { inner: number; outer: number; segments: DartsBoardSegment[] } | null;
}

/**
 * Lays out the `risk` board so every ring keeps an area equal to its chance:
 * circles get radii from the cumulative chance, and each band ring gets its
 * share of the band's angle (the dart's angle is uniform and independent of
 * its distance). The most likely band ring alternates with the rarer ones,
 * which take slots in proportion to their chances, each spread evenly round
 * the board.
 */
function layoutBoard(risk: DartsRisk): DartsBoardLayout {
  const table = DARTS_RINGS[risk];
  const indices = table.map((_, i) => i);
  const losing = indices
    .filter((i) => table[i]!.multiplier < 1)
    .sort((a, b) => table[a]!.multiplier - table[b]!.multiplier);
  // Most likely first: it alternates with each of the rarer ones.
  const banded = indices
    .filter((i) => i > 0 && table[i]!.multiplier >= 1)
    .sort((a, b) => table[b]!.chance - table[a]!.chance);

  let area = 0;
  const circles = [0, ...losing].map((ring) => {
    const inner = Math.sqrt(area);
    area += table[ring]!.chance;
    return { ring, inner, outer: Math.sqrt(area) };
  });
  if (banded.length === 0) {
    circles[circles.length - 1]!.outer = 1;
    return { circles, band: null };
  }

  const [common, ...rare] = banded as [number, ...number[]];
  // The server picks the band zone from fixed 18-degree slots (dart.constants.ts):
  // c = most likely ring (ZONE4), a = next (ZONE5), b = rarest (ZONE6).
  const pattern = 'cacbcacbcacacbcacbca'; // slot k covers [k * 18, (k + 1) * 18) degrees
  const pick: Record<string, number | undefined> = { c: common, a: rare[0], b: rare[1] };
  const segments: DartsBoardSegment[] = [];
  pattern.split('').forEach((code, k) => {
    const ring = pick[code] ?? common;
    const last = segments[segments.length - 1];
    if (last && last.ring === ring) last.end = (k + 1) / pattern.length;
    else segments.push({ ring, start: k / pattern.length, end: (k + 1) / pattern.length });
  });
  segments[segments.length - 1]!.end = 1;

  return { circles, band: { inner: Math.sqrt(area), outer: 1, segments } };
}

export const DARTS_BOARDS: Record<DartsRisk, DartsBoardLayout> = {
  low: layoutBoard('low'),
  medium: layoutBoard('medium'),
  high: layoutBoard('high'),
  expert: layoutBoard('expert'),
};

/** Angle of board point (x, y) in turns clockwise from 12 o'clock (y points down), in [0, 1). */
function boardTurn(x: number, y: number): number {
  const turn = Math.atan2(y, x) / (Math.PI * 2) + 0.25;
  return turn - Math.floor(turn);
}

/** The ring under board point (x, y) on the unit disc. */
export function ringAt(risk: DartsRisk, x: number, y: number): number {
  const { circles, band } = DARTS_BOARDS[risk];
  const distance = Math.hypot(x, y);
  const circle = circles.find((c) => distance <= c.outer);
  if (circle || !band) return (circle ?? circles[circles.length - 1]!).ring;
  const turn = boardTurn(x, y);
  return (band.segments.find((s) => turn < s.end) ?? band.segments[band.segments.length - 1]!).ring;
}

/** Where ring `ring` sits, for labels: the bullseye, a ring numbered out from it, or the outer band. */
export function ringLabel(risk: DartsRisk, ring: number): string {
  const at = DARTS_BOARDS[risk].circles.findIndex((c) => c.ring === ring);
  if (at === 0) return 'Bullseye';
  return at > 0 ? `Ring ${at + 1}` : 'Outer band';
}

/**
 * Throws one dart: a uniform point on the board from two draws of the round's
 * seeded `random` (see core/fair), and the ring it lands in.
 */
export function throwDart(risk: DartsRisk, random: () => number = Math.random) {
  const distance = Math.sqrt(random());
  const angle = random() * Math.PI * 2;
  // Same mapping as the server: angle runs clockwise from 12 o'clock, y points down.
  const x = distance * Math.sin(angle);
  const y = -distance * Math.cos(angle);
  const ring = ringAt(risk, x, y);
  return { x, y, ring, multiplier: DARTS_RINGS[risk][ring]!.multiplier };
}

export function maxMultiplier(risk: DartsRisk): number {
  return DARTS_RINGS[risk][0]!.multiplier;
}

/** Chance of a payout above the stake. */
export function profitChance(risk: DartsRisk): number {
  return DARTS_RINGS[risk].reduce((sum, ring) => (ring.multiplier > 1 ? sum + ring.chance : sum), 0);
}

/** Ring colour role: the two losing rings (`lowest` pays least), then yellow, orange, violet and the green bullseye. */
export type DartsTone = 'lowest' | 'low' | 'even' | 'mid' | 'high' | 'mega';

export type DartsServerRisk = 'EASY' | 'MEDIUM' | 'HIGH' | 'EXPERT';

export const RISK_TO_SERVER: Record<DartsRisk, DartsServerRisk> = {
  low: 'EASY',
  medium: 'MEDIUM',
  high: 'HIGH',
  expert: 'EXPERT',
};

export function riskFromServer(difficulty: string): DartsRisk {
  const found = RISK_OPTIONS.find((r) => RISK_TO_SERVER[r] === String(difficulty).toUpperCase());
  return found ?? 'medium';
}

/** Server zone -> ring index: ZONE1 is the bullseye, then ZONE6, 5, 4 (band) and ZONE3, 2 (losing rings). */
const ZONE_RING: Record<string, number> = { ZONE1: 0, ZONE6: 1, ZONE5: 2, ZONE4: 3, ZONE3: 4, ZONE2: 5 };

export function ringOfZone(zone: string): number | null {
  return ZONE_RING[zone] ?? null;
}
