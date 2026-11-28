import { SLOT_CONFIG, type SlotConfig } from '../engine/config';
import type { Grid } from '../engine/paylines';
import type { RandomSource } from '../engine/rng';
import type { Wallet } from '../engine/session';
import { SlotEngine, type SpinMode, type SpinOutcome } from '../engine/slotEngine';
import type { SymbolId } from '../engine/symbols';

/** An engine whose spins land on queued grids instead of random stops (the scoring is the real one). */
export class ScriptedEngine extends SlotEngine {
  private readonly queue: Grid[] = [];
  constructor(cfg: SlotConfig = SLOT_CONFIG) {
    super(cfg);
  }
  push(...grids: Grid[]): this {
    this.queue.push(...grids);
    return this;
  }
  override spin(mode: SpinMode): SpinOutcome {
    const next = this.queue.shift();
    if (!next) throw new Error('ScriptedEngine: no grid queued');
    return this.evaluate(next, mode, [0, 0, 0, 0, 0]);
  }
}

/**
 * Builds a reel-major grid from three row strings (top, middle, bottom), one
 * token per reel: R B Ka D M A K Q J T W S (Red Samurai, Blue Samurai,
 * Katana, Dragon, Mask, A, K, Q, J, 10, Wild, Scatter).
 */
const TOKENS: Record<string, SymbolId> = {
  R: 'RED_SAMURAI',
  B: 'BLUE_SAMURAI',
  Ka: 'KATANA',
  D: 'DRAGON',
  M: 'MASK',
  A: 'A',
  K: 'K',
  Q: 'Q',
  J: 'J',
  T: 'TEN',
  W: 'WILD',
  S: 'SCATTER',
};

export function grid(top: string, middle: string, bottom: string): Grid {
  const rows = [top, middle, bottom].map((r) =>
    r
      .trim()
      .split(/\s+/)
      .map((t) => {
        const id = TOKENS[t];
        if (!id) throw new Error(`Unknown token ${t}`);
        return id;
      }),
  );
  return Array.from({ length: 5 }, (_, reel) => rows.map((row) => row[reel]!));
}

/** A grid of all-different symbols with no line win or scatter. */
export const DEAD_GRID = grid('A Q T K J', 'K J A Q T', 'Q T K J A');

export class FakeWallet implements Wallet {
  balance: number;
  deducted: number[] = [];
  credited: number[] = [];
  constructor(balance: number) {
    this.balance = balance;
  }
  getBalance() {
    return this.balance;
  }
  deduct(amount: number) {
    if (amount > this.balance) return false;
    this.balance = Math.round((this.balance - amount) * 100) / 100;
    this.deducted.push(amount);
    return true;
  }
  credit(amount: number) {
    this.balance = Math.round((this.balance + amount) * 100) / 100;
    this.credited.push(amount);
  }
}

/** A random source that replays `values` in order (then repeats the last one). */
export function scripted(values: number[]): RandomSource {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)]!;
}

/** Float that makes `randomInt(random, length)` return `stop`. */
export const floatForStop = (stop: number, length: number): number => (stop + 0.5) / length;

export const config = (patch: Partial<SlotConfig> = {}): SlotConfig => ({ ...SLOT_CONFIG, ...patch });
