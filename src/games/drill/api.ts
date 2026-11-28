import { getPlatform } from '../core/platform';
import type { DrillId } from './types';

export interface DrillBetRequest {
  betAmount: number;
  target: number;
  chosenDrill: DrillId;
  clientSeed?: string;
}

export interface DrillBetResponseData {
  round: {
    id: string;
    user_id: string;
    server_seed: string | null;
    server_seed_hash: string;
    client_seed: string;
    nonce: number;
    cyan_multiplier: number;
    yellow_multiplier: number;
    green_multiplier: number;
    chosen_drill: DrillId;
    chosen_multiplier: number;
    status: string;
  };
  bet: {
    id: string;
    round_id: string;
    user_id: string;
    target: number;
    chosen_drill: DrillId;
    win_chance: number;
    chosen_multiplier: number;
    wager_amount: number;
    payout_amount: number;
    is_won: boolean;
  };
  result: {
    multiplier: number;
    target: number;
    chosenDrill: DrillId;
    outcomes: Record<DrillId, number>;
    isWin: boolean;
    profit: number;
    payout: number;
  };
  fairness: {
    serverSeed: string | null;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
  };
  wallet: {
    balance: string;
    currency: string;
  };
}

export interface DrillHistoryEnvelope {
  success: boolean;
  message?: string;
  data: {
    items: any[];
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

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function createDrillBet(input: DrillBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<DrillBetResponseData>>(
    '/drill/bets',
    input
  );
  return response.data;
}

export async function fetchDrillHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const url = query ? `/drill/history?${query}` : '/drill/history';

  const response = await getPlatform().api.get<DrillHistoryEnvelope>(url);
  return response.data;
}

export async function fetchLatestDrillRound() {
  const response = await getPlatform().api.get<ApiEnvelope<any>>('/drill/rounds/latest');
  return response.data;
}

export async function fetchDrillFairness(roundId: string) {
  const response = await getPlatform().api.get<ApiEnvelope<any>>(`/drill/rounds/${roundId}/fairness`);
  return response.data;
}

