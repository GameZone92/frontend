import type { GameRules } from '../core/types';

export const CHICKEN_RULES: GameRules = {
  title: 'Chicken',
  tagline: 'Guide the chicken across the road — every lane increases your multiplier.',
  accent: 'green',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and pick your difficulty (Easy, Medium, Hard, or Expert).',
        'Hit Start Game to begin your run at the sidewalk.',
        'Click Go (or press Space / tap the upcoming lane) to hop the chicken forward one lane.',
        'Each cleared lane increases your payout multiplier.',
        'Watch out for oncoming traffic! If a vehicle squashes the chicken, the round is lost.',
        'Cash out at any time after clearing at least one lane to lock in your winnings.',
      ],
    },
    {
      heading: 'Difficulty Tiers',
      payouts: [
        { label: 'Easy (19 lanes)', value: 'Starts at 1.03x · Max 19.60x' },
        { label: 'Medium (17 lanes)', value: 'Starts at 1.15x · Max 1,117.20x' },
        { label: 'Hard (15 lanes)', value: 'Starts at 1.31x · Max 15,193.92x' },
        { label: 'Expert (10 lanes)', value: 'Starts at 1.96x · Max 181,060.88x' },
      ],
    },
    {
      heading: 'Game Mechanics',
      bullets: [
        'RTP (Return to Player): 98.00% across all difficulty levels.',
        'Provably Fair: Every lane layout is determined by cryptographic seeds.',
        'Instant Cashout: Withdraw accumulated profits anytime before advancing.',
      ],
    },
  ],
};
