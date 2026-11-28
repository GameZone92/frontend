import type { GameRules } from '../core/types';
import { MAX_MULTIPLIER, SPARK_TABLE } from './utils/colorDice';

const sparkTotal = SPARK_TABLE.reduce((sum, row) => sum + row.weight, 0);

export const COLOR_DICE_RULES: GameRules = {
  title: 'Color Dice',
  tagline: 'Three dice, six colors — back the colors you think will land.',
  accent: 'yellow',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Set an amount, then click a color to put that much on it (click again to add more). Click its chip to take that much back off, or right-click the color to take all its chips off.',
        'Back as many colors as you like.',
        'Press Bet: the board is staked and three dice roll. Every die that shows your color pays. Your chips stay on the board for the next bet.',
      ],
    },
    {
      heading: 'Payouts — your stake back, plus 1× per matching die',
      payouts: [
        { label: '1 die', value: '2×' },
        { label: '2 dice', value: '3×' },
        { label: '3 dice', value: '4×' },
      ],
    },
    {
      heading: 'Spark — about one round in three',
      bullets: [
        'Once your bet is in, a spark may light one color before the dice roll. Each die that shows a sparked color pays the spark multiplier instead of 1×.',
        `Example: a 10× spark on Blue and two blue dice return 1 + 2 × 10 = 21× the Blue stake. Top win: ${MAX_MULTIPLIER}× (three dice on a 25× spark).`,
      ],
      payouts: SPARK_TABLE.map((row) => ({
        label: `${row.multiplier}× per die`,
        value: `${((row.weight / sparkTotal) * 100).toFixed(1).replace(/\.0$/, '')}% of sparks`,
      })),
      note: 'Return to player: 96.6% on every color. The spark is drawn after your bet is in, so no color is a better bet than another.',
    },
  ],
};
