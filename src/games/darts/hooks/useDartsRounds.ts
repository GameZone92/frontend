import { useIsDemoSession } from '../../core/platform';
import { useDartsStore } from '../store/dartsStore';
import type { DartsRound } from '../types';

/** The rounds shown to the player: local demo rounds in demo mode, server rounds otherwise. */
export function useDartsRounds(): DartsRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useDartsStore((s) => s.demoHistory);
  const history = useDartsStore((s) => s.history);
  return isDemo ? demoHistory : history;
}
