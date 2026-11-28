import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { DrillFrame } from './components/DrillFrame';
import { useSound } from './hooks/useSound';
import { useDrillStore } from './store/drillStore';

export function DrillContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useDrillStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <DrillFrame />;
}
