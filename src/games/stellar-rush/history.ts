import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import {
  useStellarRushStore,
} from './store/stellarRushStore';
import {
  STELLAR_RUSH_GAME_ID,
  STELLAR_RUSH_GAME_NAME,
} from './fair';

export function useStellarRushHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useStellarRushStore((s) => s.demoHistory);
  const realHistory = useStellarRushStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: STELLAR_RUSH_GAME_ID,
        gameName: STELLAR_RUSH_GAME_NAME,
        bet: r.bet,
        multiplier: r.finalMultiplier,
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

