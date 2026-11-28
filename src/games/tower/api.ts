import { getPlatform } from '../core/platform';
import type { TowerDifficulty } from './types';

export type BackendTowerDifficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'MASTER';
export type BackendTowerGameStatus = 'ACTIVE' | 'CASHED_OUT' | 'LOST' | 'COMPLETED';
export type BackendTowerRoundStatus = 'PENDING' | 'COMPLETED' | 'FAILED';
export type BackendTowerTileResult = 'SAFE' | 'TRAP';

export interface TowerBackendRoundState {
  round: number;
  status: BackendTowerRoundStatus;
  selectedTile: number | null;
  result: BackendTowerTileResult | null;
  multiplier: string | null;
}

export interface TowerBetRequest {
  betAmount: number;
  difficulty: TowerDifficulty;
  clientSeed?: string;
}

export interface TowerGameResponseData {
  gameId: string;
  betAmount: number | string;
  difficulty: BackendTowerDifficulty;
  totalRounds: number;
  currentRound: number;
  totalTiles: number;
  safeTiles: number;
  trapTiles: number;
  rounds: TowerBackendRoundState[];
  currentMultiplier: number | string;
  payoutAmount: number | string;
  profitAmount: number | string;
  status: BackendTowerGameStatus;
  gameHash: string;
  clientSeed: string;
  nonce: number | string;
  nextMultiplier: number | string;
  completedAt: string | null;
  serverSeed?: string | null;
  towerLayout?: number[][];
}

export interface TowerHistoryRecord {
  id: string;
  user_id?: string;
  bet_amount: number | string;
  difficulty: BackendTowerDifficulty;
  total_rounds: number;
  current_round: number;
  current_multiplier: number | string;
  payout_amount: number | string;
  profit_amount: number | string;
  status: BackendTowerGameStatus;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
  house_edge: number | string;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
  /** Per-row progress, including the tile the player picked. */
  rounds?: TowerBackendRoundState[];
  /** Trap positions for every row. */
  tower_layout?: number[][] | null;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

interface HistoryEnvelope {
  success?: boolean;
  message?: string;
  total_count?: number;
  data?: TowerHistoryRecord[];
}

export async function placeTowerBet(input: TowerBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<TowerGameResponseData>>('/tower/bet', input);
  return response.data;
}

export async function pickTowerTile(input: { gameId: string; tileIndex: number }) {
  const response = await getPlatform().api.post<ApiEnvelope<TowerGameResponseData>>('/tower/pick', input);
  return response.data;
}

export async function cashOutTowerGame(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<TowerGameResponseData>>('/tower/cashout', input);
  return response.data;
}

export async function fetchActiveTowerGame() {
  const response = await getPlatform().api.get<ApiEnvelope<TowerGameResponseData | null>>('/tower/active');
  return response.data;
}

export async function fetchTowerGameHistory(page = 1, limit = 50) {
  const response = await getPlatform().api.get<HistoryEnvelope>(`/tower/history?page=${page}&limit=${limit}`);
  return response.data;
}
