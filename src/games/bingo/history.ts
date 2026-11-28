import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useBingoStore } from './store/bingoStore';
import { useIsDemoSession } from '../core/platform';

export function useBingoHistory(): UnifiedRound[] {
  const isDemo = useIsDemoSession();
  const realHistory = useBingoStore((s) => s.history);
  const demoHistory = useBingoStore((s) => s.demoHistory);
  const history = isDemo ? demoHistory : realHistory;

  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: 'bingo',
        gameName: 'Bingo',
        bet: r.totalBet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
        serverSeed: r.serverSeed ?? r.fairSeeds?.serverSeed ?? undefined,
        serverSeedHash: r.serverSeedHash ?? r.fairSeeds?.serverSeedHash,
        clientSeed: r.clientSeed ?? r.fairSeeds?.clientSeed,
        nonce: r.nonce ?? r.fairSeeds?.nonce,
      })),
    [history],
  );
}
