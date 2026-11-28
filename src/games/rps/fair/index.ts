import { lazy } from 'react';

import {
  registerFairGame,
  snapshotForRow,
  type FairRoundSnapshot,
} from '../../core/fair';
import { RPS_THEME } from '../theme';
import type { RpsMove, RpsRound, RpsThrow } from '../types';
import {
  MAX_WINS,
  drawOpponentMove,
  moveLabel,
  throwOutcome,
} from '../utils/rps';

/** What the frame needs to redraw a run. */
export interface RpsFairResult {
  /** Every throw of the run, in order. */
  throws: RpsThrow[];
}

export const RPS_GAME_ID = 'rps';
export const RPS_GAME_NAME = 'Rock Paper Scissors';

export const rpsFair = registerFairGame<RpsFairResult>({
  id: RPS_GAME_ID,
  name: RPS_GAME_NAME,
  theme: RPS_THEME,
  Frame: lazy(() =>
    import('./RpsFairFrame').then((m) => ({ default: m.RpsFairFrame })),
  ),
  // One float per throw picks the opponent's hand; the player's moves are replayed from `base`.
  verify: (random, base) => {
    const moves: RpsMove[] = base?.throws.map((t) => t.player) ?? ['rock'];
    const throws: RpsThrow[] = [];
    let wins = 0;
    for (const player of moves) {
      const opponent = drawOpponentMove(random);
      const outcome = throwOutcome(player, opponent);
      throws.push({ player, opponent, outcome });
      if (outcome === 'win') wins += 1;
      if (outcome === 'loss' || wins >= MAX_WINS) break;
    }
    return { throws };
  },
  fingerprint: (r) =>
    r.throws.map((t) => `${t.player[0]}${t.opponent[0]}`).join(','),
  describe: (r) => r.throws.map((t) => moveLabel(t.player)).join(', '),
});

export function rpsRoundSnapshot(
  r: RpsRound,
): FairRoundSnapshot<RpsFairResult> {
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: r.source ?? 'local',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: RPS_GAME_ID,
    gameName: RPS_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.multiplier,
    payout: r.payout,
    outcome: r.outcome,
    result: { throws: r.throws },
    seeds,
  }));
}
