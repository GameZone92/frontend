import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useParityStore } from './store/parityStore';
import { PARITY_GAME_ID, PARITY_GAME_NAME } from './fair';

export function useParityHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useParityStore((s) => s.demoHistory);
  const realHistory = useParityStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: PARITY_GAME_ID,
        gameName: PARITY_GAME_NAME,
        bet: r.totalStake,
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

