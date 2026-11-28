import { useGameSound } from '../../core';
import { useCoinflipStore, type CoinflipState } from '../store/coinflipStore';

const resultId = (s: CoinflipState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.multiplier}-${last.steps}` : null;
};

/** Chirp on every correct call and on cash-out; boom on a bust. */
function detect(prev: CoinflipState, next: CoinflipState) {
  if (next.status === 'playing' && next.steps > prev.steps) {
    return { chirp: next.multiplier };
  }
  const last = next.lastResult;
  if (!last || resultId(prev) === resultId(next)) return null;
  return last.kind === 'win' ? { chirp: last.multiplier } : { boom: true };
}

export function useSound(): void {
  useGameSound(useCoinflipStore, detect);
}
