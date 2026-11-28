import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { activeFairGameIds } from './activeRounds';
import { hashServerSeed, randomSeedHex } from './engine';
import { advanceSecrets, createSecrets, secretsFor, type LocalSecrets } from './localSecrets';
import { getFairGame } from './registry';
import type { FairSeedInfo } from './types';

/** A retired (rotated) pair: its server seed is public now. */
export interface FairSeedPair {
  id: string;
  clientSeed: string;
  serverSeed: string;
  hashedServerSeed: string;
  /** Bets made with the pair. */
  nonce: number;
  /** When this pair was retired (ms since epoch). */
  rotatedAt: number;
}

export type RotateResult =
  | { ok: true; revealed: FairSeedPair | null }
  | { ok: false; reason: string };

export interface FairSeedState {
  /** Client seed of the active pair (chosen by the player). */
  clientSeed: string;
  /** SHA-256 of the active server seed: the commitment shown before any bet. */
  hashedServerSeed: string;
  /** SHA-256 of the server seed that becomes active at the next rotation. */
  nextHashedServerSeed: string;
  /** Bets made so far with the active pair (= the next bet's nonce). */
  nonce: number;
  /** Retired pairs, newest first, with their revealed server seeds. */
  history: FairSeedPair[];
  /** Creates the first pair if none exists yet. */
  ensureActivePair: () => Promise<void>;
  /**
   * Retires the active pair (revealing its server seed) and activates the
   * pre-committed next one with `clientSeed` (random when empty). Refused while
   * a round is in progress in any game.
   */
  rotate: (clientSeed?: string) => Promise<RotateResult>;
  /** Claims the next nonce of the active pair for a bet and returns the public seeds used. */
  consumeNonce: () => FairSeedInfo;
  /** Server seed of a retired pair, or null while the pair is active / unknown. */
  revealServerSeed: (hash: string) => string | null;
  /** Bets made with the pair that owns `hash` (active or rotated), or null if unknown. */
  betsWithPair: (hash: string) => number | null;
}

const newClientSeed = () => randomSeedHex(5);

function publicPair(secrets: LocalSecrets, clientSeed?: string) {
  return {
    clientSeed: clientSeed?.trim() || newClientSeed(),
    hashedServerSeed: hashServerSeed(secrets.active),
    nextHashedServerSeed: hashServerSeed(secrets.next),
    nonce: 0,
  };
}

/** Message shown when rotation is refused because rounds are running. */
export function activeRoundsMessage(gameIds: string[]): string {
  const names = gameIds.map((id) => getFairGame(id)?.name ?? id);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  return `Finish your active ${list} ${names.length > 1 ? 'rounds' : 'round'} before rotating your seed pair.`;
}

/**
 * Public half of the **local** seed authority: what the player may see (client
 * seed, hashed server seeds, nonce, retired pairs). The raw active server seed
 * is never in this store; see `localSecrets.ts`.
 */
export const useFairSeedStore = create<FairSeedState>()(
  persist(
    (set, get) => {
      /** Secrets for the published hashes, re-creating the pair when they are missing. */
      const syncedSecrets = (): LocalSecrets => {
        const s = get();
        const secrets = s.hashedServerSeed ? secretsFor(s.hashedServerSeed, s.nextHashedServerSeed) : null;
        if (secrets) return secrets;
        const fresh = createSecrets();
        set(publicPair(fresh, s.clientSeed || undefined));
        return fresh;
      };

      return {
        clientSeed: '',
        hashedServerSeed: '',
        nextHashedServerSeed: '',
        nonce: 0,
        history: [],

        ensureActivePair: () => {
          syncedSecrets();
          return Promise.resolve();
        },

        rotate: (clientSeed) => {
          const running = activeFairGameIds();
          if (running.length > 0) {
            return Promise.resolve({ ok: false, reason: activeRoundsMessage(running) });
          }
          const current = get();
          const secrets = syncedSecrets();
          const { retired, secrets: next } = advanceSecrets(secrets);
          const revealed: FairSeedPair = {
            id: current.hashedServerSeed || hashServerSeed(retired),
            clientSeed: get().clientSeed,
            serverSeed: retired,
            hashedServerSeed: hashServerSeed(retired),
            nonce: get().nonce,
            rotatedAt: Date.now(),
          };
          set({
            ...publicPair(next, clientSeed),
            history: [revealed, ...get().history.filter((p) => p.id !== revealed.id)],
          });
          return Promise.resolve({ ok: true, revealed });
        },

        consumeNonce: () => {
          syncedSecrets();
          const s = get();
          set({ nonce: s.nonce + 1 });
          return {
            clientSeed: s.clientSeed,
            serverSeedHash: s.hashedServerSeed,
            serverSeed: null,
            nonce: s.nonce,
            source: 'local',
          };
        },

        revealServerSeed: (hash) => {
          const wanted = hash.trim().toLowerCase();
          if (!wanted) return null;
          // Strictly only reveal if this pair was rotated and saved in history
          return get().history.find((p) => p.hashedServerSeed.toLowerCase() === wanted)?.serverSeed ?? null;
        },

        betsWithPair: (hash) => {
          const wanted = hash.trim().toLowerCase();
          const s = get();
          if (wanted === s.hashedServerSeed) return s.nonce;
          return s.history.find((p) => p.hashedServerSeed === wanted)?.nonce ?? null;
        },
      };
    },
    {
      name: 'winpeer_provably_fair_seeds',
      version: 2,
      partialize: (s) => ({
        clientSeed: s.clientSeed,
        hashedServerSeed: s.hashedServerSeed,
        nextHashedServerSeed: s.nextHashedServerSeed,
        nonce: s.nonce,
        history: s.history,
      }),
      // v1 kept the active server seed in this (UI-readable) store: move it to the secrets.
      migrate: (persisted, version) => {
        const s = { ...(persisted as Record<string, unknown>) };
        if (version < 2) {
          const serverSeed = typeof s.serverSeed === 'string' ? s.serverSeed : '';
          delete s.serverSeed;
          if (serverSeed) {
            const secrets = createSecrets({ active: serverSeed });
            s.hashedServerSeed = hashServerSeed(secrets.active);
            s.nextHashedServerSeed = hashServerSeed(secrets.next);
          } else {
            s.hashedServerSeed = '';
            s.nextHashedServerSeed = '';
          }
        }
        return s as unknown as FairSeedState;
      },
    },
  ),
);

/**
 * Raw server seed of the active local pair, for seeding a round. Internal to
 * the kit (only `beginFairRound` calls it); never pass it to UI.
 */
export function activeLocalServerSeedFor(hash: string): string | null {
  const s = useFairSeedStore.getState();
  if (s.hashedServerSeed !== hash) return null;
  return secretsFor(s.hashedServerSeed, s.nextHashedServerSeed)?.active ?? null;
}
