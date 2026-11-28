import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { usePlinkoStore } from './store/plinkoStore';
import { useDemoEnabled } from '../core';

export function usePlinkoHistory(): UnifiedRound[] {
  const isDemo = useDemoEnabled();
  const demoHistory = usePlinkoStore((s) => s.demoHistory);
  const realHistory = usePlinkoStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'plinko',
        gameName: 'Plinko',
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
