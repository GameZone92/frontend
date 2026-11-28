import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { CoinflipThumbnail } from './components/CoinflipThumbnail';
import { useCoinflipHistory } from './history';
import { COINFLIP_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const CoinflipContent = lazy(() =>
  import('./CoinflipContent').then((m) => ({ default: m.CoinflipContent })),
);

const CoinflipFairResultView = lazy(() =>
  import('./fair/CoinflipFairResult').then((m) => ({ default: m.CoinflipFairResultView })),
);

export const coinflipGame: GameDefinition = {
  id: 'coinflip',
  name: 'Coin Flip',
  description:
    'Call heads or tails — every correct call compounds at 1.92× until you bust or cash out.',
  tag: 'Streak',
  subtitle: 'Heads or Tails',
  Content: CoinflipContent,
  rules: COINFLIP_RULES,
  useHistory: useCoinflipHistory,
  FairResultView: CoinflipFairResultView,

  badge: 'new',
  accent: 'yellow',
  accentGradient: 'from-accent-yellow/25 via-accent-gold/15 to-accent-red/10',
  Thumbnail: CoinflipThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
