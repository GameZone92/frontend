import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { PlinkoThumbnail } from './components/PlinkoThumbnail';
import { usePlinkoHistory } from './history';
import { PLINKO_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const PlinkoContent = lazy(() =>
  import('./PlinkoContent').then((m) => ({ default: m.PlinkoContent })),
);

const PlinkoFairResultView = lazy(() =>
  import('./fair/PlinkoFairResult').then((m) => ({ default: m.PlinkoFairResultView })),
);

export const plinkoGame: GameDefinition = {
  id: 'plinko',
  name: 'Plinko',
  description:
    'Drop a ball through a peg triangle — bounces randomly into a multiplier slot. Up to 1000×.',
  tag: 'Physics drop',
  subtitle: 'Peg Triangle',
  Content: PlinkoContent,
  rules: PLINKO_RULES,
  useHistory: usePlinkoHistory,
  FairResultView: PlinkoFairResultView,

  badge: 'new',
  accent: 'pink',
  accentGradient: 'from-accent-pink/25 via-accent-red/12 to-accent-gold/15',
  Thumbnail: PlinkoThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
