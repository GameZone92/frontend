import type { GameRules } from '../core/types';

export const KENO_RULES: GameRules = {
  title: 'Keno',
  tagline: 'Pick numbers, watch 10 drop, get paid by hits.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Pick 1 to 10 numbers from the 1-40 grid.',
        'Set your risk profile: Low, Medium, or High.',
        'Click Draw — 10 numbers are drawn at random.',
        'Payout depends on how many of your picks were hit AND your risk profile.',
      ],
    },
    {
      heading: 'Risk profiles',
      bullets: [
        'Low — small frequent wins, gentler distribution.',
        'Medium — balanced payout curve.',
        'High — rare jackpots, hits below the threshold pay nothing.',
      ],
    },
  ],
};
