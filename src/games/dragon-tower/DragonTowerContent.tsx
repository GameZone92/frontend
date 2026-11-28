import { DragonTowerFrame } from './components/DragonTowerFrame';
import { useSound } from './hooks/useSound';

export function DragonTowerContent() {
  useSound();
  return <DragonTowerFrame />;
}
