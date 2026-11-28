import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useInOutStore } from './store/inOutStore';
import { useIsDemoSession } from '../core/platform';

export function useInOutHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useInOutStore((s) => s.history);
  const demoHistory = useInOutStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'in-out' as const,
        gameName: 'In-Out',
        bet: r.betAmount,
        multiplier: r.multiplier,
        outcome: r.status === 'won' ? 'win' : 'loss',
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
