import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { VideopokerFrame } from './components/VideopokerFrame';
import { useSound } from './hooks/useSound';
import { useVideopokerStore } from './store/videopokerStore';

export function VideopokerContent() {
  useSound();

  const isAuthed = useGameAuthed();
  const hydrate = useVideopokerStore((s) => s.hydrate);
  const reset = useVideopokerStore((s) => s.reset);

  useEffect(() => {
    if (isAuthed) {
      void hydrate();
      return;
    }
    reset();
  }, [isAuthed, hydrate, reset]);

  return <VideopokerFrame />;
}
