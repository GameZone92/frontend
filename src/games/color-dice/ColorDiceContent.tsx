import { useEffect } from 'react';
import { useHasUser, useIsDemoSession } from '../core';
import { ColorDiceFrame } from './components/ColorDiceFrame';
import { useSound } from './hooks/useSound';
import { useColorDiceStore } from './store/colorDiceStore';

export function ColorDiceContent() {
  useSound();
  const hasUser = useHasUser();
  const isDemo = useIsDemoSession();

  // Leaving the game stops auto play and settles a roll in progress.
  useEffect(() => useColorDiceStore.getState().stop, []);

  // A signed-in player off demo plays on the server: load their rounds.
  useEffect(() => {
    if (isDemo || !hasUser) return;
    void useColorDiceStore.getState().fetchHistory();
  }, [hasUser, isDemo]);

  return <ColorDiceFrame />;
}
