import { useGameSound } from '../../core';
import { useMinesStore, type MinesState } from '../store/minesStore';

function detect(prev: MinesState, next: MinesState) {
  if (prev.status === 'playing' && next.status === 'won') {
    return next.lastResult ? { chirp: next.lastResult.multiplier * 1.4 } : null;
  }
  if (prev.status === 'playing' && next.status === 'lost') return { boom: true };
  if (next.status === 'playing' && next.revealed.length > prev.revealed.length) {
    return { chirp: Math.max(1, next.currentMultiplier) };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useMinesStore, detect);
}
