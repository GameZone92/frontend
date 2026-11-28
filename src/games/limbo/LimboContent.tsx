import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { LimboFrame } from './components/LimboFrame';
import { useSound } from './hooks/useSound';
import { useLimboStore } from './store/limboStore';

export function LimboContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useLimboStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <LimboFrame />;
}
