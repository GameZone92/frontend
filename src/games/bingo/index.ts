import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { BingoThumbnail } from './components/BingoThumbnail';
import { useBingoHistory } from './history';
import { BINGO_RULES } from './rules';
// Registers the game with the provably-fair verifier
import './fair';

const BingoContent = lazy(() =>
  import('./BingoContent').then((m) => ({ default: m.BingoContent })),
);

export const bingoGame: GameDefinition = {
  id: 'bingo',
  name: 'Bingo',
  description: 'Classic 5x5 Bingo with provably fair 20-ball draws and up to 10,000x line payouts.',
  tag: 'Lottery',
  subtitle: 'Provably Fair Ball Draw',
  Content: BingoContent,
  rules: BINGO_RULES,
  useHistory: useBingoHistory,

  badge: 'new',
  featured: true,
  accent: 'green',
  accentGradient: 'from-emerald-500/25 via-teal-500/15 to-cyan-500/15',
  Thumbnail: BingoThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
