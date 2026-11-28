import { useGameSound, type SoundCue } from '../../core';
import { useBlackjackStore, type BlackjackState } from '../store/blackjackStore';

const cardCount = (s: BlackjackState) => s.playerHand.length + s.dealerHand.length;

const resultId = (s: BlackjackState) => {
  const last = s.lastResult;
  return last ? `${last.kind}-${last.outcome}-${last.playerTotal}-${last.dealerTotal}` : null;
};

/** Card dealt → chirp 1.3; settled → win chirp (3 on blackjack), push chirp or bust boom. */
function detect(prev: BlackjackState, next: BlackjackState): SoundCue | null {
  const cue: SoundCue = {};
  const count = cardCount(next);
  if (count > cardCount(prev) && count > 0) cue.chirp = 1.3;

  const last = next.lastResult;
  if (last && resultId(prev) !== resultId(next)) {
    if (last.kind === 'win') cue.chirp = last.outcome === 'player-blackjack' ? 3 : 1.8;
    else if (last.kind === 'push') cue.chirp = 1.1;
    else cue.boom = true;
  }
  return cue.chirp != null || cue.boom ? cue : null;
}

export function useSound(): void {
  useGameSound(useBlackjackStore, detect);
}
