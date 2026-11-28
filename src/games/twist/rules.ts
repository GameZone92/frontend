import type { GameRules } from '../core/types';

export const TWIST_RULES: GameRules = {
  title: 'Twist',
  tagline:
    'Spin the gemstone wheel to progress through Emerald, Amber, and Amethyst rings. Cash out latest spins or secure all accumulated multipliers!',
  accent: 'cyan',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount using the controls on the left panel (or bet 0 to test in free demo mode).',
        'Click "Place Bet" or "Twist Again" to spin the center gemstone wheel.',
        'Each spin rolls a gem: Emerald (Green), Amber (Orange), Amethyst (Purple), Neutral Stone, or Dark Gem (Hazard).',
        'Landing a gem advances its respective concentric ring clockwise along the chevron tracks.',
        'Inner Ring (Emerald): [1.6X, 5.0X, 10.5X, +7.5X 🔒 locked boost].',
        'Middle Ring (Amber): [2.5X, 8.0X, 16.5X, 28.5X, 45.0X, +21.0X 🔒 locked boost].',
        'Outer Ring (Amethyst): [4.0X, 13.0X, 28.5X, 53.0X, 88.0X, 137.5X, 205.0X, BONUS ❔].',
      ],
    },
    {
      heading: 'Cash Out Latest vs Cash Out All',
      bullets: [
        'Cash Out Latest: Cashes out only the payout from your most recent winning spin into your balance, leaving your current ring tiers active so you can continue spinning.',
        'Cash Out All: Instantly cashes out ALL accumulated profit across all active rings and concludes the round.',
      ],
    },
    {
      heading: 'Hazards & Dark Gems',
      bullets: [
        'Landing a Dark Gem knocks progress back by 1 step across active rings.',
        'If all ring progress is wiped out, the round results in a bust.',
      ],
    },
    {
      heading: 'Provably Fair & RTP',
      bullets: [
        'Theoretical Return to Player (RTP) is 97.50% (2.50% house edge).',
        'Every outcome is cryptographically verifiable using HMAC-SHA256 client seed, server seed, and nonce.',
      ],
    },
  ],
};
