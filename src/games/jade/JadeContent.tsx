import { JadeFrame } from './components/JadeFrame';
import { useSound } from './hooks/useSound';
import './skin.css';

export function JadeContent() {
  useSound();
  return <JadeFrame />;
}
