import type { VerifierContext } from './types';

export interface SlideFairResult {
  game: 'slide';
  multiplier: string;
}

export function verifySlide({ random }: VerifierContext): SlideFairResult {
  const f = random();
  const houseEdge = 0.02; // 98% RTP
  const raw = f < houseEdge ? 1.0 : (1 - houseEdge) / (1 - f);
  const multiplier = Math.min(Math.floor(raw * 100) / 100, 1_000_000);
  return { game: 'slide', multiplier: multiplier.toFixed(2) };
}
