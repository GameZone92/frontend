import type { GameRules } from '../core/types';

export const TAROT_RULES: GameRules = {
  title: 'Tarot',
  tagline: 'Draw from the mystic deck! Flip 3 cards—Middle Major Arcana for base multiplier, and Left & Right Minor Arcana modifiers.',
  accent: 'gold',
  sections: [
    {
      heading: 'How to Play',
      bullets: [
        'Set your bet amount and select your preferred Difficulty: Easy, Medium, Hard, or Expert.',
        'Click the "Bet" button to deal and reveal three Tarot cards.',
        'Middle Card (Major Arcana) flips first to establish your base multiplier.',
        'Left Card (Minor Arcana) flips second to multiply or modify your score.',
        'Right Card (Minor Arcana) flips third to apply the final multiplier factor.',
      ],
    },
    {
      heading: 'Payout Formula',
      bullets: [
        'Final Multiplier = Left Card × Middle Card × Right Card.',
        'Total Payout = Bet Amount × Final Multiplier.',
        'If either the Left or Right card reveals a 0x multiplier, the entire round multiplier becomes 0x (Bust).',
      ],
    },
    {
      heading: 'Difficulty & Volatility',
      bullets: [
        'Easy: Low risk, high hit frequency, max win up to 20x.',
        'Medium: Balanced volatility, max win up to 160x.',
        'Hard: High volatility, steeper swings, max win up to 1,176x.',
        'Expert: Maximum volatility, high bust risk, max win up to 5,000x.',
      ],
    },
    {
      heading: 'Provably Fair & RTP',
      bullets: [
        'Theoretical Return to Player (RTP) is 98.00% (2.00% house edge).',
        'Every outcome is cryptographically verifiable using HMAC-SHA256 client seed, server seed, and nonce.',
      ],
    },
  ],
};
