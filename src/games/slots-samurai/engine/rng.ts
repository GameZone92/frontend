/**
 * Random sources. Every random decision in the engine goes through a
 * `RandomSource` (a float in [0, 1)), so a spin can be driven by the browser's
 * CSPRNG, by the provably-fair seed stream, or by a seeded generator in tests.
 *
 * Virtual credits only: when real money is involved the outcome must come from
 * a server-side RNG and payout engine; the frontend only animates it.
 */
export type RandomSource = () => number;

const TWO_POW_32 = 0x1_0000_0000;
const TWO_POW_53 = 2 ** 53;

/**
 * Cryptographically strong float in [0, 1) with 53 bits of precision, from
 * `crypto.getRandomValues` (no `Math.random`).
 */
export const cryptoRandom: RandomSource = () => {
  const words = new Uint32Array(2);
  globalThis.crypto.getRandomValues(words);
  // 21 high bits + 32 low bits = 53 bits, the full mantissa of a double.
  return ((words[0]! >>> 11) * TWO_POW_32 + words[1]!) / TWO_POW_53;
};

/**
 * Small, fast, seeded generator (sfc32). Deterministic for a given seed: used by
 * tests, simulations and to lay out the reel strips identically on every load.
 */
export function seededRandom(seed: number): RandomSource {
  let a = 0x9e3779b9 ^ seed;
  let b = 0x243f6a88 ^ Math.imul(seed, 0x85ebca6b);
  let c = 0xb7e15162 ^ Math.imul(seed, 0xc2b2ae35);
  let d = seed >>> 0;
  const next = () => {
    a >>>= 0;
    b >>>= 0;
    c >>>= 0;
    d >>>= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / TWO_POW_32;
  };
  // Warm up so nearby seeds diverge.
  for (let i = 0; i < 12; i++) next();
  return next;
}

/** Uniform integer in [0, n). */
export function randomInt(random: RandomSource, n: number): number {
  if (!Number.isInteger(n) || n <= 0) throw new RangeError(`randomInt: n must be a positive integer, got ${n}`);
  // Clamp guards against a source that (incorrectly) returns exactly 1.
  return Math.min(n - 1, Math.floor(random() * n));
}

/** Picks an index by weight. Weights must be non-negative with a positive sum. */
export function weightedIndex(random: RandomSource, weights: readonly number[]): number {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (!(total > 0)) throw new RangeError('weightedIndex: weights must sum to a positive number');
  let roll = random() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i]!;
    if (roll < 0) return i;
  }
  return weights.length - 1;
}
