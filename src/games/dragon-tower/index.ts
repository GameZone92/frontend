import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DragonTowerThumbnail } from './components/DragonTowerThumbnail';
import { useDragonTowerHistory } from './history';
import { DRAGON_TOWER_RULES } from './rules';
import './fair';

const DragonTowerContent = lazy(() =>
  import('./DragonTowerContent').then((m) => ({ default: m.DragonTowerContent })),
);

const DragonTowerFairResultView = lazy(() =>
  import('./fair/DragonTowerFairResult').then((m) => ({
    default: m.DragonTowerFairResultView,
  })),
);

export const dragonTowerGame: GameDefinition = {
  id: 'dragon-tower',
  name: 'Dragon Tower',
  description:
    'Climb the 9-level Dragon Tower. Find dragon eggs to multiply your treasure, dodge deadly skulls, and cash out at any level.',
  tag: 'Tower',
  subtitle: 'Stake Dragon Tower',
  Content: DragonTowerContent,
  rules: DRAGON_TOWER_RULES,
  useHistory: useDragonTowerHistory,
  FairResultView: DragonTowerFairResultView,

  badge: 'hot',
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-teal-500/15 to-cyan-500/15',
  Thumbnail: DragonTowerThumbnail,
  price: '$4999',
  originalPrice: '$8999',
};
