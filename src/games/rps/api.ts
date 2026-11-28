import { getPlatform } from '../core/platform';

export type BackendRpsMove = 'ROCK' | 'PAPER' | 'SCISSOR';
export type BackendRpsRoundResult = 'WON' | 'DRAW' | 'LOST';
export type BackendRpsStatus = 'ACTIVE' | 'CASHED_OUT' | 'LOST';

/** One throw of a run, draws included. */
export interface BackendRpsThrow {
  throwIndex: number;
  round: number;
  playerMove: BackendRpsMove;
  houseMove: BackendRpsMove;
  result: BackendRpsRoundResult;
  multiplier: number;
}

/** Raw `rps_game.rps` row; `server_seed` is null until the pair is rotated. */
export interface RpsGameRecord {
  id: string;
  user_id?: string;
  bet_amount: number | string;
  current_round: number;
  throw_count: number;
  rounds: BackendRpsThrow[];
  multiplier: number | string;
  payout: number | string;
  server_seed: string | null;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
  status: BackendRpsStatus;
  ended_at: string | null;
  created_at: string;
  updated_at?: string;
}

/** Shape returned by bet, play, cashout and active. */
export interface RpsGameResponseData {
  game: RpsGameRecord;
  result: {
    gameId: string;
    status: BackendRpsStatus;
    betAmount: number;
    /** Rounds won so far (draws don't count). */
    currentRound: number;
    maxRounds: number;
    multiplier: number;
    nextMultiplier: number | null;
    payout: number;
    potentialPayout: number;
    profit: number;
    canCashOut: boolean;
    rounds: BackendRpsThrow[];
  };
  fairness: {
    serverSeedHash: string;
    clientSeed: string;
    nonce: number | string;
    throwCount: number;
  };
  /** Present when the balance changed: bet placed, cash-out, auto cash-out. */
  wallet?: { balance: string };
}

export interface RpsHistoryResponseData {
  items: RpsGameRecord[];
  data: RpsGameRecord[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  total_count: number;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export async function placeRpsBet(input: { betAmount: number }) {
  const response = await getPlatform().api.post<ApiEnvelope<RpsGameResponseData>>('/rps/bet', input);
  return response.data;
}

export async function playRpsThrow(input: { gameId: string; move: BackendRpsMove }) {
  const response = await getPlatform().api.post<ApiEnvelope<RpsGameResponseData>>('/rps/play', input);
  return response.data;
}

export async function cashOutRpsGame(input: { gameId: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<RpsGameResponseData>>('/rps/cashout', input);
  return response.data;
}

export async function fetchActiveRpsGame() {
  const response = await getPlatform().api.get<ApiEnvelope<RpsGameResponseData | null>>('/rps/active');
  return response.data;
}

export async function fetchRpsHistory(page = 1, limit = 10) {
  const response = await getPlatform().api.get<ApiEnvelope<RpsHistoryResponseData>>(
    `/rps/history?page=${page}&limit=${limit}`,
  );
  return response.data;
}
