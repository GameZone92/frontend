import { useMemo } from 'react';
import { useIsDemoSession } from '../core';
import type { UnifiedRound } from '../core/types';
import { RUSSIAN_ROULETTE_GAME_ID, RUSSIAN_ROULETTE_GAME_NAME } from './fair';
import { useRussianRouletteStore } from './store/russianRouletteStore';
import type { RouletteRound } from './types';

/** Rounds of the current mode: demo ones in demo mode, signed-in ones otherwise. */
export function useRouletteRounds(): RouletteRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useRussianRouletteStore((s) => s.demoHistory);
  const history = useRussianRouletteStore((s) => s.history);
  return isDemo ? demoHistory : history;
}

export function useRussianRouletteHistory(): UnifiedRound[] {
  const history = useRouletteRounds();
  return useMemo(
    () =>
      history.map((r) => ({
        id: r.id,
        gameId: RUSSIAN_ROULETTE_GAME_ID,
        gameName: RUSSIAN_ROULETTE_GAME_NAME,
        bet: r.bet,
        multiplier: r.multiplier,
        outcome: r.outcome,
        payout: r.payout,
        timestamp: r.timestamp,
        serverSeed: r.serverSeed,
        serverSeedHash: r.serverSeedHash,
        clientSeed: r.clientSeed,
        nonce: r.nonce,
      })),
    [history],
  );
}
