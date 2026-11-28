import type { GameRules } from '../core/types';

export const HILO_RULES: GameRules = {
  title: 'Hi-Lo',
  tagline: 'Predict if the next card is higher or lower.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'A starting card is shown.',
        'Call Higher (next rank ≥ current) or Lower (next rank ≤ current). Ties favour your side.',
        'Correct call: multiplier compounds and the new card becomes the current.',
        'Wrong call: bust, lose everything on the line.',
        'Cash out at any time after at least one correct call.',
        'Skip Card is a free re-roll — useful when both sides look unattractive.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        '4% per pick. Per-step multiplier = 0.96 ÷ win chance for the chosen side.',
      ],
    },
  ],
};
