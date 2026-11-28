import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DoubleThumbnail } from './components/DoubleThumbnail';
import { useDoubleHistory } from './history';
import { DOUBLE_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const DoubleContent = lazy(() =>
  import('./DoubleContent').then((m) => ({ default: m.DoubleContent })),
);

const DoubleFairResultView = lazy(() =>
  import('./fair/DoubleFairResult').then((m) => ({ default: m.DoubleFairResultView })),
);

export const doubleGame: GameDefinition = {
  id: 'double',
  name: 'Double',
  description:
    'Pick red, black or the rare green — the carousel spins and lands on one tile.',
  tag: 'Color spin',
  subtitle: 'Color Carousel',
  Content: DoubleContent,
  rules: DOUBLE_RULES,
  useHistory: useDoubleHistory,
  FairResultView: DoubleFairResultView,

  badge: 'new',
  accent: 'red',
  accentGradient: 'from-accent-red/25 via-accent-yellow/12 to-accent-green/15',
  Thumbnail: DoubleThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
