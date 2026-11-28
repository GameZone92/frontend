import type { VerifierContext } from './types';

export interface MolesFairResult {
  game: 'moles';
  moleCount: number;
  waves: number[][];
  moleHoles: number[];
}

export function verifyMoles({ random, seeds, params }: VerifierContext): MolesFairResult {
  const moleCount = Math.max(
    1,
    Math.min(6, Number(seeds?.options?.moleCount || params?.moleCount || 4)),
  );
  const waves: number[][] = [];

  for (let step = 1; step <= 9; step++) {
    const holes = Array.from({ length: 7 }, (_, i) => i);
    for (let i = holes.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const temp = holes[i];
      holes[i] = holes[j]!;
      holes[j] = temp!;
    }
    waves.push(holes.slice(0, moleCount).sort((a, b) => a - b));
  }

  return {
    game: 'moles',
    moleCount,
    waves,
    moleHoles: waves[0] || [],
  };
}
