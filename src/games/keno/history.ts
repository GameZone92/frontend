import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useKenoStore } from './store/kenoStore';
import { useIsDemoSession } from '../core/platform';

export function useKenoHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useKenoStore((s) => s.history);
  const demoHistory = useKenoStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'keno',
        gameName: 'Keno',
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
