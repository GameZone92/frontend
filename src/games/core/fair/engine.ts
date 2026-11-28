import { bytesToHex, hmacSha256, sha256Hex, utf8 } from './hash';
import type { FairRandom } from './types';

/**
 * Provably-fair engine.
 *
 *   bytes_k = HMAC_SHA256(serverSeed, `${clientSeed}:${nonce}:${k}`)   k = 0, 1, 2 …
 *
 * Each 32-byte block gives eight floats in [0, 1): four bytes each,
 *   f = b0/256 + b1/256² + b2/256³ + b3/256⁴
 * A game pulls floats in order through a `FairRandom` and maps them to its
 * outcome with its own generator (see each game's `fair/index.ts`).
 */
export interface FairSeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function hashServerSeed(serverSeed: string): string {
  return sha256Hex(serverSeed);
}

export function randomSeedHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/** Sequential float source for one round. Deterministic for the same seeds. */
export function createFairRandom({ serverSeed, clientSeed, nonce }: FairSeedInput): FairRandom {
  const key = utf8(serverSeed);
  let block = 0;
  let bytes: Uint8Array = new Uint8Array(0);
  let cursor = 0;
  return () => {
    if (cursor + 4 > bytes.length) {
      bytes = hmacSha256(key, utf8(`${clientSeed}:${nonce}:${block}`));
      block += 1;
      cursor = 0;
    }
    const f =
      bytes[cursor] / 256 +
      bytes[cursor + 1] / 256 ** 2 +
      bytes[cursor + 2] / 256 ** 3 +
      bytes[cursor + 3] / 256 ** 4;
    cursor += 4;
    return f;
  };
}

/** First `count` floats of a round, for tools and tests. */
export function fairFloats(seeds: FairSeedInput, count: number): number[] {
  const next = createFairRandom(seeds);
  return Array.from({ length: count }, () => next());
}

/** Unbiased Fisher-Yates with a given float source. Returns a new array. */
export function shuffleWith<T>(items: ReadonlyArray<T>, random: FairRandom): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
