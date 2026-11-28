import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { randomHex, sha256Hex } from '../lib/fairness';
import { ProvablyFairAPI, type RevealedSeedPair } from '../services/provablyFairApi';

export interface SeedPair {
  id: string;
  clientSeed: string;
  serverSeed: string;
  hashedServerSeed: string;
  nonce: number;
  source?: string;
  /** When this pair was retired (ms since epoch). */
  rotatedAt: number;
}

export interface RotateSeedOptions {
  clientSeed?: string;
  source?: string;
}

export interface HistoryPageResult {
  pairs: SeedPair[];
  total: number;
  totalPages: number;
  page: number;
}

interface SeedState {
  clientSeed: string;
  serverSeed: string;
  hashedServerSeed: string;
  nonce: number;
  history: SeedPair[];
  historyTotal: number;
  historyVersion: number;
  isLoading: boolean;
  error: string | null;

  /** Fetches active pair from backend (or creates local fallback if offline/demo). */
  ensureActivePair: () => Promise<void>;

  /** Rotates seed pair via backend API, revealing server_seed and committing new hash. */
  rotate: (optionsOrClientSeed?: RotateSeedOptions | string, legacySource?: string) => Promise<void>;

  /** Fetches revealed history from backend for a specific page with server-side pagination. */
  fetchHistoryPage: (page?: number, limit?: number) => Promise<HistoryPageResult>;

  /** Fetches revealed history from backend. */
  loadHistory: (page?: number, limit?: number) => Promise<void>;
}

async function fallbackPair(clientSeed?: string) {
  const serverSeed = randomHex(32);
  return {
    clientSeed: clientSeed?.trim() || randomHex(8),
    serverSeed,
    hashedServerSeed: await sha256Hex(serverSeed),
    nonce: 0,
  };
}

let pending: Promise<void> | undefined;

export const useSeedStore = create<SeedState>()(
  persist(
    (set, get) => ({
      clientSeed: '',
      serverSeed: '',
      hashedServerSeed: '',
      nonce: 0,
      history: [],
      historyTotal: 0,
      historyVersion: 0,
      isLoading: false,
      error: null,

      ensureActivePair: async () => {
        if (pending) return pending;

        pending = (async () => {
          try {
            set({ isLoading: true, error: null });
            const active = await ProvablyFairAPI.getActiveSeeds();
            if (active && active.server_seed_hash) {
              set({
                clientSeed: active.client_seed,
                hashedServerSeed: active.server_seed_hash,
                nonce: active.nonce,
                isLoading: false,
              });
              return;
            }
          } catch {
            // Guest / Offline fallback
            if (!get().hashedServerSeed) {
              const pair = await fallbackPair();
              set({ ...pair, isLoading: false });
            } else {
              set({ isLoading: false });
            }
          }
        })().finally(() => {
          pending = undefined;
        });

        return pending;
      },

      rotate: async (optionsOrClientSeed?: RotateSeedOptions | string, legacySource?: string) => {
        const options: RotateSeedOptions =
          typeof optionsOrClientSeed === 'string'
            ? { clientSeed: optionsOrClientSeed, source: legacySource }
            : optionsOrClientSeed ?? {};
        const newClientSeed = options.clientSeed?.trim() || undefined;
        const source = options.source?.trim() || 'Fairness Page';

        try {
          set({ isLoading: true, error: null });
          const res = await ProvablyFairAPI.rotateSeeds({
            newClientSeed,
            source,
          });

          if (res && res.activeSeedPair) {
            const retired: SeedPair[] = [];
            if (res.previousSeedPair) {
              retired.push({
                id: res.previousSeedPair.id,
                clientSeed: res.previousSeedPair.client_seed,
                serverSeed: res.previousSeedPair.server_seed,
                hashedServerSeed: res.previousSeedPair.server_seed_hash,
                nonce: res.previousSeedPair.nonce,
                source: res.previousSeedPair.source || source,
                rotatedAt: res.previousSeedPair.revealed_at
                  ? new Date(res.previousSeedPair.revealed_at).getTime()
                  : Date.now(),
              });
            }

            set((state) => ({
              clientSeed: res.activeSeedPair.client_seed,
              hashedServerSeed: res.activeSeedPair.server_seed_hash,
              nonce: res.activeSeedPair.nonce,
              serverSeed: '', // Hidden for active
              history: [...retired, ...state.history],
              historyTotal: (state.historyTotal || state.history.length) + (retired.length > 0 ? 1 : 0),
              historyVersion: state.historyVersion + 1,
              isLoading: false,
            }));
            return;
          }
        } catch {
          // Fallback rotation for guest
          const current = get();
          const next = await fallbackPair(newClientSeed);
          const retired: SeedPair | null = current.hashedServerSeed
            ? {
                id: current.hashedServerSeed,
                clientSeed: current.clientSeed,
                serverSeed: current.serverSeed,
                hashedServerSeed: current.hashedServerSeed,
                nonce: current.nonce,
                source: source,
                rotatedAt: Date.now(),
              }
            : null;

          set((state) => ({
            ...next,
            history: retired ? [retired, ...state.history] : state.history,
            historyTotal: (state.historyTotal || state.history.length) + (retired ? 1 : 0),
            historyVersion: state.historyVersion + 1,
            isLoading: false,
          }));
        }
      },

      fetchHistoryPage: async (page: number = 1, limit: number = 10) => {
        try {
          const res = await ProvablyFairAPI.getSeedHistory(page, limit);
          if (res && res.pairs) {
            const mapped: SeedPair[] = res.pairs.map((p: RevealedSeedPair) => ({
              id: p.id,
              clientSeed: p.client_seed,
              serverSeed: p.server_seed,
              hashedServerSeed: p.server_seed_hash,
              nonce: p.nonce,
              source: p.source || (p.nonce === 0 ? 'Fairness Page' : 'Fairness Page'),
              rotatedAt: p.revealed_at
                ? new Date(p.revealed_at).getTime()
                : new Date(p.created_at).getTime(),
            }));

            set((state) => ({
              historyTotal: res.total,
              history: page === 1 ? mapped : state.history,
            }));

            return {
              pairs: mapped,
              total: res.total,
              totalPages: Math.max(1, res.totalPages || Math.ceil(res.total / limit)),
              page: res.page || page,
            };
          }
        } catch {
          // Guest / offline fallback
        }

        const localHistory = get().history || [];
        const total = localHistory.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const safePage = Math.min(Math.max(1, page), totalPages);
        const start = (safePage - 1) * limit;
        const pairs = localHistory.slice(start, start + limit);

        set({ historyTotal: total });

        return {
          pairs,
          total,
          totalPages,
          page: safePage,
        };
      },

      loadHistory: async (page: number = 1, limit: number = 10) => {
        await get().fetchHistoryPage(page, limit);
      },
    }),
    { name: 'winpeer_provably_fair_seeds' },
  ),
);
