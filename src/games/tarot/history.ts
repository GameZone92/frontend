import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { isDemoSession } from '../core/platform';
import { useTarotStore, TAROT_GAME_ID, TAROT_GAME_NAME } from './store/tarotStore';

export function useTarotHistory(): UnifiedRound[] {
  const isDemo = isDemoSession();
  const demoHistory = useTarotStore((s) => s.demoHistory);
  const realHistory = useTarotStore((s) => s.history);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: TAROT_GAME_ID,
        gameName: TAROT_GAME_NAME,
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

