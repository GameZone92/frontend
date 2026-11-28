import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { TarotFrame } from './components/TarotFrame';
import { useTarotSound } from './hooks/useTarotSound';
import { useTarotStore } from './store/tarotStore';
import './skin.css';

export function TarotContent() {
  useTarotSound();
  const isAuthed = useGameAuthed();
  const reset = useTarotStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <TarotFrame />;
}

