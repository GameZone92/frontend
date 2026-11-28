import { useIsDemoSession } from '../../core/platform';
import { useColorDiceStore } from '../store/colorDiceStore';
import type { ColorDiceRound } from '../types';

/** The rounds shown to the player: local demo rounds in demo mode, server rounds otherwise. */
export function useColorDiceRounds(): ColorDiceRound[] {
  const isDemo = useIsDemoSession();
  const demoHistory = useColorDiceStore((s) => s.demoHistory);
  const history = useColorDiceStore((s) => s.history);
  return isDemo ? demoHistory : history;
}
