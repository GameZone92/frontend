import { useEffect } from 'react';
import { useGameAuthed, useHasUser, useIsDemoSession } from '../core';
import { DartsFrame } from './components/DartsFrame';
import { useSound } from './hooks/useSound';
import { useDartsStore } from './store/dartsStore';
import './skin.css';

export function DartsContent() {
  useSound();
  const isAuthed = useGameAuthed();
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();

  useEffect(() => {
    const store = useDartsStore.getState();
    if (!isAuthed) {
      store.reset();
      return;
    }
    if (isDemo || !hasUser) return;
    // Settle a dart game left open on the server, then load the player's history.
    void store.resumeActive().then(() => useDartsStore.getState().fetchHistory());
  }, [isAuthed, hasUser, isDemo]);

  return <DartsFrame />;
}
