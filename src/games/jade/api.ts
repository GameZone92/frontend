import { getPlatform } from '../core/platform';
import type { JadeGrade, JadeRound } from './types';

export interface JadeCutRequest {
  betAmount: number;
  batchCount?: number;
  clientSeed?: string;
}

export interface JadeCutItem {
  gem: JadeGrade;
  name: string;
  multiplier: number;
  payout: number;
}

export interface JadeRoundResponseData {
  id: string;
  betAmount: number;
  batchCount: number;
  totalStake: number;
  payout: number;
  multiplier: number;
  gem: JadeGrade;
  gems: JadeCutItem[];
  outcome: 'win' | 'loss';
  serverSeed?: string | null;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  createdAt: string | number;
}

export interface JadePlayResponseData {
  round: JadeRoundResponseData;
  wallet: {
    balance: string;
    currency: string;
  };
}

export interface JadeHistoryEnvelope {
  success: boolean;
  message?: string;
  data: {
    items: JadeRound[];
    pagination: {
      total: number;
      totalPages: number;
      page: number;
      limit: number;
    };
  };
  items?: JadeRound[];
  totalCount?: number;
  totalPages?: number;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function cutJadeStone(input: JadeCutRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<JadePlayResponseData>>(
    '/jade/cut',
    input
  );
  return response.data;
}

export async function fetchJadeHistory(options?: {
  page?: number;
  limit?: number;
}) {
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 20;

  const response = await getPlatform().api.get<JadeHistoryEnvelope>(
    `/jade/history?page=${page}&limit=${limit}`
  );
  return response.data;
}

export async function fetchLatestJadeRound() {
  const response = await getPlatform().api.get<ApiEnvelope<JadeRoundResponseData | null>>(
    '/jade/latest'
  );
  return response.data;
}

