import type { GameRules } from '../core/types';

export const DIAMONDS_RULES: GameRules = {
  title: 'Diamonds',
  tagline: 'Stake Originals Diamonds: Match colored gems across 5 pedestals for payouts up to 50x.',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Select your bet amount using the manual controls on the left panel.',
        'Click "Place Bet" to deal 5 random colored diamonds onto the pedestals.',
        'Payouts are awarded based on matching color hands (similar to poker combinations).',
        'Higher matching hands yield bigger multipliers, up to 50x for 5 of a Kind!',
      ],
    },
    {
      heading: 'Winning Combinations & Multipliers',
      bullets: [
        '5 of a Kind (5 matching colors): 50.00x',
        '4 of a Kind (4 matching colors): 5.00x',
        'Full House (3 of one color + 2 of another): 4.00x',
        '3 of a Kind (3 matching colors): 3.00x',
        '2 Pairs (2 matching of one color + 2 of another): 2.00x',
        '1 Pair (2 matching colors): 0.10x',
        'No Match (all 5 diamonds are different colors): 0.00x',
      ],
    },
    {
      heading: 'Diamond Gem Types',
      bullets: [
        'There are 7 distinct gem colors: Green, Purple, Yellow, Red, Cyan, Pink, and Blue.',
        'Each gem slot draws independently and with equal probability from the 7 colors.',
      ],
    },
    {
      heading: 'Return to Player & Fairness',
      bullets: [
        'Theoretical Return to Player (RTP) is 98.00% (2.00% house edge).',
        'Diamonds is 100% Provably Fair using cryptographic SHA-256 seed hashing.',
        'Every deal can be independently verified using your round history.',
      ],
    },
  ],
};
