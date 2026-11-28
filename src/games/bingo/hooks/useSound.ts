import { useGameSound } from '../../core';
import { useBingoStore, type BingoState } from '../store/bingoStore';

function detect(prev: BingoState, next: BingoState) {
  if (prev.status === 'drawing' && next.status === 'settled' && next.lastResult) {
    const { totalPayout, totalMultiplier } = next.lastResult;
    return totalPayout > 0 ? { chirp: totalMultiplier } : { boom: true };
  }
  if (next.status === 'drawing' && next.revealCount > prev.revealCount) {
    return { chirp: 1.4 + (next.revealCount % 4) * 0.15 };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useBingoStore, detect);
}
