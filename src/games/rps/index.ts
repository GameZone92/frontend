import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { RpsThumbnail } from './components/RpsThumbnail';
import { useRpsHistory } from './history';
import { RPS_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const RpsContent = lazy(() =>
  import('./RpsContent').then((m) => ({ default: m.RpsContent })),
);

export const rpsGame: GameDefinition = {
  id: 'rps',
  name: 'Rock Paper Scissors',
  description:
    "Beat the dealer's hand to double up, throw again on a draw, cash out any time.",
  tag: 'Streak',
  subtitle: 'Throw & Double',
  Content: RpsContent,
  rules: RPS_RULES,
  useHistory: useRpsHistory,

  badge: 'new',
  accent: 'purple',
  accentGradient: 'from-accent-purple/25 via-accent-pink/15 to-accent-gold/15',
  Thumbnail: RpsThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
