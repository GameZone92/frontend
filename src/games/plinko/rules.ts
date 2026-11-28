import type { GameRules } from '../core/types';

export const PLINKO_RULES: GameRules = {
  title: 'Plinko',
  tagline: 'Drop a ball through a peg triangle, win the slot it lands in.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Set your bet, pick a risk profile (Low / Medium / High), and choose the row count (8–16).',
        'Click Drop ball — the ball spawns at the top with a tiny random nudge and falls under gravity.',
        'It bounces off every peg it meets (50/50 left or right on average).',
        "Whichever slot it lands in pays bet × that slot's multiplier.",
        'Click Drop again to release another ball — multiple balls can be in flight at once.',
      ],
    },
    {
      heading: 'Risk profiles',
      bullets: [
        'Low — gentle distribution, edges around 5–16×, centre around 0.5×.',
        'Medium — wider swing, edges up to 100×+, centre around 0.4×.',
        'High — boom-or-bust, edges up to 1000×, most centre slots pay 0.2×.',
      ],
    },
    {
      heading: 'Edge',
      bullets: [
        'House edge is baked into the multiplier table: ≈ 1% on Low, increasing to ≈ 5% on High. The slot distribution follows a binomial spread — edge slots are rare, the centre slot is the most common landing.',
      ],
    },
  ],
};
