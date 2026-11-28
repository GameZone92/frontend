import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useDragonTowerStore } from './store/dragonTowerStore';
import { useIsDemoSession } from '../core';

export function useDragonTowerHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useDragonTowerStore((s) => s.demoHistory);
  const realHistory = useDragonTowerStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'dragon-tower',
        gameName: 'Dragon Tower',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}

