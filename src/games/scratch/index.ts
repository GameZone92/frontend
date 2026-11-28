import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { ScratchThumbnail } from './components/ScratchThumbnail';
import { useScratchHistory } from './history';
import { SCRATCH_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const ScratchContent = lazy(() =>
  import('./ScratchContent').then((m) => ({ default: m.ScratchContent })),
);

const ScratchFairResultView = lazy(() =>
  import('./fair/ScratchFairResult').then((m) => ({ default: m.ScratchFairResultView })),
);

export const scratchGame: GameDefinition = {
  id: 'scratch',
  name: 'Scratch',
  description:
    'Buy a card, scratch nine foil panels — match three symbols to win up to 100x.',
  tag: 'Instant',
  subtitle: 'Match Three',
  Content: ScratchContent,
  rules: SCRATCH_RULES,
  useHistory: useScratchHistory,
  FairResultView: ScratchFairResultView,

  badge: 'new',
  accent: 'green',
  accentGradient: 'from-accent-green/25 via-emerald-500/15 to-teal-500/10',
  Thumbnail: ScratchThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
