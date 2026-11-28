import type { GameRules } from '../core/types';

export const STELLAR_RUSH_RULES: GameRules = {
  title: 'Stellar Rush',
  tagline:
    'Pilot Coco the astronaut on a thrilling interstellar journey! Hop across planets to accumulate multipliers, evade incoming asteroids, and choose when to cash out.',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and select your risk tier: Easy (Calm Orbit), Medium (Asteroid Field), Hard (Meteor Storm), or Extreme (Supernova).',
        'Press "Place Bet" to launch Coco from the Spaceport toward Planet 1.',
        'With each planet reached, your multiplier grows! You can click "Cash Out" at any time to bank your current winnings.',
        'Or click "Continue" to boost forward to the next planet for an even bigger multiplier!',
        'Beware incoming asteroids: if a meteorite strikes your rocket while en route to the next planet, the round busts and accumulated winnings are lost.',
      ],
    },
    {
      heading: 'Multiplier Progression (Medium Mode)',
      bullets: [
        'Planet 1: 1.27x',
        'Planet 2: 1.46x',
        'Planet 3: 1.69x',
        'Planet 4: 1.96x',
        'Planet 5: 2.28x',
        'Planet 6: 2.65x',
        'Planet 7: 3.08x',
        'Planet 8: 3.58x',
        'Planet 9: 4.16x',
        'Planet 10+: Scaling up past 100x!',
      ],
    },
    {
      heading: 'Risk Tiers & Volatility',
      bullets: [
        'Easy (Calm Orbit): High asteroid clearance rate (~88% per step), steady multiplier progression.',
        'Medium (Asteroid Field): Balanced risk/reward (~77% survival per step), starting at 1.27x, 1.46x, 1.69x.',
        'Hard (Meteor Storm): Higher asteroid density (~66% survival per step), rapid multiplier acceleration.',
        'Extreme (Supernova): Hostile space (~50% survival per step), massive exponential multiplier multipliers.',
      ],
    },
    {
      heading: 'Provably Fair & RTP',
      bullets: [
        'Theoretical Return to Player (RTP) is 97.00% (3.00% house edge).',
        'Every planetary flight and asteroid impact is predetermined using cryptographic HMAC-SHA256 client & server seeds.',
        'Verify any round instantly in the Provably Fair tab after completion.',
      ],
    },
  ],
};

