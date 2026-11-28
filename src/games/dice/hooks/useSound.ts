import { useGameSound } from '../../core';
import { useDiceStore, type DiceState } from '../store/diceStore';

const resultId = (s: DiceState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.roll}-${last.target}-${last.mode}` : null;
};

function detect(prev: DiceState, next: DiceState) {
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
}

export function useSound(): void {
  useGameSound(useDiceStore, detect);
}
