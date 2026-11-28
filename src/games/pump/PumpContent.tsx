import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { PumpFrame } from './components/PumpFrame';
import { usePumpSound } from './hooks/useSound';
import { usePumpStore } from './store/pumpStore';

export function PumpContent() {
  usePumpSound();
  const isAuthed = useGameAuthed();
  const reset = usePumpStore((s) => s.reset);
  const hydrate = usePumpStore((s) => s.hydrate);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    } else {
      void hydrate();
    }
  }, [isAuthed, reset, hydrate]);

  return <PumpFrame />;
}
