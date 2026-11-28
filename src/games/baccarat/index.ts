import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { BaccaratThumbnail } from './components/BaccaratThumbnail';
import { useBaccaratHistory } from './history';
import { BACCARAT_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const BaccaratContent = lazy(() =>
  import('./BaccaratContent').then((m) => ({ default: m.BaccaratContent })),
);

const BaccaratFairResultView = lazy(() =>
  import('./fair/BaccaratFairResult').then((m) => ({ default: m.BaccaratFairResultView })),
);

export const baccaratGame: GameDefinition = {
  id: 'baccarat',
  name: 'Baccarat',
  description: 'Bet Player, Banker, or Tie — closest to 9 wins, tie pays 8:1.',
  tag: 'Cards',
  subtitle: 'Player or Banker',
  Content: BaccaratContent,
  rules: BACCARAT_RULES,
  useHistory: useBaccaratHistory,
  FairResultView: BaccaratFairResultView,

  badge: 'new',
  accent: 'red',
  accentGradient: 'from-accent-red/25 via-accent-gold/15 to-accent-cyan/15',
  Thumbnail: BaccaratThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
