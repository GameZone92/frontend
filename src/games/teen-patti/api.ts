import { getPlatform } from '../core/platform';
import type {
  TeenPattiBetKey,
  TeenPattiBets,
  TeenPattiBonusRank,
  TeenPattiCard,
  TeenPattiHandRank,
  TeenPattiRound,
  TeenPattiWinner,
} from './types';
import { EMPTY_BETS } from './utils/teenPatti';

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

/** What `POST /teenpatti/play` returns: one dealt and settled round. */
export interface TeenPattiPlayData {
  round: {
    id: string;
    bets: TeenPattiBets;
    totalStake: number;
    handA: TeenPattiCard[];
    handB: TeenPattiCard[];
    rankA: TeenPattiHandRank;
    rankB: TeenPattiHandRank;
    bonus: TeenPattiBonusRank;
    winner: TeenPattiWinner;
    payout: number;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
    timestamp: string;
  };
  fairness: { serverSeedHash: string; clientSeed: string; nonce: number };
  wallet?: { balance: string | number };
  result: {
    kind: 'win' | 'push' | 'loss';
    totalStake: number;
    payout: number;
    paying: { key: TeenPattiBetKey; stake: number; payout: number }[];
  };
}

/** A row of `GET /teenpatti/history` (the model's JSON, without the server seed). */
interface TeenPattiHistoryRow {
  id: string;
  bets: TeenPattiBets | string;
  total_wager_amount: number | string;
  payout_amount: number | string;
  hand_a: TeenPattiCard[] | string;
  hand_b: TeenPattiCard[] | string;
  rank_a: TeenPattiHandRank;
  rank_b: TeenPattiHandRank;
  bonus_rank: TeenPattiBonusRank;
  outcome: TeenPattiWinner;
  server_seed_hash: string;
  client_seed: string;
  nonce: number;
  created_at: string;
}

export interface TeenPattiHistoryData {
  rounds: TeenPattiHistoryRow[];
  totalCount: number;
  totalPages: number;
}

export async function playTeenPattiRound(input: { bets: TeenPattiBets; clientSeed: string }) {
  const response = await getPlatform().api.post<ApiEnvelope<TeenPattiPlayData>>('/teenpatti/play', input);
  return response.data;
}

export async function fetchTeenPattiHistory(page = 1, limit = 10) {
  const response = await getPlatform().api.get<ApiEnvelope<TeenPattiHistoryData>>(
    `/teenpatti/history?page=${page}&limit=${limit}`,
  );
  return response.data;
}

const parse = <T,>(v: T | string): T => (typeof v === 'string' ? (JSON.parse(v) as T) : v);

export function mapApiToRound(row: TeenPattiHistoryRow): TeenPattiRound {
  return {
    id: String(row.id),
    bets: { ...EMPTY_BETS, ...parse(row.bets) },
    totalStake: Number(row.total_wager_amount),
    payout: Number(row.payout_amount),
    handA: parse(row.hand_a),
    handB: parse(row.hand_b),
    rankA: row.rank_a,
    rankB: row.rank_b,
    bonus: row.bonus_rank,
    winner: row.outcome,
    timestamp: new Date(row.created_at).getTime(),
    serverSeedHash: row.server_seed_hash,
    clientSeed: row.client_seed,
    nonce: row.nonce,
  };
}
