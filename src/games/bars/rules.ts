import type { GameRules } from '../core/types';

export const BARS_RULES: GameRules = {
  title: 'Bars',
  tagline:
    'Pick up to 5 gold bullion bars across a 5×6 grid of 30 bars, uncover hidden multipliers, and win up to 3,000x your wager.',
  accent: 'gold',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount using the controls on the left panel.',
        'Choose your volatility setting: Easy, Medium, Hard, or Expert.',
        'Select between 1 and 5 gold bars on the 5×6 board (30 tiles total). You can pick manually or click "Random Pick".',
        'Click "Place Bet" to reveal the hidden multipliers underneath the bars.',
        'Your total multiplier is the sum of all multipliers revealed on your chosen bars. Multipliers multiply your base bet.',
        'Remaining unselected bars on the grid will also reveal their values so you can see where the top multipliers were hidden.',
      ],
    },
    {
      heading: 'Difficulty & Volatility',
      bullets: [
        'Easy: High hit rate, steady returns with safe payouts up to 25x.',
        'Medium: Balanced distribution with solid rewards up to 100x.',
        'Hard: High volatility with potent prizes up to 500x.',
        'Expert: Extreme volatility chasing colossal multipliers up to 3,000x your bet.',
      ],
    },
    {
      heading: 'Return to Player & Provably Fair',
      bullets: [
        'Theoretical Return to Player (RTP) is 98.00% (2.00% house edge).',
        'Every round is 100% Provably Fair using cryptographic HMAC-SHA256 seed hashing.',
        'All 30 multiplier locations are committed before the round begins and can be independently verified.',
      ],
      note: 'Your chosen bars stay locked in for subsequent rounds until cleared or changed.',
    },
  ],
};
