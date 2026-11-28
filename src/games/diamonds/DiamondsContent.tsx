import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { DiamondsFrame } from './components/DiamondsFrame';
import { useSound } from './hooks/useSound';
import { useDiamondsStore } from './store/diamondsStore';

export function DiamondsContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useDiamondsStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <DiamondsFrame />;
}
