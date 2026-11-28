import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useDiceStore } from './store/diceStore';

export function useDiceHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useDiceStore((s) => s.demoHistory);
  const realHistory = useDiceStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'dice',
        gameName: 'Dice',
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
