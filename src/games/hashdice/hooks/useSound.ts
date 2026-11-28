import { useGameSound } from '../../core';
import { useHashDiceStore, type HashDiceState } from '../store/hashDiceStore';

const resultId = (s: HashDiceState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.roll}-${last.target}-${last.mode}` : null;
};

function detect(prev: HashDiceState, next: HashDiceState) {
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
}

export function useSound(): void {
  useGameSound(useHashDiceStore, detect);
}
