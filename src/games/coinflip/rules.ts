import type { GameRules } from '../core/types';

export const COINFLIP_RULES: GameRules = {
  title: 'Coin Flip',
  tagline: 'Call heads or tails — compound your streak.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Call Heads or Tails.',
        'Correct call: multiplier compounds at 1.92× per flip.',
        'Wrong call: bust, lose the running stake.',
        'Cash out at any time after at least one correct call.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        '4% per flip. Step multiplier = (1 − 0.04) ÷ 0.5 = 1.92×. After N correct flips: ≈ 1.92ⁿ.',
      ],
    },
  ],
};
