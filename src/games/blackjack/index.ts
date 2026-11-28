import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { BlackjackThumbnail } from './components/BlackjackThumbnail';
import { useBlackjackHistory } from './history';
import { BLACKJACK_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const BlackjackContent = lazy(() =>
  import('./BlackjackContent').then((m) => ({ default: m.BlackjackContent })),
);

const BlackjackFairResultView = lazy(() =>
  import('./fair/BlackjackFairResult').then((m) => ({ default: m.BlackjackFairResultView })),
);

export const blackjackGame: GameDefinition = {
  id: 'blackjack',
  name: 'Blackjack',
  description:
    'Hit 21 before the dealer. Hit, stand, or double — blackjack pays 3:2.',
  tag: 'Cards',
  subtitle: 'Beat the Dealer',
  Content: BlackjackContent,
  rules: BLACKJACK_RULES,
  useHistory: useBlackjackHistory,
  FairResultView: BlackjackFairResultView,

  badge: 'new',
  accent: 'cyan',
  accentGradient: 'from-accent-cyan/25 via-accent-green/15 to-accent-purple/15',
  Thumbnail: BlackjackThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
