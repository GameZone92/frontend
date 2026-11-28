import { getPlatform } from '../core/platform';
import type { SnakesDifficulty, SnakesRoll, SnakesRound } from './types';

export interface SnakesBetRequest {
  betAmount: number;
  difficulty: SnakesDifficulty;
  clientSeed?: string;
}

export interface SnakesGameResponseData {
  gameId: string;
  betAmount: number;
  difficulty: SnakesDifficulty;
  status: 'ACTIVE' | 'BITTEN' | 'CASHED_OUT' | 'COMPLETED';
  currentRollNumber: number;
  maxRolls: number;
  tokenPosition: number;
  accumulatedMultiplier: number;
  payoutAmount: number;
  profitAmount: number;
  dice: [number, number];
  diceSum: number;
  stepPath: number[];
  rolls: SnakesRoll[];
  snakePositions: number[];
  board: any[];
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  reason: 'bitten' | 'cashout' | 'max_rolls' | null;
  serverSeed?: string | null;
  wallet?: { balance: string | number; currency?: string };
}

export interface SnakesHistoryEnvelope {
  success: boolean;
  data: {
    items: SnakesRound[];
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
      bestScore: number;
    };
  };
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function createSnakesBet(input: SnakesBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<SnakesGameResponseData>>(
    '/snakes/bet',
    input
  );
  return response.data;
}

export async function rollSnakesAgain(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<SnakesGameResponseData>>(
    '/snakes/roll',
    input
  );
  return response.data;
}

export async function cashOutSnakesBet(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<SnakesGameResponseData>>(
    '/snakes/cashout',
    input
  );
  return response.data;
}

export async function fetchActiveSnakesGame() {
  const response = await getPlatform().api.get<ApiEnvelope<SnakesGameResponseData | null>>(
    '/snakes/active'
  );
  return response.data;
}

export async function fetchSnakesHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<SnakesHistoryEnvelope>(
    query ? `/snakes/history?${query}` : '/snakes/history'
  );
  return response.data;
}


