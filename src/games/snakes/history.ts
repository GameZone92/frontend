import { useSnakesStore } from './store/snakesStore';
import type { UnifiedRound } from '../core/types';

export function useSnakesHistory(): UnifiedRound[] {
  return useSnakesStore((s) => s.history);
}
