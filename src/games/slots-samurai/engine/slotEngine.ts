import type { SlotConfig } from './config';
import type { Grid } from './paylines';
import { buildReelSet, drawStops, gridFromStops, type ReelStrip } from './reels';
import type { RandomSource } from './rng';
import { detectScatters, type ScatterResult } from './scatter';
import { evaluateLines, totalLinePay, type LineWin } from './winCalculator';

export type SpinMode = 'base' | 'free';

/** Everything a spin decided, before any reel moves. */
export interface SpinOutcome {
  mode: SpinMode;
  /** One stop per reel. */
  stops: number[];
  grid: Grid;
  lineWins: LineWin[];
  /** Sum of the line pays, in multiples of the line bet (before the free-spin multiplier). */
  linePay: number;
  /** Applied to every line win (the free-spin multiplier, 1 in the base game). */
  winMultiplier: number;
  /** Total win in multiples of the total bet. */
  winX: number;
  scatter: ScatterResult;
}

/**
 * SlotEngine: one spin, start to finish, as plain data. It owns the reel
 * strips and composes the ReelEngine, PaylineEngine / WinCalculator (with the
 * WildEngine rules) and ScatterEngine. No React, no timers, no wallet: given a
 * random source it returns the outcome.
 *
 * Random draws: exactly one float per reel stop, in reel order.
 */
export class SlotEngine {
  readonly config: SlotConfig;
  readonly strips: Readonly<Record<SpinMode, readonly ReelStrip[]>>;

  constructor(config: SlotConfig) {
    if (config.reelSets.base.length !== config.reels || config.reelSets.free.length !== config.reels) {
      throw new RangeError(`Every reel set needs ${config.reels} reels`);
    }
    this.config = config;
    this.strips = {
      base: buildReelSet(config.reelSets.base, config.rows, config.stripSeed),
      free: buildReelSet(config.reelSets.free, config.rows, config.stripSeed + 1),
    };
  }

  get lineCount(): number {
    return this.config.paylines.length;
  }

  spin(mode: SpinMode, random: RandomSource): SpinOutcome {
    const strips = this.strips[mode];
    const stops = drawStops(strips, random);
    const grid = gridFromStops(strips, stops, this.config.rows);
    return this.evaluate(grid, mode, stops);
  }

  /** Scores a grid (tests may pass a grid directly). */
  evaluate(grid: Grid, mode: SpinMode, stops: number[] = []): SpinOutcome {
    const lineWins = evaluateLines(grid, this.config.paylines, this.config.paytable);
    const linePay = totalLinePay(lineWins);
    const winMultiplier = mode === 'free' ? this.config.freeSpins.winMultiplier : 1;
    return {
      mode,
      stops,
      grid,
      lineWins,
      linePay,
      winMultiplier,
      winX: (linePay * winMultiplier) / this.lineCount,
      scatter: detectScatters(grid, this.config.scatter),
    };
  }

  /** Line win of an outcome in money, at `bet` total, rounded to the cent. */
  winAmount(bet: number, outcome: Pick<SpinOutcome, 'linePay' | 'winMultiplier'>): number {
    return Math.round((bet * 100 * outcome.linePay * outcome.winMultiplier) / this.lineCount) / 100;
  }

  /** Line bet for a total bet. */
  lineBet(bet: number): number {
    return bet / this.lineCount;
  }
}
