import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { PlinkoFrame } from './components/PlinkoFrame';
import { usePlinkoStore } from './store/plinkoStore';

export function PlinkoContent() {
  const isAuthed = useGameAuthed();
  const reset = usePlinkoStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <PlinkoFrame />;
}

