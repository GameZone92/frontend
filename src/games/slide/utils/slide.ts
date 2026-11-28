import type { MultiplierTier, SlideCardData } from '../types';

export const HOUSE_EDGE = 0.02; // 98% RTP
export const MIN_TARGET = 1.01;
export const MAX_TARGET = 1_000_000;

export const TARGET_PRESETS = [1.5, 2.0, 5.0, 10.0, 100.0];

export function getMultiplierTier(mult: number): MultiplierTier {
  if (mult < 2.0) return 'slate';
  if (mult < 10.0) return 'green';
  if (mult < 100.0) return 'purple';
  return 'gold';
}

/** Provably fair multiplier generation matching Stake Slide (98% RTP). */
export function generateMultiplier(random: () => number): number {
  const f = random();
  if (f < HOUSE_EDGE) {
    return 1.0;
  }
  const raw = (1 - HOUSE_EDGE) / (1 - f);
  const mult = Math.max(1, Math.floor(raw * 100) / 100);
  return Math.min(mult, MAX_TARGET);
}

/** Win chance percentage based on target multiplier. */
export function winChance(target: number): number {
  if (target <= 0) return 0;
  const chance = ((1 - HOUSE_EDGE) * 100) / target;
  return Math.min(98, Math.max(0.0001, chance));
}

/** Calculate target multiplier from win chance percentage. */
export function targetFromChance(chance: number): number {
  if (chance <= 0) return MAX_TARGET;
  const t = ((1 - HOUSE_EDGE) * 100) / chance;
  return clampTarget(t);
}

export function clampTarget(v: number): number {
  if (Number.isNaN(v)) return 2;
  const rounded = Math.round(v * 100) / 100;
  return Math.min(MAX_TARGET, Math.max(MIN_TARGET, rounded));
}

/** Format a multiplier number as Stake does, e.g. "2.45x" or "105.00x". */
export function formatMult(n: number): string {
  if (n >= 1000) {
    return `${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;
  }
  return `${n.toFixed(2)}x`;
}

/**
 * Generate a realistic carousel tape of multiplier cards with the winning card at `targetIndex`.
 * Creates an exciting distribution of low, medium, and rare high multipliers.
 */
export function generateSlideTape(
  winningMult: number,
  targetIndex = 42,
  totalCards = 65,
): SlideCardData[] {
  const cards: SlideCardData[] = [];

  for (let i = 0; i < totalCards; i++) {
    if (i === targetIndex) {
      cards.push({
        id: `card-win-${i}-${winningMult}`,
        multiplier: winningMult,
        tier: getMultiplierTier(winningMult),
      });
      continue;
    }

    // Generate pseudo-random realistic decorative card
    const seed = Math.random();
    let m = 1.0;
    if (seed < 0.45) {
      // 1.01x - 1.95x
      m = 1.01 + Math.random() * 0.94;
    } else if (seed < 0.75) {
      // 2.00x - 9.50x
      m = 2.0 + Math.random() * 7.5;
    } else if (seed < 0.93) {
      // 10.0x - 65.0x
      m = 10.0 + Math.random() * 55.0;
    } else if (seed < 0.98) {
      // 100.0x - 450.0x
      m = 100.0 + Math.random() * 350.0;
    } else {
      // Rare 500x - 2500x
      m = 500.0 + Math.random() * 2000.0;
    }

    const mult = Math.floor(m * 100) / 100;
    cards.push({
      id: `card-${i}-${mult}`,
      multiplier: mult,
      tier: getMultiplierTier(mult),
    });
  }

  return cards;
}

/** Quick pick a random fun target (Stake shuffle button). */
export function getRandomTarget(): number {
  const targets = [1.5, 1.8, 2.0, 2.5, 3.0, 5.0, 7.5, 10.0, 15.0, 25.0, 50.0, 100.0];
  return targets[Math.floor(Math.random() * targets.length)];
}
