import { getPlatform } from '../core/platform';
import type { PumpDifficulty, PumpStatus } from './types';

export interface StartPumpRoundPayload {
  betAmount: number;
  difficulty: PumpDifficulty;
  clientSeed?: string;
}

export interface PumpActionPayload {
  gameId: string;
}

export interface BackendPumpGameData {
  gameId: string;
  betAmount: number;
  difficulty: PumpDifficulty;
  currentStep: number;
  maxSteps: number;
  currentMultiplier: number;
  nextMultiplier: number;
  payoutAmount: number;
  status: PumpStatus;
  burstStep: number | null;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  completedAt: string | null;
  serverSeed?: string | null;
  walletBalance?: string | number;
}

export interface BackendPumpHistoryItem {
  id: string;
  user_id: string;
  bet_amount: number | string;
  difficulty: PumpDifficulty;
  current_step: number;
  max_steps: number;
  burst_step: number | null;
  current_multiplier: number | string;
  payout_amount: number | string;
  profit_amount: number | string;
  status: PumpStatus;
  server_seed_hash: string;
  server_seed?: string | null;
  client_seed: string;
  nonce: number;
  completed_at: string | null;
  created_at: string;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

interface HistoryEnvelope {
  success?: boolean;
  message?: string;
  data?: BackendPumpHistoryItem[];
  items?: BackendPumpHistoryItem[];
  totalCount?: number;
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export async function placePumpBetApi(payload: StartPumpRoundPayload): Promise<BackendPumpGameData> {
  const platform = getPlatform();
  const response = await platform.api.post<ApiEnvelope<BackendPumpGameData>>('/pump/start', payload);
  if (!response.data?.data) {
    throw new Error(response.data?.message || 'Failed to start pump round');
  }
  return response.data.data;
}

export async function pumpActionApi(payload: PumpActionPayload): Promise<BackendPumpGameData> {
  const platform = getPlatform();
  const response = await platform.api.post<ApiEnvelope<BackendPumpGameData>>('/pump/pump', payload);
  if (!response.data?.data) {
    throw new Error(response.data?.message || 'Failed to pump balloon');
  }
  return response.data.data;
}

export async function cashOutPumpApi(payload: PumpActionPayload): Promise<BackendPumpGameData> {
  const platform = getPlatform();
  const response = await platform.api.post<ApiEnvelope<BackendPumpGameData>>('/pump/cashout', payload);
  if (!response.data?.data) {
    throw new Error(response.data?.message || 'Failed to cash out pump round');
  }
  return response.data.data;
}

export async function fetchActivePumpGameApi(): Promise<BackendPumpGameData | null> {
  const platform = getPlatform();
  const response = await platform.api.get<ApiEnvelope<BackendPumpGameData | null>>('/pump/active');
  return response.data?.data ?? null;
}

export async function fetchPumpHistoryApi(
  page = 1,
  limit = 10
): Promise<{ items: BackendPumpHistoryItem[]; totalPages: number; totalCount: number }> {
  const platform = getPlatform();
  const response = await platform.api.get<HistoryEnvelope>(`/pump/history?page=${page}&limit=${limit}`);
  const items = response.data?.items ?? response.data?.data ?? [];
  const pagination = response.data?.pagination;
  const totalCount = pagination?.totalItems ?? response.data?.totalCount ?? items.length;
  const totalPages = pagination?.totalPages ?? Math.ceil(totalCount / limit);
  return { items, totalPages, totalCount };
}
