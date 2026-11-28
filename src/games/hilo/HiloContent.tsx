import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { HiloFrame } from './components/HiloFrame';
import { useSound } from './hooks/useSound';
import { useHiloStore } from './store/hiloStore';

export function HiloContent() {
  useSound();

  const isAuthed = useGameAuthed();
  const hydrate = useHiloStore((s) => s.hydrate);
  const reset = useHiloStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
    } else {
      reset();
    }
  }, [hydrate, isAuthed, reset]);

  return <HiloFrame />;
}
