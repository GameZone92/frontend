import { getPlatform } from '../core/platform';
import type { TwistRingLevels, TwistRoundResult, TwistSymbol } from './types';

export interface PlayTwistRequest {
  betAmount?: number;
  clientSeed?: string;
}

export interface CashOutTwistRequest {
  type?: 'all' | 'latest';
}

export interface TwistRoundResponseData {
  roundId: string;
  betAmount: number;
  payoutAmount: number;
  profitAmount: number;
  multiplier: number;
  currentMultiplier: number;
  hitMultiplier?: number;
  removedMultiplier?: number;
  latestWinAmount: number;
  accumulatedPayout: number;
  totalProfit: number;
  spinsCount: number;
  levels: TwistRingLevels;
  currentSymbol: TwistSymbol | null;
  symbolHistory: TwistSymbol[];
  status: 'idle' | 'spinning' | 'active' | 'cashing_out' | 'settled';
  outcome: 'win' | 'loss';
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  serverSeed?: string | null;
  completedAt?: Date | string | null;
  wallet?: {
    balance: number;
  };
}

export interface TwistHistoryEnvelope {
  success: boolean;
  data: {
    items: (TwistRoundResult & {
      id: string;
      bet: number;
      payout: number;
      profit: number;
      multiplier: number;
      outcome: 'win' | 'loss';
      spinsCount: number;
      levels: TwistRingLevels;
      symbolHistory: TwistSymbol[];
      createdAt: string;
      completedAt: string | null;
      serverSeed?: string;
      serverSeedHash: string;
      clientSeed: string;
      nonce: number;
    })[];
    pagination: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface TwistUserStats {
  timeframe: string;
  fromDate: string;
  totalBets: number;
  totalWagered: number;
  totalWon: number;
  totalCashedOut?: number;
  cashoutsCount?: number;
  netProfit: number;
  winsCount: number;
  winPercentage: number;
  highestMultiplier: number;
  highestWinPayout: number;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function playTwistBet(input: PlayTwistRequest = {}) {
  const response = await getPlatform().api.post<ApiEnvelope<TwistRoundResponseData>>(
    '/twist/play',
    input
  );
  return response.data;
}

export async function cashOutTwistBet(input: CashOutTwistRequest = {}) {
  const response = await getPlatform().api.post<ApiEnvelope<TwistRoundResponseData>>(
    '/twist/cashout',
    input
  );
  return response.data;
}

export async function fetchActiveTwistGame() {
  const response = await getPlatform().api.get<ApiEnvelope<TwistRoundResponseData | null>>(
    '/twist/active'
  );
  return response.data;
}

export async function fetchTwistHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<TwistHistoryEnvelope>(
    `/twist/history${query ? `?${query}` : ''}`
  );
  return response.data;
}

export async function fetchProfitLoss() {
  const response = await getPlatform().api.get<{ success: boolean; data: TwistUserStats }>(
    '/twist/pl'
  );
  return response.data;
}

export async function resetTwistGame() {
  const response = await getPlatform().api.post<ApiEnvelope<null>>('/twist/reset', {});
  return response.data;
}

export const fetchTwistStats = fetchProfitLoss;
