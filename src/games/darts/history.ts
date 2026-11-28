import type { UnifiedRound } from '../core/types';
import { useDartsRounds } from './hooks/useDartsRounds';

export function useDartsHistory(): UnifiedRound[] {
  return useDartsRounds();
}
