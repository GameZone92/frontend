import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { DiceFrame } from './components/DiceFrame';
import { useSound } from './hooks/useSound';
import { useDiceStore } from './store/diceStore';

export function DiceContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useDiceStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <DiceFrame />;
}
