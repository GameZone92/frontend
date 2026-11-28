import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { SCRATCH_THEME } from '../theme';
import type { ScratchRound, ScratchSymbol } from '../types';
import { generateCard, resolveCard } from '../utils/scratch';

/** What the scratch frame needs to redraw a round. */
export interface ScratchFairResult {
  /** The nine symbols in grid order (empty when the round predates recording). */
  cells: ScratchSymbol[];
  winSymbol: ScratchSymbol | null;
}

export const SCRATCH_GAME_ID = 'scratch';
export const SCRATCH_GAME_NAME = 'Scratch Cards';

export const scratchFair = registerFairGame<ScratchFairResult>({
  id: SCRATCH_GAME_ID,
  name: SCRATCH_GAME_NAME,
  theme: SCRATCH_THEME,
  Frame: lazy(() => import('./ScratchFairFrame').then((m) => ({ default: m.ScratchFairFrame }))),
  verify: (random) => {
    const card = generateCard(random);
    return { cells: card.map((c) => c.symbol), winSymbol: resolveCard(card).winSymbol };
  },
  fingerprint: (r) => r.cells.join(','),
  describe: (r) => (r.winSymbol ? `three ${r.winSymbol}` : 'no match'),
});

export function scratchRoundSnapshot(r: ScratchRound): FairRoundSnapshot<ScratchFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: (r.serverSeed ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: SCRATCH_GAME_ID,
    gameName: SCRATCH_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: { cells: r.cells ?? [], winSymbol: r.winSymbol },
    seeds,
    complete: r.cells != null,
  }));
}
