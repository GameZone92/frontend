import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useMinesStore } from './store/minesStore';

export function useMinesHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useMinesStore((s) => s.demoHistory);
  const realHistory = useMinesStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'mines',
        gameName: 'Mines',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
