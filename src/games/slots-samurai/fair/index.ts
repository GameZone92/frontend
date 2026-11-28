import { lazy } from 'react';
import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { slotEngine } from '../engine';
import type { SpinMode } from '../engine/slotEngine';
import type { SymbolId } from '../engine/symbols';
import { SLOTS_SAMURAI_THEME } from '../theme';
import type { SlotRecord } from '../types';

/** What the verifier redraws: the stops a spin's floats picked and what they paid. */
export interface SlotsSamuraiFairResult {
  mode: SpinMode;
  bet: number;
  stops: number[];
  grid: SymbolId[][];
  /** Sum of the line pays (multiples of the line bet). */
  linePay: number;
  winMultiplier: number;
  win: number;
  scatterTriggered: boolean;
}

export const SLOTS_SAMURAI_GAME_ID = 'slots-samurai';
export const SLOTS_SAMURAI_GAME_NAME = 'Slots Samurai';

export const slotsSamuraiFair = registerFairGame<SlotsSamuraiFairResult>({
  id: SLOTS_SAMURAI_GAME_ID,
  name: SLOTS_SAMURAI_GAME_NAME,
  theme: SLOTS_SAMURAI_THEME,
  Frame: lazy(() => import('./SlotsSamuraiFairFrame').then((m) => ({ default: m.SlotsSamuraiFairFrame }))),
  // One float per reel stop, in reel order. Mode and bet are kept.
  verify: (random, base) => {
    const mode = base?.mode ?? 'base';
    const bet = base?.bet ?? 1;
    const outcome = slotEngine.spin(mode, random);
    return {
      mode,
      bet,
      stops: outcome.stops,
      grid: outcome.grid.map((c) => [...c]),
      linePay: outcome.linePay,
      winMultiplier: outcome.winMultiplier,
      win: slotEngine.winAmount(bet, outcome),
      scatterTriggered: outcome.scatter.triggered,
    };
  },
  fingerprint: (r) => `${r.mode}|${r.stops.join(',')}|${r.linePay}`,
  describe: (r) => `${r.mode === 'free' ? 'free spin' : 'spin'} · stops ${r.stops.map((s) => s + 1).join(' / ')}`,
});

export const slotsSamuraiResultOf = (r: SlotRecord): SlotsSamuraiFairResult => ({
  mode: r.mode,
  bet: r.bet,
  stops: r.stops ?? [],
  grid: r.grid ?? [],
  linePay: r.lines.reduce((s, l) => s + l.pay, 0),
  winMultiplier: r.mode === 'free' ? slotEngine.config.freeSpins.winMultiplier : 1,
  win: r.win,
  scatterTriggered: r.scatterTriggered,
});

/** Snapshot for a history row. */
export function slotsSamuraiRoundSnapshot(r: SlotRecord): FairRoundSnapshot<SlotsSamuraiFairResult> {
  return snapshotForRow(r.fairId, () => ({
    id: r.fairId,
    gameId: SLOTS_SAMURAI_GAME_ID,
    gameName: SLOTS_SAMURAI_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.cost,
    multiplier: r.multiplier,
    payout: r.win,
    outcome: r.outcome,
    result: slotsSamuraiResultOf(r),
    complete: true,
  }));
}
