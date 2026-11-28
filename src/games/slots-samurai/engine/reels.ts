import type { Grid } from './paylines';
import { randomInt, seededRandom, type RandomSource } from './rng';
import { SYMBOL_IDS, type SymbolId } from './symbols';

/**
 * ReelEngine: the reel strips and how a spin lands on them.
 *
 * A reel is a circular strip of symbols. A spin picks one stop per reel,
 * uniformly at random; the 3 symbols from the stop downwards are what shows.
 * The engine only ever deals in stops and strips: the animation is told the
 * stops after they are decided.
 */
export type ReelStrip = readonly SymbolId[];

/** How a strip is made up (laid out deterministically by `buildStrip`). */
export interface ReelSpec {
  /** Single symbols on the strip. */
  counts: Partial<Record<SymbolId, number>>;
  /** Runs of `rows` identical symbols (e.g. `{ WILD: 1 }`: one stack of three Wilds). */
  stacks?: Partial<Record<SymbolId, number>>;
}

/** Symbols that never show twice in one window (at least `rows` apart on the strip). */
export const SPACED_SYMBOLS: readonly SymbolId[] = ['SCATTER'];

export function stripLength(spec: ReelSpec, rows: number): number {
  const singles = Object.values(spec.counts).reduce((s, n) => s + (n ?? 0), 0);
  const stacked = Object.values(spec.stacks ?? {}).reduce((s, n) => s + (n ?? 0), 0);
  return singles + stacked * rows;
}

function shuffleInPlace<T>(items: T[], random: RandomSource): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(random, i + 1);
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

/**
 * Lays out a strip from its spec. Stacks and spaced symbols (Scatters) are
 * spread evenly round the strip so no window holds two Scatters and stacks never
 * merge; everything else is shuffled into the gaps. Deterministic for a given
 * random source, so the strips are identical on every load.
 */
export function buildStrip(spec: ReelSpec, rows: number, random: RandomSource): ReelStrip {
  const length = stripLength(spec, rows);
  const slots: (SymbolId | null)[] = new Array(length).fill(null);

  type Anchor = { symbol: SymbolId; size: number };
  const anchors: Anchor[] = [];
  for (const id of SYMBOL_IDS) {
    for (let i = 0; i < (spec.stacks?.[id] ?? 0); i++) anchors.push({ symbol: id, size: rows });
    if (SPACED_SYMBOLS.includes(id)) {
      for (let i = 0; i < (spec.counts[id] ?? 0); i++) anchors.push({ symbol: id, size: 1 });
    }
  }
  if (anchors.length > 0) {
    const spacing = length / anchors.length;
    if (spacing < rows + 1) {
      throw new RangeError(`Reel strip too short: ${anchors.length} spaced symbols / stacks need ${(rows + 1) * anchors.length} positions, it has ${length}`);
    }
    shuffleInPlace(anchors, random);
    const offset = randomInt(random, length);
    anchors.forEach((a, i) => {
      const start = Math.floor(offset + i * spacing);
      for (let k = 0; k < a.size; k++) slots[(start + k) % length] = a.symbol;
    });
  }

  const pool: SymbolId[] = [];
  for (const id of SYMBOL_IDS) {
    if (SPACED_SYMBOLS.includes(id)) continue;
    for (let i = 0; i < (spec.counts[id] ?? 0); i++) pool.push(id);
  }
  shuffleInPlace(pool, random);
  let next = 0;
  for (let i = 0; i < length; i++) if (slots[i] === null) slots[i] = pool[next++]!;
  return slots as SymbolId[];
}

/** Builds every reel of a set, each from its own seeded stream. */
export function buildReelSet(specs: readonly ReelSpec[], rows: number, seed: number): ReelStrip[] {
  return specs.map((spec, reel) => buildStrip(spec, rows, seededRandom(seed * 31 + reel * 7919 + 1)));
}

/** The `rows` symbols in view when `strip` stops at `stop` (top to bottom). */
export function windowAt(strip: ReelStrip, stop: number, rows: number): SymbolId[] {
  return Array.from({ length: rows }, (_, r) => strip[(stop + r) % strip.length]!);
}

/** One uniformly random stop per reel. Draws exactly one float per reel, in reel order. */
export function drawStops(strips: readonly ReelStrip[], random: RandomSource): number[] {
  return strips.map((strip) => randomInt(random, strip.length));
}

export function gridFromStops(strips: readonly ReelStrip[], stops: readonly number[], rows: number): Grid {
  return strips.map((strip, reel) => windowAt(strip, stops[reel]!, rows));
}

/** Share of the strip's positions holding `symbol` (its chance of being on any one row). */
export function symbolFrequency(strip: ReelStrip, symbol: SymbolId): number {
  return strip.filter((s) => s === symbol).length / strip.length;
}

/** Chance that a window of `rows` shows at least one `symbol`. */
export function windowContainsChance(strip: ReelStrip, symbol: SymbolId, rows: number): number {
  let hits = 0;
  for (let stop = 0; stop < strip.length; stop++) {
    if (windowAt(strip, stop, rows).includes(symbol)) hits++;
  }
  return hits / strip.length;
}

/** Chance that a window of `rows` is all `symbol`. */
export function windowFullChance(strip: ReelStrip, symbol: SymbolId, rows: number): number {
  let hits = 0;
  for (let stop = 0; stop < strip.length; stop++) {
    if (windowAt(strip, stop, rows).every((s) => s === symbol)) hits++;
  }
  return hits / strip.length;
}

/**
 * The strip symbols a reel shows on its way to `stop`, for the spin animation:
 * the final window first, then the symbols that passed through before it, so
 * the reel scrolls through its real strip.
 */
export function spinPath(strip: ReelStrip, stop: number, length: number): SymbolId[] {
  return Array.from({ length }, (_, i) => strip[(stop + i) % strip.length]!);
}
