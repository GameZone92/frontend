import { getPlatform } from '../core/platform';
import type { BarsDifficulty, BarsOutcome, BarsRound } from './types';

export interface PlayBarsRequest {
  betAmount: number;
  difficulty: BarsDifficulty;
  selectedIndices: number[];
  clientSeed?: string;
}

export interface BarsRoundResponseData {
  roundId: string;
  betAmount: number;
  payoutAmount: number;
  profitAmount: number;
  multiplier: number;
  outcome: BarsOutcome;
  difficulty: BarsDifficulty;
  selectedIndices: number[];
  revealedMultipliers: number[];
  allMultipliers: number[];
  serverSeed: string | null;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  completedAt: Date | string | null;
  wallet?: { balance: number };
}

export interface BarsHistoryEnvelope {
  success: boolean;
  data: {
    items: BarsRound[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    summary?: {
      totalRounds: number;
      winsCount: number;
      winPercentage: number;
      bestScore: string;
    };
  };
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function playBarsBet(input: PlayBarsRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<BarsRoundResponseData>>(
    '/bars/play',
    input
  );
  return response.data;
}

export async function cashOutBarsBet(input: { roundId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<BarsRoundResponseData>>(
    '/bars/cashout',
    input
  );
  return response.data;
}

export async function fetchBarsHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<BarsHistoryEnvelope>(
    `/bars/history${query ? `?${query}` : ''}`
  );
  return response.data;
}

export interface BarsUserStats {
  totalBets: number;
  totalWagered: number;
  totalWon: number;
  netProfit: number;
  winsCount: number;
  winPercentage: number;
  highestMultiplier: number;
  highestWinPayout: number;
}

export async function fetchProfitLoss() {
  const response = await getPlatform().api.get<{ success: boolean; data: BarsUserStats }>(
    '/bars/pl'
  );
  return response.data;
}

export const fetchBarsStats = fetchProfitLoss;


