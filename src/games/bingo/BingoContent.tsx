import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { BingoFrame } from './components/BingoFrame';
import { useSound } from './hooks/useSound';
import { useBingoStore } from './store/bingoStore';

export function BingoContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useBingoStore((s) => s.reset);

  useEffect(() => {
    reset();
  }, [isAuthed, reset]);

  return <BingoFrame />;
}
