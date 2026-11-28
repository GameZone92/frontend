import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { SlotsSamuraiThumbnail } from './components/SlotsSamuraiThumbnail';
import { useSlotsSamuraiHistory } from './history';
import { SLOTS_SAMURAI_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const SlotsSamuraiContent = lazy(() => import('./SlotsSamuraiContent').then((m) => ({ default: m.SlotsSamuraiContent })));

export const slotsSamuraiGame: GameDefinition = {
  id: 'slots-samurai',
  name: 'Slots Samurai',
  description:
    'A 5×3, 40-line video slot in a crimson-and-gold Japanese temple: Wilds and Scatter Free Spins with ×2 wins.',
  tag: 'Slots',
  subtitle: '5×3 · 40 lines',
  Content: SlotsSamuraiContent,
  rules: SLOTS_SAMURAI_RULES,
  useHistory: useSlotsSamuraiHistory,
  accent: 'red',
  accentGradient: 'from-red-600/30 via-amber-500/20 to-rose-500/15',
  badge: 'new',
  Thumbnail: SlotsSamuraiThumbnail,
  isDemo: true,
};
