import { getPlatform } from '../core/platform';

export type BackendMinesStatus = 'ACTIVE' | 'CASHED_OUT' | 'EXPLODED';

export interface MinesBetRequest {
  betAmount: number;
  minesCount: number;
  clientSeed?: string;
}

export interface MinesBetResponseData {
  gameId: string;
  betAmount: number | string;
  minesCount: number | string;
  nonce: number | string;
  gameHash: string;
  status: BackendMinesStatus;
  revealedTiles: number[];
  nextMultiplier: number | string;
  clientSeed: string;
}

export interface MinesRevealResponseData {
  status: BackendMinesStatus;
  revealedTiles: number[];
  multiplier?: number | string;
  currentPayout?: number | string;
  nextMultiplier?: number | string;
  minePositions?: number[];
  gameHash?: string;
  clientSeed?: string;
  nonce?: number | string;
  serverSeed?: string;
}

export interface MinesCashoutResponseData {
  status: BackendMinesStatus;
  multiplier: number | string;
  payout: number | string;
  gameHash: string;
  clientSeed: string;
  nonce: number | string;
  minePositions: number[];
  serverSeed?: string;
}

export interface MinesActiveResponseData {
  gameId: string;
  betAmount: number | string;
  minesCount: number | string;
  status: BackendMinesStatus;
  revealedTiles: number[];
  multiplier: number | string;
  currentPayout: number | string;
  nextMultiplier: number | string;
  gameHash: string;
  nonce: number | string;
  clientSeed: string;
}

export interface MinesHistoryRecord {
  id: string;
  user_id?: string;
  bet_amount: number | string;
  mine_count: number | string;
  mine_positions: number[];
  revealed_tiles: number[];
  server_seed: string;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
  multiplier: number | string;
  payout: number | string;
  status: BackendMinesStatus;
  ended_at: string | null;
  created_at: string;
  updated_at?: string;
}

interface ApiEnvelope<T> {
  message?: string;
  data?: T;
}

interface HistoryEnvelope {
  total_count?: number;
  best_score: string;
  wins_count: number;
  win_percentage: number;
  data?: MinesHistoryRecord[];
}

export async function createMinesBet(input: MinesBetRequest) {
  const response = await getPlatform().api.post<ApiEnvelope<MinesBetResponseData>>(
    '/mines/bet',
    input,
  );
  return response.data;
}

export async function revealMinesTile(input: {
  gameId: string;
  tileIndex: number;
}) {
  const response = await getPlatform().api.post<ApiEnvelope<MinesRevealResponseData>>('/mines/reveal', input);
  return response.data;
}

export async function cashOutMinesBet(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<MinesCashoutResponseData>>('/mines/cashout', input);
  return response.data;
}

export async function fetchActiveMinesGame() {
  const response = await getPlatform().api.get<ApiEnvelope<MinesActiveResponseData | null>>(
    '/mines/active',
  );
  return response.data;
}

export async function fetchMinesHistory(options?: {
  page?: number;
  limit?: number;
}) {
  const params = new URLSearchParams();
  if (typeof options?.page === 'number') {
    params.set('page', String(options.page));
  }
  if (typeof options?.limit === 'number') {
    params.set('limit', String(options.limit));
  }

  const query = params.toString();
  const response = await getPlatform().api.get<HistoryEnvelope>(
    query ? `/mines/history?${query}` :  '/mines/history'
  );
  return response.data;
}
