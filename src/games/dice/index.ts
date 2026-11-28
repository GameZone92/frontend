import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { DiceThumbnail } from './components/DiceThumbnail';
import { useDiceHistory } from './history';
import { DICE_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const DiceContent = lazy(() =>
  import('./DiceContent').then((m) => ({ default: m.DiceContent })),
);

const DiceFairResultView = lazy(() =>
  import('./fair/DiceFairResult').then((m) => ({ default: m.DiceFairResultView })),
);

export const diceGame: GameDefinition = {
  id: 'dice',
  name: 'Dice',
  description: 'Pick a target, roll under or over — instant payouts.',
  tag: 'Probability',
  subtitle: 'Roll the Dice',
  Content: DiceContent,
  rules: DICE_RULES,
  useHistory: useDiceHistory,
  FairResultView: DiceFairResultView,

  badge: 'new',
  featured: true,
  accent: 'cyan',
  accentGradient: 'from-accent-cyan/25 via-accent-blue/15 to-accent-purple/15',
  Thumbnail: DiceThumbnail,
  price: '$2999',
  originalPrice: '$5999',
};
