import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { MinesFrame } from './components/MinesFrame';
import { useSound } from './hooks/useSound';
import { useMinesStore } from './store/minesStore';

export function MinesContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hydrate = useMinesStore((s) => s.hydrate);
  const resetSession = useMinesStore((s) => s.resetSession);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    resetSession();
  }, [hydrate, isAuthed, resetSession]);

  return <MinesFrame />;
}
