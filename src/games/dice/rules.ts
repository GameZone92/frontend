import type { GameRules } from '../core/types';

export const DICE_RULES: GameRules = {
  title: 'Dice',
  tagline: 'Pick a target, roll under or over.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Each round rolls a random number from 0.00 to 99.99.',
        'Slide the target between 2.00 and 98.00 and pick "Roll Under" or "Roll Over".',
        'Win if the rolled number lands on your side of the target.',
      ],
    },
    {
      heading: 'Payouts',
      bullets: [
        'Multiplier = 0.96 ÷ win chance. Higher target = bigger multiplier, lower chance.',
      ],
    },
  ],
};
