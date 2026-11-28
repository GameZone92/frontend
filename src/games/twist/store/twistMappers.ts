import type { MultiplierPill, TwistGameStatus, TwistRingLevels, TwistRoundResult, TwistSymbol } from '../types';
import { uid } from '../../core/utils/format';

export const round2 = (val: number): number => Math.round(val * 100) / 100;

export const toNumber = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export function extractErrorMessage(
  error: any,
  fallback = 'An unexpected error occurred.'
): string {
  const message =
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    fallback;
  return String(message);
}

/**
 * Defensive unwrapper for API responses from platform Axios client or direct envelopes.
 */
export function unwrapData<T>(res: any): T | null {
  if (!res) return null;
  if (res.data !== undefined) {
    if (res.data && typeof res.data === 'object' && res.data.data !== undefined) {
      return res.data.data as T;
    }
    return res.data as T;
  }
  return res as T;
}

export interface BuildTwistRoundParams {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  symbol?: TwistSymbol;
  hitMultiplier?: number;
  cashoutMultiplier: number;
  progressMultiplier?: number;
  /** For skull rounds: how much multiplier was removed. */
  removedMultiplier?: number;
  payout: number;
  outcome: 'win' | 'loss';
  spinsCount: number;
  symbolHistory: TwistSymbol[];
  finalLevels: TwistRingLevels;
  timestamp?: number;
  status?: TwistGameStatus;
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export function buildTwistRound(params: BuildTwistRoundParams): TwistRoundResult {
  return {
    id: params.id,
    gameId: params.gameId,
    gameName: params.gameName,
    bet: params.bet,
    symbol: params.symbol,
    hitMultiplier: params.hitMultiplier,
    cashoutMultiplier: params.cashoutMultiplier,
    progressMultiplier: params.progressMultiplier,
    removedMultiplier: params.removedMultiplier,
    payout: params.payout,
    outcome: params.outcome,
    spinsCount: params.spinsCount,
    symbolHistory: [...params.symbolHistory],
    finalLevels: { ...params.finalLevels },
    timestamp: params.timestamp ?? Date.now(),
    status: params.status,
    serverSeed: params.serverSeed || undefined,
    serverSeedHash: params.serverSeedHash,
    clientSeed: params.clientSeed,
    nonce: params.nonce,
  };
}

export function createMultiplierPill(
  label: string,
  isWin: boolean,
  tone?: 'win' | 'loss' | 'neutral' | 'gold'
): MultiplierPill {
  return {
    id: uid(),
    label,
    isWin,
    tone: tone ?? (isWin ? 'win' : label === '0.00x' ? 'neutral' : 'loss'),
  };
}

