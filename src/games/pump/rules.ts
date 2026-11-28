import type { GameRules } from '../core/types';

export const PUMP_RULES: GameRules = {
  title: 'Pump',
  tagline:
    'Inflate the balloon step by step, watch the multiplier climb, and cash out before it pops!',
  accent: 'green',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and select your risk difficulty (Easy, Medium, Hard, or Expert).',
        'Hit Start / Pump to inject air into the balloon on the pneumatic pump nozzle.',
        'With each successful pump, the balloon expands, tension rises, and the payout multiplier compounds.',
        'At any step, you can hit Cash Out to secure your current winnings and watch your balloon float away victoriously.',
        'If the balloon overinflates and bursts, the round is lost and the wager is forfeited.',
      ],
    },
    {
      heading: 'Difficulty & Max Multipliers',
      bullets: [
        'Easy: 24 Pumps · Max 24.50x · 96.08% initial survival rate with gentle compounding.',
        'Medium: 20 Pumps · Max 2,254.00x · Balanced risk with strong mid-to-high ladder payoffs.',
        'Hard: 18 Pumps · Max 2,960.00x · Steeper exponential climb for thrill seekers.',
        'Expert: 15 Pumps · Max 3,203,384.80x · Skyrocketing payouts with extreme volatility.',
      ],
    },
    {
      heading: 'Return to Player & Provably Fair',
      bullets: [
        'Theoretical Return to Player (RTP) is 98.00% across all difficulty modes.',
        'Each pump outcome is cryptographically secured via HMAC-SHA256 provably fair seeds.',
        'You can inspect and independently verify the server seed, client seed, and step floats for every round.',
      ],
      note: 'The cashout multiplier compounds with every pump you survive. Push your luck or bank early!',
    },
  ],
};
