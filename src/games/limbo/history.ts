import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useLimboStore } from './store/limboStore';

export function useLimboHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useLimboStore((s) => s.demoHistory);
  const realHistory = useLimboStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'limbo',
        gameName: 'Limbo',
        bet: r.bet,
        multiplier: r.outcome === 'win' ? r.target : 0,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
