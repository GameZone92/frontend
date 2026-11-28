import { getPlatform } from '../core/platform';
import type { DiamondsGameResponse, DiamondsHistoryItem } from './types';

export interface PlaceDiamondsBetPayload {
  betAmount: number;
  clientSeed?: string;
}

export interface DiamondsHistoryResponse {
  items: DiamondsHistoryItem[];
  pagination: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
  totalCount?: number;
  totalPages?: number;
}

/**
 * Places a Diamonds bet on the server.
 */
export async function placeDiamondsBet(
  payload: PlaceDiamondsBetPayload
): Promise<DiamondsGameResponse> {
  const response = await getPlatform().api.post('/diamonds/bets', payload);
  if (!response?.data?.success || !response?.data?.data) {
    throw new Error(response?.data?.message || 'Failed to place diamonds bet.');
  }
  return response.data.data;
}

/**
 * Fetches user's diamonds betting history from the server.
 */
export async function fetchDiamondsHistory(
  page: number = 1,
  limit: number = 10
): Promise<DiamondsHistoryResponse> {
  const response = await getPlatform().api.get(`/diamonds/history?page=${page}&limit=${limit}`);
  const data = response?.data;
  const items = data?.items ?? data?.data?.items ?? [];
  const pagination = data?.pagination ?? data?.data?.pagination;
  const total = pagination?.total ?? data?.totalCount ?? items.length;
  const totalPages = pagination?.totalPages ?? data?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  return {
    items,
    pagination: {
      total,
      totalPages,
      page,
      limit,
    },
    totalCount: total,
    totalPages,
  };
}

/**
 * Fetches user's 90-day profit/loss metrics for Diamonds.
 */
export async function fetchDiamondsProfitLoss(): Promise<{
  success: boolean;
  data: {
    timeframe: string;
    fromDate: string;
    totalBets: number;
    totalWagered: number;
    totalWon: number;
    netProfit: number;
    winsCount: number;
    winPercentage: number;
    highestMultiplier: number;
    highestWinPayout: number;
  };
}> {
  const response = await getPlatform().api.get('/diamonds/pl');
  return response.data;
}

