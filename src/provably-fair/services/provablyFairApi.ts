import axiosInstance from '../../services/axios';

export interface ActiveSeedPairResponse {
  id: string;
  user_id: string;
  server_seed_hash: string;
  client_seed: string;
  nonce: number;
  status: 'ACTIVE' | 'REVEALED';
  created_at: string;
  updated_at: string;
}

export interface RevealedSeedPair {
  id: string;
  user_id: string;
  server_seed: string;
  server_seed_hash: string;
  client_seed: string;
  nonce: number;
  status: 'REVEALED';
  source?: string;
  revealed_at: string;
  created_at: string;
  updated_at: string;
}

export interface VerificationStep {
  title: string;
  description: string;
  value: any;
}

export interface VerificationResponse {
  game: string;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  hmac: string;
  outcome: any;
  steps: VerificationStep[];
  isHashValid: boolean;
}

export interface RotateSeedsOptions {
  newClientSeed?: string;
  source?: string;
}

export class ProvablyFairAPI {
  /**
   * Fetches the user's active seed pair from backend.
   */
  static async getActiveSeeds(): Promise<ActiveSeedPairResponse> {
    const res = await axiosInstance.get('/provably-fair/seeds');
    return res.data.data;
  }

  /**
   * Rotates seeds: reveals current active server seed and generates new seed pair.
   */
  static async rotateSeeds(
    optionsOrClientSeed?: RotateSeedsOptions | string,
    legacySource: string = 'Fairness Page'
  ): Promise<{
    previousSeedPair: RevealedSeedPair | null;
    activeSeedPair: ActiveSeedPairResponse;
  }> {
    const options: RotateSeedsOptions =
      typeof optionsOrClientSeed === 'string'
        ? { newClientSeed: optionsOrClientSeed, source: legacySource }
        : optionsOrClientSeed ?? {};

    const res = await axiosInstance.post('/provably-fair/seeds/rotate', {
      newClientSeed: options.newClientSeed?.trim() || undefined,
      source: options.source?.trim() || 'Fairness Page',
    });
    return res.data.data;
  }

  /**
   * Updates user custom client seed and resets nonce.
   */
  static async updateClientSeed(clientSeed: string): Promise<ActiveSeedPairResponse> {
    const res = await axiosInstance.post('/provably-fair/seeds/client-seed', {
      clientSeed,
    });
    return res.data.data;
  }

  /**
   * Fetches paginated past revealed seeds history.
   */
  static async getSeedHistory(
    page: number = 1,
    limit: number = 10
  ): Promise<{
    pairs: RevealedSeedPair[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const res = await axiosInstance.get('/provably-fair/seeds/history', {
      params: { page, limit },
    });
    return res.data.data;
  }

  /**
   * Fetches revealed seed by server_seed_hash.
   */
  static async getSeedByHash(hash: string): Promise<string | null> {
    const res = await axiosInstance.get(`/provably-fair/seeds/${encodeURIComponent(hash)}`);
    return res.data?.data?.serverSeed ?? null;
  }

  /**
   * Public independent verification calculator.
   */
  static async verifyOutcome(payload: {
    game: string;
    serverSeed: string;
    clientSeed: string;
    nonce: number;
    options?: any;
    serverSeedHash?: string;
  }): Promise<VerificationResponse> {
    const res = await axiosInstance.post('/provably-fair/verify', payload);
    return res.data.data;
  }
}

