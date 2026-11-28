import type { GameRules } from '../core/types';

export const TOWER_RULES: GameRules = {
  title: 'Tower',
  tagline: 'Climb the tower, one safe row at a time.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Climb a 9-row tower from the bottom.',
        'Each row hides one (or more) mines among the tiles.',
        'Pick a safe tile to clear the row and compound the multiplier.',
        'Hit a mine: bust, the round ends with the bet lost.',
        'Cash out at any time after at least one cleared row.',
      ],
    },
    {
      heading: 'Difficulties',
      payouts: [
        { label: 'Easy', value: '4 tiles · 1 mine · 1.28x / row' },
        { label: 'Medium', value: '3 tiles · 1 mine · 1.44x / row' },
        { label: 'Hard', value: '2 tiles · 1 mine · 1.92x / row' },
        { label: 'Master', value: '3 tiles · 2 mines · 2.88x / row' },
      ],
    },
  ],
};
