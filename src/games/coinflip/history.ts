import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useCoinflipStore } from './store/coinflipStore';

export function useCoinflipHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useCoinflipStore((s) => s.demoHistory);
  const realHistory = useCoinflipStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'coinflip',
        gameName: 'Coin Flip',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
        serverSeed: r.serverSeed,
        serverSeedHash: r.serverSeedHash,
        clientSeed: r.clientSeed,
        nonce: r.nonce,
      })),
    [history],
  );
}
