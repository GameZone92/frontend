import { awardFreeSpins, consumeFreeSpin, expectedFreeSpins, startFreeSpins } from './freeSpins';
import { windowAt, type ReelStrip } from './reels';
import type { RandomSource } from './rng';
import type { SlotEngine, SpinMode } from './slotEngine';
import type { SymbolId } from './symbols';
import { evaluateLine, type Paytable } from './winCalculator';

/**
 * Theoretical RTP, computed exactly from the reel strips, paytable and Free
 * Spins configuration (no simulation):
 *
 *   RTP = base line RTP
 *       + P(Free Spins) × E[spins per round] × free-spin line RTP × multiplier
 *
 * Line RTP: every payline reads one row per reel, and with uniform stops each
 * row of a reel shows symbol s with the strip frequency of s, independently per
 * reel; so one line's expected pay is the sum over all 5-symbol combinations of
 * its chance × its pay, and 40 lines at bet/40 each return exactly that.
 */
export interface RtpBreakdown {
  baseLines: number;
  freeSpins: number;
  total: number;
  freeSpinsTriggerChance: number;
  freeSpinsRetriggerChance: number;
  expectedFreeSpins: number;
  /** Return of one free spin in multiples of the bet (multiplier included). */
  freeSpinReturn: number;
}

function reelDistribution(strip: ReelStrip): [SymbolId, number][] {
  const counts = new Map<SymbolId, number>();
  strip.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  return [...counts.entries()].map(([s, n]) => [s, n / strip.length]);
}

/** Expected pay of one payline in multiples of the line bet (= line RTP of a full-lines bet). */
export function exactLineRtp(strips: readonly ReelStrip[], paytable: Paytable): number {
  const dists = strips.map(reelDistribution);
  const symbols: SymbolId[] = new Array(strips.length);
  let expected = 0;
  const walk = (reel: number, p: number) => {
    if (reel === strips.length) {
      const match = evaluateLine(symbols, paytable);
      if (match) expected += p * match.pay;
      return;
    }
    for (const [s, q] of dists[reel]!) {
      symbols[reel] = s;
      walk(reel + 1, p * q);
    }
  };
  walk(0, 1);
  return expected;
}

/** Distribution of how many `symbol`s one reel shows (index = count). */
function windowCountDistribution(strip: ReelStrip, symbol: SymbolId, rows: number): number[] {
  const dist = new Array<number>(rows + 1).fill(0);
  for (let stop = 0; stop < strip.length; stop++) {
    const n = windowAt(strip, stop, rows).filter((s) => s === symbol).length;
    dist[n]! += 1 / strip.length;
  }
  return dist;
}

/** Chance that the qualifying reels together show at least `required` `symbol`s. */
function atLeastChance(strips: readonly ReelStrip[], reels: readonly number[], symbol: SymbolId, rows: number, required: number): number {
  let total = [1];
  for (const reel of reels) {
    const dist = windowCountDistribution(strips[reel]!, symbol, rows);
    const next = new Array<number>(total.length + rows).fill(0);
    total.forEach((p, a) => dist.forEach((q, b) => (next[a + b]! += p * q)));
    total = next;
  }
  return total.slice(required).reduce((s, p) => s + p, 0);
}

export function theoreticalRtp(engine: SlotEngine): RtpBreakdown {
  const { config } = engine;
  const scatterChance = (mode: SpinMode) =>
    atLeastChance(engine.strips[mode], config.scatter.reels, 'SCATTER', config.rows, config.scatter.required);

  const baseLines = exactLineRtp(engine.strips.base, config.paytable);
  const freeSpinsTriggerChance = scatterChance('base');
  const freeSpinsRetriggerChance = scatterChance('free');
  const spins = expectedFreeSpins(freeSpinsRetriggerChance, config.freeSpins);
  const freeSpinReturn = exactLineRtp(engine.strips.free, config.paytable) * config.freeSpins.winMultiplier;
  const freeSpins = freeSpinsTriggerChance * spins * freeSpinReturn;

  return {
    baseLines,
    freeSpins,
    total: baseLines + freeSpins,
    freeSpinsTriggerChance,
    freeSpinsRetriggerChance,
    expectedFreeSpins: spins,
    freeSpinReturn,
  };
}

export interface SimulationReport {
  spins: number;
  /** Everything returned ÷ everything bet. */
  rtp: number;
  baseLinesRtp: number;
  /** Share of base spins with any line win. */
  hitFrequency: number;
  freeSpinsTriggers: number;
  biggestWinX: number;
}

/**
 * Plays `spins` base spins at a bet of 1 (Free Spins played out in full) and
 * reports what came back. For cross-checking the exact figures.
 */
export function simulate(engine: SlotEngine, spins: number, random: RandomSource): SimulationReport {
  const { config } = engine;
  let returned = 0;
  let baseLines = 0;
  let hits = 0;
  let fsTriggers = 0;
  let biggest = 0;

  for (let i = 0; i < spins; i++) {
    const outcome = engine.spin('base', random);
    let sequence = outcome.winX;
    baseLines += outcome.winX;
    if (outcome.lineWins.length > 0) hits++;
    if (outcome.scatter.triggered) {
      fsTriggers++;
      let fs = startFreeSpins(1, config.freeSpins);
      while (fs.remaining > 0) {
        fs = consumeFreeSpin(fs);
        const free = engine.spin('free', random);
        sequence += free.winX;
        if (free.scatter.triggered) fs = awardFreeSpins(fs, config.freeSpins.retrigger, config.freeSpins).state;
      }
    }
    returned += sequence;
    biggest = Math.max(biggest, sequence);
  }

  return {
    spins,
    rtp: returned / spins,
    baseLinesRtp: baseLines / spins,
    hitFrequency: hits / spins,
    freeSpinsTriggers: fsTriggers,
    biggestWinX: biggest,
  };
}
