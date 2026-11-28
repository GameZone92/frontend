import type { GameRules } from '../core/types';

export const LIMBO_RULES: GameRules = {
  title: 'Limbo',
  tagline: 'Set a target, roll must clear it.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Pick a target multiplier between 1.01× and 1000×.',
        'A random multiplier is rolled from a heavy-tailed distribution.',
        'Win if the rolled multiplier is greater than or equal to your target.',
        'Payout = bet × target.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        '4% house edge. Win chance = 0.96 ÷ target. The bigger the target, the rarer the hit.',
      ],
    },
  ],
};
