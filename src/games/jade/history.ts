import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useJadeStore } from './store/jadeStore';

export function useJadeHistory(): UnifiedRound[] {
  const history = useJadeStore((state) => state.history);
  return useMemo(() => history, [history]);
}
