import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairRoundSnapshot } from '../../core/fair';
import { COINFLIP_THEME } from '../theme';
import type { CoinflipFlip, CoinflipRound } from '../types';
import { flipCoin } from '../utils/coinflip';

/** What the coin flip frame needs to redraw a round. */
export interface CoinflipFairResult {
  /** Every flip of the streak: the side called and the side landed. */
  flips: CoinflipFlip[];
}

export const COINFLIP_GAME_ID = 'coinflip';
export const COINFLIP_GAME_NAME = 'Coin Flip';

export const coinflipFair = registerFairGame<CoinflipFairResult>({
  id: COINFLIP_GAME_ID,
  name: COINFLIP_GAME_NAME,
  theme: COINFLIP_THEME,
  Frame: lazy(() => import('./CoinflipFairFrame').then((m) => ({ default: m.CoinflipFairFrame }))),
  verify: (random, base) => {
    const picks = base?.flips.map((f) => f.pick) ?? ['heads'];
    const flips: CoinflipFlip[] = [];
    for (const pick of picks) {
      const result = flipCoin(random);
      flips.push({ pick, result });
      if (result !== pick) break;
    }
    return { flips };
  },
  fingerprint: (r) => r.flips.map((f) => f.result[0]).join(''),
  describe: (r) => `${r.flips.length} flip${r.flips.length === 1 ? '' : 's'}`,
});

export function coinflipRoundSnapshot(r: CoinflipRound): FairRoundSnapshot<CoinflipFairResult> {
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
    gameId: COINFLIP_GAME_ID,
    gameName: COINFLIP_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: r.outcome === 'win' ? r.multiplier : 0,
    payout: r.payout,
    outcome: r.outcome,
    result: { flips: r.flips ?? [] },
    seeds,
    complete: r.flips != null,
  }));
}
