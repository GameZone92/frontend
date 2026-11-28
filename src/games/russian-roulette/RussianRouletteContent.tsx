import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { RussianRouletteFrame } from './components/RussianRouletteFrame';
import { useSound } from './hooks/useSound';
import { useRussianRouletteStore } from './store/russianRouletteStore';

export function RussianRouletteContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hydrate = useRussianRouletteStore((s) => s.hydrate);
  const reset = useRussianRouletteStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    reset();
  }, [hydrate, isAuthed, reset]);

  return <RussianRouletteFrame />;
}
