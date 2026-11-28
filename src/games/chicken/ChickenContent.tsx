import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { ChickenFrame } from './components/ChickenFrame';
import { useChickenStore } from './store/chickenStore';
import { useSound } from './hooks/useSound';

export function ChickenContent() {
  useSound();

  const isAuthed = useGameAuthed();
  const hydrate = useChickenStore((s) => s.hydrate);
  const resetSession = useChickenStore((s) => s.resetSession);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    resetSession();
  }, [hydrate, isAuthed, resetSession]);

  return <ChickenFrame />;
}
