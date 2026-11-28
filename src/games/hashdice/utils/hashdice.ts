import type { HashDiceMode, HashDiceRound, RecentRoll } from '../types';
import { bytesToHex, hmacSha256, utf8 } from '../../core/fair/hash';

export const MIN_TARGET = 100;
export const MAX_TARGET = 99899;
export const DEFAULT_TARGET = 50000;
export const TOTAL_OUTCOMES = 100000;
export const HOUSE_EDGE = 0.01; // 1% house edge = 99% RTP

const round4 = (n: number) => Math.round(n * 10000) / 10000;

export function clampTarget(n: number): number {
  if (!Number.isFinite(n)) return DEFAULT_TARGET;
  return Math.max(MIN_TARGET, Math.min(MAX_TARGET, Math.round(n)));
}

export function formatRoll5(n: number): string {
  const val = Math.max(0, Math.min(99999, Math.floor(n)));
  return val.toString().padStart(5, '0');
}

export function winChance(target: number, mode: HashDiceMode): number {
  const t = clampTarget(target);
  if (mode === 'under') {
    return t / TOTAL_OUTCOMES;
  }
  return (TOTAL_OUTCOMES - 1 - t) / TOTAL_OUTCOMES;
}

export function computeMultiplier(target: number, mode: HashDiceMode): number {
  const chance = winChance(target, mode);
  if (chance <= 0) return 0;
  return round4((1 - HOUSE_EDGE) / chance);
}

export function targetFromChance(chance: number, mode: HashDiceMode): number {
  const c = Math.max(0.001, Math.min(0.9899, chance));
  if (mode === 'under') {
    return clampTarget(c * TOTAL_OUTCOMES);
  }
  return clampTarget(TOTAL_OUTCOMES - 1 - c * TOTAL_OUTCOMES);
}

export function targetFromMultiplier(multiplier: number, mode: HashDiceMode): number {
  if (multiplier <= 1) return mode === 'under' ? MAX_TARGET : MIN_TARGET;
  const chance = (1 - HOUSE_EDGE) / multiplier;
  return targetFromChance(chance, mode);
}

export function isWin(roll: number, target: number, mode: HashDiceMode): boolean {
  return mode === 'under' ? roll < target : roll > target;
}

export function generateCryptoHash(
  serverSeed: string,
  clientSeed: string,
  nonce: number,
): { hash: string; roll: number } {
  const message = utf8(`${clientSeed}:${nonce}`);
  const key = utf8(serverSeed);
  const hmacBytes = hmacSha256(key, message);
  const hash = bytesToHex(hmacBytes);
  // BC.Game algorithm: extract 4 bytes (8 hex chars) modulo 100000
  const roll = parseInt(hash.slice(0, 8), 16) % TOTAL_OUTCOMES;
  return { hash, roll };
}

export function generateRandomHashAndRoll(random: () => number = Math.random): { hash: string; roll: number } {
  const f = random();
  const roll = Math.floor(f * TOTAL_OUTCOMES);
  return { hash: '', roll };
}

export function multiplierTone(m: number): 'low' | 'mid' | 'high' | 'mega' {
  if (m < 1.5) return 'low';
  if (m < 2.5) return 'mid';
  if (m < 10) return 'high';
  return 'mega';
}

export function mapBackendRoundToHashDiceRound(item: any): HashDiceRound {
  const wager = Number(item.wager_amount ?? item.bet ?? 0);
  const payout = Number(item.payout_amount ?? item.payout ?? 0);
  const mult = Number(item.multiplier ?? 0);
  const won = mult > 0 && (payout > 0 || item.outcome === 'win' || item.is_won);
  return {
    id: String(item.id),
    bet: wager,
    target: Number(item.target ?? DEFAULT_TARGET),
    mode: (item.mode || 'under').toLowerCase() as HashDiceMode,
    roll: Number(item.roll ?? 0),
    rollFormatted: String(
      item.roll_formatted ||
        item.rollFormatted ||
        (item.roll !== undefined ? String(item.roll).padStart(5, '0') : '00000'),
    ),
    outcome: won ? 'win' : 'loss',
    multiplier: mult,
    payout,
    hash: item.hash || '',
    timestamp: new Date(item.created_at || item.createdAt || Date.now()).getTime(),
    serverSeed: item.server_seed ?? null,
    serverSeedHash: item.server_seed_hash || item.serverSeedHash,
    clientSeed: item.client_seed || item.clientSeed,
    nonce: item.nonce !== undefined ? Number(item.nonce) : undefined,
  };
}

export function mapRoundToRecentRoll(r: HashDiceRound | any): RecentRoll {
  const won = r.outcome === 'win' || r.is_won || (Number(r.multiplier) > 0 && Number(r.payout ?? r.payout_amount ?? 0) > 0);
  const target = Number(r.target ?? DEFAULT_TARGET);
  const mode = ((r.mode || 'under') as string).toLowerCase() as HashDiceMode;
  const chance = mode === 'under' ? target / TOTAL_OUTCOMES : (TOTAL_OUTCOMES - 1 - target) / TOTAL_OUTCOMES;
  const roll = Number(r.roll ?? 0);
  const rollFormatted = String(
    r.rollFormatted ||
      r.roll_formatted ||
      (r.roll !== undefined ? String(r.roll).padStart(5, '0') : '00000'),
  );
  const multiplier = Number(r.multiplier ?? 0);
  const bet = Number(r.bet ?? r.wager_amount ?? 0);
  const payout = Number(r.payout ?? r.payout_amount ?? (won ? bet * multiplier : 0));
  return {
    id: String(r.id),
    betId: String(r.id),
    roll,
    rollFormatted,
    multiplier,
    won,
    hash: r.hash || '',
    bet,
    payout,
    target,
    mode,
    chance,
    timestamp: typeof r.timestamp === 'number' ? r.timestamp : new Date(r.created_at || r.createdAt || Date.now()).getTime(),
    clientSeed: r.clientSeed || r.client_seed,
    nonce: r.nonce !== undefined ? Number(r.nonce) : undefined,
    serverSeedHash: r.serverSeedHash || r.server_seed_hash,
  };
}
