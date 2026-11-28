import type { GameRules } from '../core/types';

export const HASH_DICE_RULES: GameRules = {
  title: 'Hash Dice',
  tagline: 'Predict the 5-digit outcome from cryptographic SHA-256 hashes.',
  accent: 'green',
  sections: [
    {
      heading: 'How to play',
      bullets: [
        'Each round generates an immutable cryptographic SHA-256 hash producing a 5-digit number from 00000 to 99999.',
        'Choose "Roll Low (<)" or "Roll High (>)" and pick your target number.',
        'Win if the generated number falls within your chosen prediction interval.',
      ],
    },
    {
      heading: 'Payout & Fairness',
      bullets: [
        'Win Multiplier = 99 ÷ Win Chance %. House edge is set to a low 1% (99% RTP).',
        'Every roll outcome is derived using verifiable Server & Client seeds, guaranteeing provable fairness.',
      ],
    },
  ],
};
