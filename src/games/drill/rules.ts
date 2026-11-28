import type { GameRules } from '../core/types';

export const DRILL_RULES: GameRules = {
  title: 'Drill',
  tagline: 'Pick your drilling machine, set your target multiplier, and bore deep into subterranean strata for payouts up to 2,000,000x.',
  accent: 'blue',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount using the controls on the left panel.',
        'Enter your target multiplier or choose one of the quick presets (1.50x to 100x). Maximum payout is 2,000,000x.',
        'Pick one of the three drilling machines: Cyan Diamond, Yellow Circle, or Emerald Triangle.',
        'Click "Place Bet" to start drilling. All three drills plunge downward simultaneously through the geological strata.',
        'If your chosen drill reaches or surpasses your target multiplier before crashing, you win your bet multiplied by your target!',
        'If your chosen drill breaks down or crashes before reaching your target, the round is lost.',
      ],
    },
    {
      heading: 'Drills & Multipliers',
      bullets: [
        'Cyan Diamond (◆): High-rev diamond bore chassis with sky-blue accents.',
        'Yellow Circle (●): Heavy torque titanium rotor with golden sparks.',
        'Emerald Triangle (▲): Triple-flute carbide chisel with emerald core.',
        'All three drills share identical 98.00% expected RTP and provably fair random distribution.',
      ],
    },
    {
      heading: 'Return to Player & Fairness',
      bullets: [
        'Theoretical Return to Player (RTP) is 98.00% (2.00% house edge).',
        'Drill is 100% Provably Fair using cryptographic SHA-256 seed hashing.',
        'Every round outcome can be independently verified from your round history.',
      ],
      note: 'Win chance is dynamically calculated as (98% / Target Multiplier).',
    },
  ],
};
