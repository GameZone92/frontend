import type { VerifierContext } from './types';

export const WHEEL_SEGMENTS = [10, 20, 30, 40, 50];

export interface WheelFairResult {
  game: 'wheel';
  segment: number;
  segments: number;
}

export function verifyWheel({ random, params }: VerifierContext): WheelFairResult {
  const segs = params.wheelSegments > 0 ? params.wheelSegments : 10;
  return {
    game: 'wheel',
    segment: Math.min(segs - 1, Math.floor(random() * segs)),
    segments: segs,
  };
}
