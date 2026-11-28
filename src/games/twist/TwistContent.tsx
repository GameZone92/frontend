import { useEffect } from 'react';
import { useGameAuthed } from '../core';
import { TwistFrame } from './components/TwistFrame';
import { useTwistSound } from './hooks/useTwistSound';
import { useTwistStore } from './store/twistStore';
import './skin.css';

let isPageReloading = false;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    isPageReloading = true;
  });
}

export function TwistContent() {
  // Plays the game's sounds from store changes for as long as the game is on screen.
  useTwistSound();
  const isAuthed = useGameAuthed();
  const reset = useTwistStore((s) => s.reset);

  useEffect(() => {
    if (!isAuthed) {
      reset();
    }
  }, [isAuthed, reset]);

  // Handle switching to another game vs page reload:
  // If user navigates away to another game, forfeit active round without cashing out.
  // If user simply reloads/refreshes page, retain active game state.
  useEffect(() => {
    return () => {
      if (!isPageReloading && window.location.pathname !== '/game/twist') {
        const store = useTwistStore.getState();
        if (store.status === 'active') {
          void store.resetGame();
        }
      }
    };
  }, []);

  return <TwistFrame />;
}

