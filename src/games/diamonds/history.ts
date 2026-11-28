import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useIsDemoSession } from '../core/platform';
import { useDiamondsStore } from './store/diamondsStore';

export function useDiamondsHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useDiamondsStore((s) => s.demoHistory);
  const realHistory = useDiamondsStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'diamonds',
        gameName: 'Diamonds',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
        serverSeed: r.serverSeed ?? undefined,
        serverSeedHash: r.serverSeedHash,
        clientSeed: r.clientSeed,
        nonce: r.nonce,
      })),
    [history],
  );
}
