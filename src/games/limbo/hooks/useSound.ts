import { useGameSound } from '../../core';
import { useLimboStore, type LimboState } from '../store/limboStore';

const resultId = (s: LimboState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.rolled}-${last.target}` : null;
};

function detect(prev: LimboState, next: LimboState) {
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  return last.kind === 'win' ? { chirp: last.target } : { boom: true };
}

export function useSound(): void {
  useGameSound(useLimboStore, detect);
}
