import { useMemo } from 'react';
import { useIsDemoSession } from '../core';
import type { UnifiedRound } from '../core/types';
import { RPS_GAME_ID, RPS_GAME_NAME } from './fair';
import { useRpsStore } from './store/rpsStore';
import type { RpsRound } from './types';

/** Runs of the current mode: local ones in demo mode, the backend's otherwise. */
export function useRpsRuns(): RpsRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useRpsStore((s) => s.demoHistory);
  const realHistory = useRpsStore((s) => s.history);
  return isDemo ? demoHistory : realHistory;
}

export function useRpsHistory(): UnifiedRound[] {
  const history = useRpsRuns();
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: RPS_GAME_ID,
        gameName: RPS_GAME_NAME,
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [history],
  );
}
