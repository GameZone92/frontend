import { useEffect } from 'react';
import { ColorOrbitFrame } from './components/ColorOrbitFrame';
import { useSound } from './hooks/useSound';
import { useColorOrbitStore } from './store/colorOrbitStore';

export function ColorOrbitContent() {
  useSound();

  // Leaving the game settles a spin in progress.
  useEffect(() => useColorOrbitStore.getState().stop, []);

  return <ColorOrbitFrame />;
}
