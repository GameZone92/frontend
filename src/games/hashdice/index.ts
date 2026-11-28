import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { HashDiceThumbnail } from './components/HashDiceThumbnail';
import { useHashDiceHistory } from './history';
import { HASH_DICE_RULES } from './rules';
// Registers the game with the provably-fair verifier
import './fair';

const HashDiceContent = lazy(() =>
  import('./HashDiceContent').then((m) => ({ default: m.HashDiceContent })),
);

const HashDiceFairResultView = lazy(() =>
  import('./fair/HashDiceFairResult').then((m) => ({ default: m.HashDiceFairResultView })),
);

export const hashDiceGame: GameDefinition = {
  id: 'hashdice',
  name: 'Hash Dice',
  description: 'Predict the 5-digit outcome from cryptographic SHA-256 hashes.',
  tag: 'Hash Game',
  subtitle: 'Provably Fair Hash Roll',
  Content: HashDiceContent,
  rules: HASH_DICE_RULES,
  useHistory: useHashDiceHistory,
  FairResultView: HashDiceFairResultView,

  badge: 'new',
  featured: true,
  accent: 'cyan',
  accentGradient: 'from-accent-cyan/25 via-accent-blue/15 to-accent-purple/15',
  Thumbnail: HashDiceThumbnail,
  price: '$3999',
  originalPrice: '$7999',
};
