import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { HiloThumbnail } from './components/HiloThumbnail';
import { useHiloHistory } from './history';
import { HILO_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const HiloContent = lazy(() =>
  import('./HiloContent').then((m) => ({ default: m.HiloContent })),
);

const HiloFairResultView = lazy(() =>
  import('./fair/HiloFairResult').then((m) => ({ default: m.HiloFairResultView })),
);

export const hiloGame: GameDefinition = {
  id: 'hilo',
  name: 'Hi-Lo',
  description:
    'Guess whether the next card is higher or lower — compound or cash out.',
  tag: 'Cards',
  subtitle: 'Higher or Lower',
  Content: HiloContent,
  rules: HILO_RULES,
  useHistory: useHiloHistory,
  FairResultView: HiloFairResultView,

  badge: 'new',
  accent: 'cyan',
  accentGradient: 'from-accent-cyan/25 via-accent-blue/15 to-accent-green/15',
  Thumbnail: HiloThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
