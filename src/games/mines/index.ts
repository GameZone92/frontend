import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { MinesThumbnail } from './components/MinesThumbnail';
import { useMinesHistory } from './history';
import { MINES_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const MinesContent = lazy(() =>
  import('./MinesContent').then((m) => ({ default: m.MinesContent })),
);

const MinesFairResultView = lazy(() =>
  import('./fair/MinesFairResult').then((m) => ({ default: m.MinesFairResultView })),
);

export const minesGame: GameDefinition = {
  id: 'mines',
  name: 'Mines',
  description: 'Reveal safe tiles, avoid the bombs — cash out anytime.',
  tag: 'Grid',
  subtitle: 'Single-Player Mines',
  Content: MinesContent,
  rules: MINES_RULES,
  useHistory: useMinesHistory,
  FairResultView: MinesFairResultView,

  badge: 'new',
  featured: true,
  accent: 'pink',
  accentGradient: 'from-accent-pink/25 via-accent-red/15 to-accent-purple/20',
  Thumbnail: MinesThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
