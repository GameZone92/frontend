import { usePumpStore } from './store/pumpStore';
import type { UnifiedRound } from '../core/types';

export function usePumpHistory(): UnifiedRound[] {
  return usePumpStore((s) => s.history);
}
