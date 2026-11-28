import { getPlatform } from '../core/platform';
import type { DoubleColor } from './types';

export type BackendDoubleSelection = 'RED' | 'BLACK' | 'GREEN';

export interface DoubleBetRequest {
  betAmount: number;
  betSelection: BackendDoubleSelection;
  clientSeed?: string;
}

export interface DoubleBetResponseData {
  round_id: string;
  bet_id: string;
  winning_number: number | string;
  winning_selection: BackendDoubleSelection;
  is_won: boolean;
  wager_amount: number | string;
  payout_amount: number | string;
  wallet_balance: number | string;
  result_multiplier: number | string;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
}

export interface DoubleFairnessResponseData {
  roundId: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number | string;
  winningNumber: number | string;
  winningSelection: BackendDoubleSelection;
  verified: boolean;
}

export interface DoubleHistoryRound {
  id: string;
  user_id?: string;
  bet_selection: BackendDoubleSelection;
  wager_amount: number | string;
  result_multiplier: number | string;
  payout_amount: number | string;
  is_won: boolean;
  created_at: string;
  updated_at?: string;
  round?: {
    id: string;
    user_id?: string;
    server_seed: string;
    server_seed_hash: string;
    client_seed: string;
    nonce: number | string;
    winning_number: number | string;
    winning_selection: BackendDoubleSelection;
    status: string;
    created_at: string;
    updated_at?: string;
  } | null;
}

export interface DoubleLatestRound {
  id: string;
  user_id?: string;
  server_seed: string;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
  winning_number: number | string;
  winning_selection: BackendDoubleSelection;
  status: string;
  created_at: string;
  updated_at?: string;
  bets?: DoubleHistoryRound[];
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
  total_count?: number;
}

interface HistoryEnvelope {
  success?: boolean;
  message?: string;
  data?: DoubleHistoryRound[];
  total_count?: number;
}

export async function placeDoubleBet(input: DoubleBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<DoubleBetResponseData>>(
    '/double/bet',
    {
      betAmount: input.betAmount,
      betSelection: input.betSelection,
      clientSeed: input.clientSeed,
    },
  );
  return response.data;
}

export async function fetchDoubleHistory(limit = 20, page = 1) {
  const response = await getPlatform().api.get<HistoryEnvelope>(
    `/double/history?limit=${limit}&page=${page}`,
  );
  return response.data;
}

export async function fetchLatestDoubleRound() {
  const response = await getPlatform().api.get<ApiEnvelope<DoubleLatestRound | null>>(
    '/double/rounds/latest',
  );
  return response.data;
}

export async function fetchDoubleBet(betId: string) {
  const response = await getPlatform().api.get<ApiEnvelope<DoubleHistoryRound>>(
    `/double/bets/${betId}`,
  );
  return response.data;
}

export async function fetchDoubleFairness(roundId: string) {
  const response = await getPlatform().api.get<ApiEnvelope<DoubleFairnessResponseData>>(
    `/double/rounds/${roundId}/fairness`,
  );
  return response.data;
}

export function toBackendSelection(color: DoubleColor): BackendDoubleSelection {
  return color.toUpperCase() as BackendDoubleSelection;
}
