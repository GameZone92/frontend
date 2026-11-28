import { useMemo } from 'react';
import { useIsDemoSession } from '../core/platform';
import type { UnifiedRound } from '../core/types';
import { BUBBLE_SHOOTER_GAME_ID, BUBBLE_SHOOTER_GAME_NAME } from './fair';
import { useBubbleShooterStore } from './store/bubbleShooterStore';

export function useBubbleShooterHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const bets = useBubbleShooterStore((s) => (isDemo ? s.demoHistory : s.history));
  return useMemo(
    () =>
      bets.map((r) => ({
        id: r.id,
        gameId: BUBBLE_SHOOTER_GAME_ID,
        gameName: BUBBLE_SHOOTER_GAME_NAME,
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
      })),
    [bets],
  );
}
