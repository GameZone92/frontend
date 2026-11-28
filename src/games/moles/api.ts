import { getPlatform } from '../core/platform';
import type { MolesRound, MolesStep } from './types';

export interface StartMolesRequest {
  betAmount: number;
  moleCount: number;
  clientSeed?: string;
}

export interface MolesGameResponseData {
  gameId: string;
  betAmount: number;
  moleCount: number;
  status: 'idle' | 'active' | 'won' | 'lost' | 'cashed_out';
  streak: number;
  currentMultiplier: number;
  nextMultiplier: number;
  payoutAmount: number;
  profitAmount: number;
  moleHoles: number[];
  pickedHole: number | null;
  steps: MolesStep[];
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  serverSeed?: string | null;
  completedAt?: Date | string | null;
}

export interface MolesHistoryEnvelope {
  success: boolean;
  data: {
    items: MolesRound[];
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

export interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function createMolesBet(input: StartMolesRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<MolesGameResponseData>>(
    '/moles/start',
    input,
  );
  return response.data;
}

export async function pickMolesHole(input: { gameId: string; hole: number }) {
  const response = await getPlatform().api.post<ApiEnvelope<MolesGameResponseData>>(
    '/moles/pick',
    input,
  );
  return response.data;
}

export async function cashOutMolesBet(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<MolesGameResponseData>>(
    '/moles/cashout',
    input,
  );
  return response.data;
}

export async function fetchActiveMolesGame() {
  const response = await getPlatform().api.get<ApiEnvelope<MolesGameResponseData | null>>(
    '/moles/active',
  );
  return response.data;
}

export async function fetchMolesHistory(options?: { page?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<MolesHistoryEnvelope>(
    `/moles/history${query ? `?${query}` : ''}`,
  );
  return response.data;
}
