import { useGameSound } from '../../core';
import { useVideopokerStore, type VideopokerState } from '../store/videopokerStore';

const resultId = (s: VideopokerState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.handRank}-${last.multiplier}` : null;
};

function detect(prev: VideopokerState, next: VideopokerState) {
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  if (last.kind === 'win') return { chirp: last.multiplier };
  return last.kind === 'push' ? { chirp: 1.2 } : { boom: true };
}

export function useSound(): void {
  useGameSound(useVideopokerStore, detect);
}
