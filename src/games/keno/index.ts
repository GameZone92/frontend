import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { KenoThumbnail } from './components/KenoThumbnail';
import { useKenoHistory } from './history';
import { KENO_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const KenoContent = lazy(() =>
  import('./KenoContent').then((m) => ({ default: m.KenoContent })),
);

const KenoFairResultView = lazy(() =>
  import('./fair/KenoFairResult').then((m) => ({ default: m.KenoFairResultView })),
);

export const kenoGame: GameDefinition = {
  id: 'keno',
  name: 'Keno',
  description:
    'Pick up to 10 numbers — 20 are drawn from 80. Payout scales with your hits.',
  tag: 'Lottery',
  subtitle: 'Pick Your Numbers',
  Content: KenoContent,
  rules: KENO_RULES,
  useHistory: useKenoHistory,
  FairResultView: KenoFairResultView,

  badge: 'new',
  accent: 'blue',
  accentGradient: 'from-accent-blue/25 via-accent-cyan/15 to-accent-purple/15',
  Thumbnail: KenoThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
