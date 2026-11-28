import { useGameSound } from '../../core';
import { useSlideStore, type SlideState } from '../store/slideStore';

const resultId = (s: SlideState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.rolled}-${last.target}` : null;
};

function detect(prev: SlideState, next: SlideState) {
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  return last.kind === 'win' ? { chirp: last.target } : { boom: true };
}

export function useSound(): void {
  useGameSound(useSlideStore, detect);
}
