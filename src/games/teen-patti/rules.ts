import type { GameRules } from '../core/types';
import { BONUS_LABEL, HAND_LABEL, PAIR_PLUS, SIDE_MULTIPLIER, SIX_CARD_BONUS } from './utils/teenPatti';
import type { TeenPattiBonusRank, TeenPattiHandRank } from './types';

const PAIR_PLUS_ORDER: TeenPattiHandRank[] = ['trail', 'pure-sequence', 'sequence', 'color', 'pair'];
const BONUS_ORDER: TeenPattiBonusRank[] = [
  'royal-flush',
  'straight-flush',
  'four-of-a-kind',
  'full-house',
  'flush',
  'straight',
  'three-of-a-kind',
];

export const TEEN_PATTI_RULES: GameRules = {
  title: 'Teen Patti',
  tagline: 'Three cards each to Player A and Player B — back the better hand.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Each round the table opens for 10 seconds. Set an amount, then click a zone to stake it there; right-click a zone to take its stake back.',
        'Player A and Player B are dealt three cards each, A first, from one shuffled deck.',
        'The better three-card hand wins. Equal hands tie (suits never break a tie) and Player A / Player B bets are returned.',
      ],
    },
    {
      heading: 'Hands, best first',
      bullets: [
        'Trail: three of a kind (A-A-A best).',
        'Pure Sequence: three in a row, one suit.',
        'Sequence: three in a row (A-K-Q best, then A-2-3, then K-Q-J down to 4-3-2).',
        'Color: three of one suit.',
        'Pair: two of a kind.',
        'High Card: none of the above.',
      ],
    },
    {
      heading: 'Player A · Player B',
      payouts: [
        { label: 'Win', value: `${SIDE_MULTIPLIER}×` },
        { label: 'Tie', value: 'Stake back' },
      ],
    },
    {
      heading: "Pair Plus (P+) — a side's own hand, win or lose",
      payouts: PAIR_PLUS_ORDER.map((r) => ({ label: HAND_LABEL[r], value: `${PAIR_PLUS[r]}×` })),
    },
    {
      heading: '6 Cards Bonus — best five-card poker hand of all six cards',
      payouts: BONUS_ORDER.map((r) => ({ label: BONUS_LABEL[r], value: `${SIX_CARD_BONUS[r]}×` })),
      note: 'Returns to player: Player A / B 98.0%, Pair Plus 97.6%, 6 Cards Bonus 96.8%.',
    },
  ],
};
