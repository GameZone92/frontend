import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { FishPrawnCrabThumbnail } from './components/FishPrawnCrabThumbnail';
import { useFishPrawnCrabHistory } from './history';
import { FISH_PRAWN_CRAB_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const FishPrawnCrabContent = lazy(() =>
  import('./FishPrawnCrabContent').then((m) => ({ default: m.FishPrawnCrabContent })),
);

export const fishPrawnCrabGame: GameDefinition = {
  id: 'fish-prawn-crab',
  name: 'Fish Prawn Crab',
  description: 'Three dice, six symbols — back the symbols, pairs, combinations and colors you think will land.',
  tag: 'Dice',
  subtitle: 'Back your symbols',
  Content: FishPrawnCrabContent,
  rules: FISH_PRAWN_CRAB_RULES,
  useHistory: useFishPrawnCrabHistory,

  badge: 'new',
  accent: 'green',
  accentGradient: 'from-rose-500/25 via-emerald-500/15 to-sky-500/15',
  Thumbnail: FishPrawnCrabThumbnail,
  price: '$4999',
  originalPrice: '$9999',
  isDemo: true,
};
