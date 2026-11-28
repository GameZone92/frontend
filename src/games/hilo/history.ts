import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useHiloStore } from './store/hiloStore';

export function useHiloHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useHiloStore((s) => s.demoHistory);
  const realHistory = useHiloStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'hilo',
        gameName: 'Hi-Lo',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
