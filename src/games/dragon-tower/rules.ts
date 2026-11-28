import type { GameRules } from '../core/types';

export const DRAGON_TOWER_RULES: GameRules = {
  title: 'Dragon Tower',
  tagline: 'Climb the 9-level Dragon Tower, uncover dragon eggs, and evade deadly skulls.',
  accent: 'green',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Climb the 9-level Dragon Tower from bottom to top.',
        'On each level, pick a stone tile to reveal what lies beneath.',
        'Find a Dragon Egg to compound your multiplier and ascend to the next level.',
        'Uncover a deadly Skull and your climb ends immediately.',
        'Cash out at any time after clearing at least one level.',
        'Use "Random Pick" anytime to let fate choose your tile.',
      ],
    },
    {
      heading: 'Difficulty Modes',
      payouts: [
        { label: 'Easy', value: '4 tiles · 1 skull (3 eggs) · Up to 13.05x' },
        { label: 'Medium', value: '3 tiles · 1 skull (2 eggs) · Up to 37.71x' },
        { label: 'Hard', value: '2 tiles · 1 skull (1 egg) · Up to 501.76x' },
        { label: 'Expert', value: '3 tiles · 2 skulls (1 egg) · Up to 16,411.96x' },
        { label: 'Master', value: '4 tiles · 3 skulls (1 egg) · Up to 256,901.12x' },
      ],
    },
    {
      heading: 'Provably Fair',
      bullets: [
        'Dragon Tower operates at 98.0% RTP (2.0% House Edge).',
        'Every tower layout is cryptographically generated and committed before each round begins.',
      ],
    },
  ],
};
