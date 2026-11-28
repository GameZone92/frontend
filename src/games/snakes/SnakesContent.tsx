import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { SnakesFrame } from './components/SnakesFrame';
import { useSound } from './hooks/useSound';
import { useSnakesStore } from './store/snakesStore';

export function SnakesContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hydrate = useSnakesStore((s) => s.hydrate);
  const reset = useSnakesStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
    } else {
      reset();
    }
  }, [hydrate, isAuthed, reset]);

  return <SnakesFrame />;
}
