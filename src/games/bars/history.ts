import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useBarsStore } from './store/barsStore';
import { BARS_GAME_ID, BARS_GAME_NAME } from './fair';

export function useBarsHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useBarsStore((s) => s.demoHistory);
  const realHistory = useBarsStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: BARS_GAME_ID,
        gameName: BARS_GAME_NAME,
        bet: r.bet,
        multiplier: r.multiplier,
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
