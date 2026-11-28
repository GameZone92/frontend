import { useGameSound } from '../../core';
import { useTowerStore, type TowerState } from '../store/towerStore';

const resultId = (s: TowerState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.rowsCleared}-${last.multiplier}` : null;
};

function detect(prev: TowerState, next: TowerState) {
  const last = next.lastResult;
  if (last && resultId(prev) !== resultId(next)) {
    return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
  }
  if (next.status === 'playing' && next.currentRow > prev.currentRow) {
    return { chirp: Math.max(1, 1 + next.currentRow * 0.3) };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useTowerStore, detect);
}
