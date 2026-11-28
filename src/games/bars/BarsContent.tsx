import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { BarsFrame } from './components/BarsFrame';
import { useSound } from './hooks/useSound';
import { useBarsStore } from './store/barsStore';

export function BarsContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useBarsStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <BarsFrame />;
}
