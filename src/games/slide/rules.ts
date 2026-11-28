import type { GameRules } from '../core/types';

export const SLIDE_RULES: GameRules = {
  title: 'Slide',
  tagline: 'Choose your target multiplier — watch the carousel slide and clear your target to win.',
  accent: 'green',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and pick your target multiplier between 1.01× and 1,000,000×.',
        'Watch the horizontal carousel slide rapidly across the screen with randomized multipliers.',
        'As the tape decelerates and stops, the card directly under the center needle is the winning multiplier.',
        'If the final multiplier is greater than or equal to your target multiplier, you win: Payout = Bet × Target Multiplier.',
        'If the final multiplier lands below your target, the wager is lost.',
      ],
    },
    {
      heading: 'Multiplier Tiers & Colors',
      bullets: [
        'Slate (< 2.00×): Regular baseline multipliers (1.00× – 1.99×).',
        'Stake Green (2.00× – 9.99×): Common winning hits.',
        'Vivid Purple (10.00× – 99.99×): High-value multiplier boosts.',
        'Legendary Gold (100.00×+): Astronomical jackpot hits.',
      ],
    },
    {
      heading: 'Fairness & Odds',
      bullets: [
        'Slide operates with a 98% Return to Player (2% House Edge).',
        'Win Chance % = 98 ÷ Target Multiplier.',
        'Every outcome is cryptographically provably fair and verifiable with seed hashes.',
      ],
    },
  ],
};
