import { getPlatform } from '../core/platform';
import type { ChickenDifficulty, ChickenRound } from './types';

export interface ChickenBetRequest {
  betAmount: number;
  difficulty: ChickenDifficulty;
  clientSeed?: string;
}

export interface ChickenGameResponseData {
  gameId: string;
  betAmount: number;
  difficulty: ChickenDifficulty;
  status: 'ACTIVE' | 'BUSTED' | 'CASHED_OUT';
  currentLane: number;
  totalLanes: number;
  accumulatedMultiplier: number;
  nextMultiplier: number;
  payoutAmount: number;
  profitAmount: number;
  laneResults: Array<{
    laneIndex: number;
    multiplier: number;
    isHazard: boolean;
    carColor?: 'red' | 'yellow' | 'blue' | 'purple';
  }>;
  lastLane?: {
    laneIndex: number;
    multiplier: number;
    isHazard: boolean;
    carColor?: 'red' | 'yellow' | 'blue' | 'purple';
  } | null;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  serverSeed?: string | null;
}

export interface ChickenHistoryEnvelope {
  success: boolean;
  data: {
    items: ChickenRound[];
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

export async function createChickenBet(input: ChickenBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<ChickenGameResponseData>>(
    '/chicken/bet',
    input
  );
  return response.data;
}

export async function hopChickenLane(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<ChickenGameResponseData>>(
    '/chicken/hop',
    input
  );
  return response.data;
}

export async function cashOutChickenBet(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<ChickenGameResponseData>>(
    '/chicken/cashout',
    input
  );
  return response.data;
}

export async function fetchActiveChickenGame() {
  const response = await getPlatform().api.get<ApiEnvelope<ChickenGameResponseData | null>>(
    '/chicken/active'
  );
  return response.data;
}

export async function fetchChickenHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<ChickenHistoryEnvelope>(
    `/chicken/history${query ? `?${query}` : ''}`
  );
  return response.data;
}
