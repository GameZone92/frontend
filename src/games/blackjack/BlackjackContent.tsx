import { useEffect } from 'react';
import { useHasUser } from '../core/platform';
import { useBlackjackStore } from './store/blackjackStore';
import { BlackjackFrame } from './components/BlackjackFrame';
import { useSound } from './hooks/useSound';

export function BlackjackContent() {
  useSound();
  
  const isAuthed = useHasUser();
  const hydrate = useBlackjackStore((s) => s.hydrate);
  const reset = useBlackjackStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    reset();
  }, [isAuthed, hydrate, reset]);

  return <BlackjackFrame />;
}
