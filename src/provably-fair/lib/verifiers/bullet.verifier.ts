import type { VerifierContext } from './types';
import { DEFAULT_BULLETS, clampBullets, drawLayout } from '@/games/russian-roulette/utils/russianRoulette';
import type { Shooter } from '@/games/russian-roulette/types';

export interface BulletFairResult {
  game: 'bullet';
  bullets: number;
  /** The six chambers in firing order, `true` = loaded. */
  layout: boolean[];
  /** Who pulled the trigger, shot by shot, up to the shot that fired. */
  shooters: Shooter[];
}

export function verifyBullet({ random, seeds }: VerifierContext): BulletFairResult {
  const bullets = clampBullets(Number(seeds.options?.bullets ?? DEFAULT_BULLETS));
  const layout = drawLayout(random, bullets);
  const requested: Shooter[] = Array.isArray(seeds.options?.shooters) && seeds.options.shooters.length
    ? seeds.options.shooters
    : ['player'];
  const shooters: Shooter[] = [];
  for (const shooter of requested) {
    shooters.push(shooter);
    if (layout[shooters.length - 1]) break;
  }
  return { game: 'bullet', bullets, layout, shooters };
}
