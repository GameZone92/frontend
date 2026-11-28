import { useMemo } from 'react';
import type { UnifiedRound } from '../core/types';
import { useMolesStore } from './store/molesStore';

export function useMolesHistory(): UnifiedRound[] {
  const history = useMolesStore((state) => state.history);
  return useMemo(() => history, [history]);
}
