import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useDrillStore } from './store/drillStore';

export function useDrillHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useDrillStore((s) => s.demoHistory);
  const realHistory = useDrillStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'drill',
        gameName: 'Drill',
        bet: r.bet,
        multiplier: r.outcome === 'win' ? r.target : 0,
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
