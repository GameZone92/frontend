import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { ColorDiceThumbnail } from './components/ColorDiceThumbnail';
import { useColorDiceHistory } from './history';
import { COLOR_DICE_RULES } from './rules';
// Registers the game with the provably-fair verifier.
import './fair';

const ColorDiceContent = lazy(() =>
  import('./ColorDiceContent').then((m) => ({ default: m.ColorDiceContent })),
);

export const colorDiceGame: GameDefinition = {
  id: 'color-dice',
  name: 'Color Dice',
  description: 'Three dice, six colors — back the colors you think will land, and watch for a spark.',
  tag: 'Dice',
  subtitle: 'Pick your colors',
  Content: ColorDiceContent,
  rules: COLOR_DICE_RULES,
  useHistory: useColorDiceHistory,

  badge: 'new',
  accent: 'yellow',
  accentGradient: 'from-rose-500/25 via-amber-500/15 to-sky-500/15',
  Thumbnail: ColorDiceThumbnail,
  price: '$4999',
  originalPrice: '$9999',
};
