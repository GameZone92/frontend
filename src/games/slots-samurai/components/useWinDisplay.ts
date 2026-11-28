import { useMemo } from 'react';
import { slotEngine, type LineWin } from '../engine';
import { useSlotsSamuraiStore } from '../store/slotsSamuraiStore';

export interface WinDisplay {
  /** Line wins of the settled spin, straight from the engine (empty while spinning). */
  wins: readonly LineWin[];
  /** Every reel has stopped on a winning result: draw the paylines and highlights. */
  showWins: boolean;
}

/**
 * The win on show. Paylines and highlights appear once every reel has stopped
 * and the spin is settled, all winning combinations at once, and stay until the
 * next spin starts (they clear the moment the reels move again). A result
 * restored after a reload is not replayed.
 */
export function useWinDisplay(): WinDisplay {
  const round = useSlotsSamuraiStore((s) => s.game.current);
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const stoppedReels = useSlotsSamuraiStore((s) => s.stoppedReels);
  const spinNo = useSlotsSamuraiStore((s) => s.spinNo);

  const resting = spinNo > 0 && state !== 'SPINNING' && state !== 'STOPPING' && stoppedReels >= slotEngine.config.reels && !!round?.credited;
  const outcome = round?.outcome;
  const wins = useMemo(() => (resting && outcome ? outcome.lineWins : []), [resting, outcome]);
  return { wins, showWins: resting && wins.length > 0 };
}
