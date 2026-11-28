/**
 * Provably-fair engine: HMAC-SHA256(serverSeed, `${clientSeed}:${nonce}:${round}`)
 * is read four bytes at a time into floats in [0, 1), and each game maps those
 * floats to its outcome.
 *
 * Architecture:
 * - Core Cryptographic Primitives (HMAC-SHA256, float generation, seed entropy)
 * - Isolated Verifier Registry (Each game outcome logic is self-contained in its own verifier)
 */

import { createFairRandom } from '@/games/core/fair/engine';
import {
  getGameVerifier,
  type FairResult,
  MINES_TILES,
  KENO_POOL,
  KENO_DRAWS,
  PLINKO_ROWS,
  WHEEL_SEGMENTS,
} from './verifiers';
import type { SeedInput, GameParams } from './verifiers/types';

export type { SeedInput, GameParams, FairResult };
export { MINES_TILES, KENO_POOL, KENO_DRAWS, PLINKO_ROWS, WHEEL_SEGMENTS };

const encoder = new TextEncoder();

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return toHex(new Uint8Array(digest));
}

async function hmacSha256(key: string, message: string): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    encoder.encode(message),
  );
  return new Uint8Array(signature);
}

/** `count` floats in [0, 1) derived from the seeds, 4 bytes each. */
export async function generateFloats(
  { serverSeed, clientSeed, nonce }: SeedInput,
  count: number,
): Promise<number[]> {
  const bytesNeeded = count * 4;
  const rounds = Math.ceil(bytesNeeded / 32);
  const bytes: number[] = [];
  for (let round = 0; round < rounds; round++) {
    const digest = await hmacSha256(serverSeed, `${clientSeed}:${nonce}:${round}`);
    bytes.push(...digest);
  }
  return Array.from({ length: count }, (_, i) =>
    [0, 1, 2, 3].reduce(
      (sum, j) => sum + (bytes[i * 4 + j] ?? 0) / 256 ** (j + 1),
      0,
    ),
  );
}

export const FAIR_GAMES = [
  { id: 'dice', label: 'Dice' },
  { id: 'limbo', label: 'Limbo' },
  { id: 'mines', label: 'Mines' },
  { id: 'keno', label: 'Keno' },
  { id: 'wheel', label: 'Wheel' },
  { id: 'coinflip', label: 'Coinflip' },
  { id: 'double', label: 'Double' },
  { id: 'scratch', label: 'Scratch' },
  { id: 'tower', label: 'Tower' },
  { id: 'videopoker', label: 'Video Poker' },
  { id: 'blackjack', label: 'Blackjack' },
  { id: 'baccarat', label: 'Baccarat' },
  { id: 'hilo', label: 'Hilo' },
  { id: 'plinko', label: 'Plinko' },
  { id: 'crash', label: 'Crash' },
  { id: 'hashdice', label: 'Hash Dice' },
  { id: 'bingo', label: 'Bingo' },
  { id: 'snakes', label: 'Snakes' },
  { id: 'pump', label: 'Pump' },
  { id: 'chicken', label: 'Chicken' },
  { id: 'rps', label: 'Rock Paper Scissors' },
  { id: 'darts', label: 'Darts' },
  { id: 'bullet', label: 'Bullet' },
  { id: 'moles', label: 'Moles' },
  { id: 'bars', label: 'Bars' },
  { id: 'twist', label: 'Twist' },
  { id: 'color-dice', label: 'Color Dice' },
  { id: 'diamonds', label: 'Diamonds' },
] as const;


export type FairGame = (typeof FAIR_GAMES)[number]['id'];

export function isFairGame(value: string): value is FairGame {
  return FAIR_GAMES.some((g) => g.id === value);
}

/**
 * Reconstructs the outcome of a game round deterministically using
 * the provably-fair seed state and the game's dedicated verifier module.
 */
export async function computeResult(
  game: FairGame,
  seeds: SeedInput,
  params: GameParams,
): Promise<FairResult> {
  const verifier = getGameVerifier(game);
  if (!verifier) {
    throw new Error(`No provably fair verifier registered for game '${game}'.`);
  }

  const random = createFairRandom({
    serverSeed: seeds.serverSeed,
    clientSeed: seeds.clientSeed,
    nonce: Number(seeds.nonce),
  });

  return verifier({ random, params, seeds });
}
