import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useTwistStore, TWIST_GAME_ID, TWIST_GAME_NAME } from './store/twistStore';

export function useTwistHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useTwistStore((s) => s.demoHistory);
  const realHistory = useTwistStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: TWIST_GAME_ID,
        gameName: TWIST_GAME_NAME,
        bet: r.bet,
        multiplier: r.cashoutMultiplier,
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

