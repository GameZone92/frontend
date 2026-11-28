import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { TowerThumbnail } from './components/TowerThumbnail';
import { useTowerHistory } from './history';
import { TOWER_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const TowerContent = lazy(() =>
  import('./TowerContent').then((m) => ({ default: m.TowerContent })),
);

const TowerFairResultView = lazy(() =>
  import('./fair/TowerFairResult').then((m) => ({ default: m.TowerFairResultView })),
);

export const towerGame: GameDefinition = {
  id: 'tower',
  name: 'Tower',
  description:
    'Climb row by row — every safe tile compounds, one mine ends the run.',
  tag: 'Climb',
  subtitle: 'Climb the Tower',
  Content: TowerContent,
  rules: TOWER_RULES,
  useHistory: useTowerHistory,
  FairResultView: TowerFairResultView,

  badge: 'new',
  accent: 'red',
  accentGradient: 'from-accent-red/25 via-accent-pink/15 to-accent-gold/15',
  Thumbnail: TowerThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
