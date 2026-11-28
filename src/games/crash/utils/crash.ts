export const GROWTH_RATE = 0.06;

const HOUSE_EDGE = 0.04;

export function multiplierAt(t: number): number {
  return Math.exp(GROWTH_RATE * t);
}

/** Crash point of a round. `random` is the round's seeded float source (see core/fair). */
export function generateCrashPoint(random: () => number = Math.random): number {
  const r = random();
  if (r < HOUSE_EDGE) return 1.0;

  const raw = (1 - HOUSE_EDGE) / (1 - r);
  const clamped = Math.max(1.0, raw);
  const capped = Math.min(clamped, 1000);
  return Math.floor(capped * 100) / 100;
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}
