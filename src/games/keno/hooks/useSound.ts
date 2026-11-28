import { useGameSound } from '../../core';
import { useKenoStore, type KenoState } from '../store/kenoStore';

const resultId = (s: KenoState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.multiplier}-${last.hits}` : null;
};

function detect(prev: KenoState, next: KenoState) {
  const last = next.lastResult;
  if (last && resultId(prev) !== resultId(next)) {
    return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
  }
  if (next.status === 'drawing' && next.revealCount > prev.revealCount) {
    return { chirp: 1.4 + (next.revealCount % 4) * 0.15 };
  }
  return null;
}

export function useSound(): void {
  useGameSound(useKenoStore, detect);
}
