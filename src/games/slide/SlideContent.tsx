import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { SlideFrame } from './components/SlideFrame';
import { useSlideLoop } from './hooks/useSlideLoop';
import { useSound } from './hooks/useSound';
import { useSlideStore } from './store/slideStore';

export function SlideContent() {
  useSound();
  useSlideLoop();
  const isAuthed = useGameAuthed();
  const reset = useSlideStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <SlideFrame />;
}
