import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useTowerStore } from './store/towerStore';
import { useIsDemoSession } from '../core';

export function useTowerHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useTowerStore((s) => s.demoHistory);
  const realHistory = useTowerStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'tower',
        gameName: 'Tower',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
