import { getPlatform } from '../core/platform';

export type BackendBulletMove = 'FIRE' | 'SWITCH';
export type BackendBulletShooter = 'player' | 'enemy';
/** `CASHED_OUT`: settled at the banked multiplier because the seed pair was rotated mid-game. */
export type BackendBulletStatus = 'ACTIVE' | 'WON' | 'LOST' | 'CASHED_OUT';

/** One resolved shot. Shot `i` of a game always uses chamber `i`. */
export interface BackendBulletShot {
  chamber: number;
  shooter: BackendBulletShooter;
  fired: boolean;
  /** True when the shot played by itself (only loaded chambers were left). */
  forced: boolean;
  /** Banked multiplier after this shot, floored to the cent. */
  multiplier: number;
}

/** Raw `bullet_game.bullet` row; `server_seed` is null until the pair is rotated. */
export interface BulletGameRecord {
  id: string;
  user_id?: string;
  bet_amount: number | string;
  bullet_count: number;
  shots: BackendBulletShot[];
  multiplier: number | string;
  payout: number | string;
  server_seed: string | null;
  server_seed_hash: string;
  client_seed: string;
  nonce: number | string;
  status: BackendBulletStatus;
  ended_at: string | null;
  created_at: string;
  updated_at?: string;
  /** The whole cylinder (`true` = loaded), on history rows of finished games. */
  layout?: boolean[] | null;
}

/** Shape returned by bet, play, active and latest. */
export interface BulletGameResponseData {
  game: BulletGameRecord;
  result: {
    gameId: string;
    status: BackendBulletStatus;
    betAmount: number;
    bullets: number;
    chambers: number;
    /** Every shot so far, including forced shots that played after the move. */
    shots: BackendBulletShot[];
    shooters: BackendBulletShooter[];
    lastShot: BackendBulletShot | null;
    multiplier: number;
    nextMultiplier: number | null;
    risk: number | null;
    canSwitch: boolean;
    payout: number;
    potentialPayout: number;
    profit: number;
    /** The cylinder, revealed once the game is over (null while it runs). */
    layout: boolean[] | null;
  };
  fairness: {
    serverSeedHash: string;
    clientSeed: string;
    nonce: number | string;
    shotCount: number;
  };
  /** Present when the balance changed: bet placed, game won. */
  wallet?: { balance: string };
}

export interface BulletHistoryResponseData {
  items: BulletGameRecord[];
  data: BulletGameRecord[];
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

/** Places the bet and takes the player's first shot (the first Fire starts the round). */
export async function placeBulletBet(input: { betAmount: number; bulletCount: number }) {
  const response = await getPlatform().api.post<ApiEnvelope<BulletGameResponseData>>('/bullet/bet', input);
  return response.data;
}

/** FIRE: the player shoots himself. SWITCH: the enemy shoots himself once. */
export async function playBulletMove(input: { gameId: string; move: BackendBulletMove }) {
  const response = await getPlatform().api.post<ApiEnvelope<BulletGameResponseData>>('/bullet/play', input);
  return response.data;
}

export async function fetchActiveBulletGame() {
  const response = await getPlatform().api.get<ApiEnvelope<BulletGameResponseData | null>>('/bullet/active');
  return response.data;
}

export async function fetchBulletHistory(page = 1, limit = 10) {
  const response = await getPlatform().api.get<ApiEnvelope<BulletHistoryResponseData>>(
    `/bullet/history?page=${page}&limit=${limit}`,
  );
  return response.data;
}
