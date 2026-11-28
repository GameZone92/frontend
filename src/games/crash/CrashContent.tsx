import { CrashFrame } from './components/CrashFrame';
import { useGameLoop } from './hooks/useGameLoop';
import { useSound } from './hooks/useSound';

export function CrashContent() {
  useGameLoop();
  useSound();

  return <CrashFrame />;
}
