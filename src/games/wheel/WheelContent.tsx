import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { WheelFrame } from './components/WheelFrame';
import { useSound } from './hooks/useSound';
import { useWheelStore } from './store/wheelStore';

export function WheelContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const reset = useWheelStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  return <WheelFrame />;
}
