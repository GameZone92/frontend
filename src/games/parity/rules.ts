import type { GameRules } from '../core/types';

export const PARITY_RULES: GameRules = {
  title: 'Parity',
  tagline: 'Predict the winning color or digit in high-speed rounds.',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Place chips on your preferred color (Green, Violet, Red) or numbers (0–9).',
        'Each round runs on a continuous countdown timer. The last 5 seconds are locked for drawing.',
        'When the round resolves, the winning digit (0 to 9) determines the winning colors, payouts, and next round.',
        'You can wager on multiple selections simultaneously in the same round.',
      ],
    },
    {
      heading: 'Color Rules & Multipliers',
      bullets: [
        'Green (1, 3, 5, 7, 9): Pays 1.96× total payout.',
        'Red (0, 2, 4, 6, 8): Pays 1.96× total payout.',
        'Violet (0 or 5): Pays 4.50× total payout.',
      ],
    },
    {
      heading: 'Number Multipliers',
      bullets: [
        'Exact Number (0–9): Backing the exact digit pays 9.00× your stake.',
      ],
    },
    {
      heading: 'Provably Fair',
      bullets: [
        'Every outcome is deterministically derived from an HMAC-SHA256 hash using the unhashed Server Seed, Client Seed, and Nonce.',
        'Players can verify any completed round in the Provably Fair modal at any time.',
      ],
    },
  ],
};

