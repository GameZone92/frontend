import { KenoFrame } from './components/KenoFrame';
import { useSound } from './hooks/useSound';

export function KenoContent() {
  useSound();
  return <KenoFrame />;
}
