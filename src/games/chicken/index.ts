import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { ChickenThumbnail } from './components/ChickenThumbnail';
import { useChickenHistory } from './history';
import { CHICKEN_RULES } from './rules';
// Registers the game with the provably-fair verifier
import './fair';

const ChickenContent = lazy(() =>
  import('./ChickenContent').then((m) => ({ default: m.ChickenContent })),
);

const ChickenFairResultView = lazy(() =>
  import('./fair/ChickenFairResult').then((m) => ({ default: m.ChickenFairResultView })),
);

export const chickenGame: GameDefinition = {
  id: 'chicken',
  name: 'Chicken',
  description:
    'Guide the chicken across the road — dodge oncoming cars and cash out multiplying profits!',
  tag: 'Original',
  subtitle: 'Cross the Road',
  Content: ChickenContent,
  rules: CHICKEN_RULES,
  useHistory: useChickenHistory,
  FairResultView: ChickenFairResultView,

  badge: 'hot',
  accent: 'green',
  accentGradient: 'from-blue-600/25 via-amber-500/15 to-emerald-500/15',
  Thumbnail: ChickenThumbnail,
  price: '$4999',
  originalPrice: '$8999',
};
