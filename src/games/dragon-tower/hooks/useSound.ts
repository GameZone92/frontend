import { useGameSound } from '../../core';
import { useDragonTowerStore, type DragonTowerState } from '../store/dragonTowerStore';

const resultId = (s: DragonTowerState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.rowsCleared}-${last.multiplier}` : null;
};

function detect(prev: DragonTowerState, next: DragonTowerState) {
  const last = next.lastResult;
  if (last && resultId(prev) !== resultId(next)) {
    return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
  }
  if (next.status === 'playing' && next.currentRow > prev.currentRow) {
    return { chirp: Math.max(1, 1 + next.currentRow * 0.35) };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useDragonTowerStore, detect);
}

