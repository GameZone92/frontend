import { lazy } from 'react';
import type { GameDefinition } from '../core/types';
import { TarotThumbnail } from './components/TarotThumbnail';
import { useTarotHistory } from './history';
import { TAROT_RULES } from './rules';
import './fair';

const TarotContent = lazy(() =>
  import('./TarotContent').then((m) => ({ default: m.TarotContent })),
);

export const tarotGame: GameDefinition = {
  id: 'tarot',
  name: 'Tarot',
  description:
    'Draw from the mystic deck! Flip 3 cards—Middle Major Arcana for base multiplier, and Left & Right Minor Arcana modifiers. Beware the 0x bust and scale up to 5,000x!',
  tag: 'Originals',
  subtitle: 'Divination & Multipliers',
  Content: TarotContent,
  rules: TAROT_RULES,
  useHistory: useTarotHistory,

  badge: 'new',
  featured: true,
  accent: 'gold',
  accentGradient: 'from-amber-500/25 via-purple-500/15 to-emerald-500/15',
  Thumbnail: TarotThumbnail,
  price: '$3499',
  originalPrice: '$6999',
  isDemo: true,
};

