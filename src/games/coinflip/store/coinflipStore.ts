import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  CoinSide,
  CoinflipFlip,
  CoinflipResult,
  CoinflipRound,
  CoinflipStatus,
} from '../types';
import { flipCoin, multiplierFor } from '../utils/coinflip';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
  type FairRoundContext,
  type FairSeedInfo,
} from '../../core/fair';
import { COINFLIP_GAME_ID, COINFLIP_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;
const FLIP_DURATION_MS = 1300;

/**
 * The streak in progress: its seeds / float source (local rounds draw every
 * flip from it) and the flips made so far, for the snapshot recorded at the end.
 */
let streakFair: FairRoundContext | null = null;
let streakFlips: CoinflipFlip[] = [];

/** Settles the streak; `seeds` are the local pair's (demo) or the ones the server disclosed. */
function recordStreak(round: CoinflipRound, seeds: FairSeedInfo | null) {
  recordFairRound({
    gameId: COINFLIP_GAME_ID,
    gameName: COINFLIP_GAME_NAME,
    id: round.id,
    bet: round.bet,
    multiplier: round.multiplier,
    payout: round.payout,
    outcome: round.outcome,
    timestamp: round.timestamp,
    result: { flips: round.flips ?? [] },
    seeds,
  });
  streakFair = null;
  streakFlips = [];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export const mapGameToCoinflipRound = (round: any): CoinflipRound | null => {
  if (round.status === 'ACTIVE') return null;
  return {
    id: String(round.id || ''),
    bet: Number(round.wager_amount ?? round.bet ?? 0),
    steps: Number(round.streak ?? round.steps ?? 0),
    multiplier: round.status === 'CASHED_OUT' || round.outcome === 'win' ? Number(round.current_multiplier ?? round.multiplier ?? 0) : 0,
    outcome: round.status === 'CASHED_OUT' || round.outcome === 'win' ? 'win' : 'loss',
    payout: Number(round.payout_amount ?? round.payout ?? 0),
    timestamp: new Date(round.cashed_out_at || round.busted_at || round.created_at || round.createdAt || Date.now()).getTime(),
    serverSeed: round.server_seed || round.serverSeed || undefined,
    serverSeedHash: round.server_seed_hash || round.serverSeedHash || undefined,
    clientSeed: round.client_seed || round.clientSeed || undefined,
    nonce: round.nonce !== undefined ? Number(round.nonce) : undefined,
  };
};

const syncWalletBalance = (walletData: any) => {
  if (!walletData) return;
  const finalBalance = Number(walletData.balance);
  syncUserBalance(finalBalance);
};

export interface CoinflipState {
  betInput: number;

  gameId: string | null;
  status: CoinflipStatus;
  bet: number;
  multiplier: number;
  steps: number;
  pendingPick: CoinSide | null;
  pendingResult: CoinSide | null;
  lastFlip: CoinSide | null;
  flipCount: number;

  lastResult: CoinflipResult | null;
  history: CoinflipRound[];
  demoHistory: CoinflipRound[];
  isRequesting: boolean;
  isHydrating: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  call: (side: CoinSide) => Promise<void>;
  cashOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: CoinflipRound[], totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

let activePage0Promise: Promise<any> | null = null;

export const useCoinflipStore = create<CoinflipState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,

        gameId: null,
        status: 'idle',
        bet: 0,
        multiplier: 1,
        steps: 0,
        pendingPick: null,
        pendingResult: null,
        lastFlip: null,
        flipCount: 0,

        lastResult: null,
        history: [],
        demoHistory: [],
        isRequesting: false,
        isHydrating: false,
        error: null,

        clearDemoSession: () => set({ demoHistory: [] }),

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

        call: async (side) => {
          const s = get();
          if (s.status === 'flipping' || s.isRequesting) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            let activeBet = s.bet;
            if (s.status === 'idle') {
              if (s.betInput <= 0) return;
              const ok = getPlatform().wallet.deduct(s.betInput);
              if (!ok) {
                set({ error: 'Insufficient balance' });
                return;
              }
              activeBet = s.betInput;
              streakFair = beginFairRound(COINFLIP_GAME_ID);
              streakFlips = [];
            }

            const result = flipCoin(streakFair?.random ?? Math.random);
            streakFlips = [...streakFlips, { pick: side, result }];

            set({
              status: 'flipping',
              bet: activeBet,
              pendingPick: side,
              pendingResult: result,
              lastResult: null,
              error: null,
            });

            window.setTimeout(() => {
              const cur = get();
              if (cur.status !== 'flipping') return;
              const won = cur.pendingPick === cur.pendingResult;
              const landed = cur.pendingResult ?? side;

              if (won) {
                const newSteps = cur.steps + 1;
                const newMult = multiplierFor(newSteps);
                set({
                  status: 'playing',
                  multiplier: newMult,
                  steps: newSteps,
                  lastFlip: landed,
                  flipCount: cur.flipCount + 1,
                  pendingPick: null,
                  pendingResult: null,
                });
                return;
              }

              const round: CoinflipRound = {
                id: uid(),
                bet: cur.bet,
                steps: cur.steps,
                multiplier: 0,
                outcome: 'loss',
                payout: 0,
                timestamp: Date.now(),
                flips: streakFlips,
                serverSeed: streakFair?.seeds?.serverSeed ?? undefined,
                serverSeedHash: streakFair?.seeds?.serverSeedHash,
                clientSeed: streakFair?.seeds?.clientSeed,
                nonce: streakFair?.seeds?.nonce,
              };
              recordStreak(round, streakFair?.seeds ?? null);
              set((curState) => ({
                status: 'idle',
                bet: 0,
                multiplier: 1,
                steps: 0,
                lastFlip: landed,
                flipCount: cur.flipCount + 1,
                pendingPick: null,
                pendingResult: null,
                lastResult: {
                  kind: 'loss',
                  amount: cur.bet,
                  multiplier: 0,
                  steps: cur.steps,
                },
                demoHistory: [round, ...curState.demoHistory].slice(0, HISTORY_SIZE),
              }));
            }, FLIP_DURATION_MS);
            return;
          }

          // Live Mode
          let activeBet = s.bet;
          const isNewGame = s.status === 'idle';
          if (isNewGame) {
            if (s.betInput <= 0) return;
            const ok = getPlatform().wallet.deduct(s.betInput);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              return;
            }
            activeBet = s.betInput;
          }
          if (isNewGame) streakFlips = [];

          set({ isRequesting: true, error: null });

          try {
            const endpoint = isNewGame ? '/coinflip/start' : '/coinflip/continue';
            const payload = isNewGame
              ? { betAmount: activeBet, selectedSide: side.toUpperCase() }
              : { roundId: s.gameId, selectedSide: side.toUpperCase() };

            const response = await getPlatform().api.post(endpoint, payload);

            if (!response.data.success) {
              throw new Error(response.data.message || 'Game request failed.');
            }

            const data = response.data.data;
            syncWalletBalance(data.wallet);
            if (isNewGame) beginServerFairRound(COINFLIP_GAME_ID, String(data.round.id));

            const landed = data.result.resultSide.toLowerCase() as CoinSide;
            streakFlips = [...streakFlips, { pick: side, result: landed }];

            set({
              status: 'flipping',
              bet: activeBet,
              pendingPick: side,
              pendingResult: landed,
              lastResult: null,
              isRequesting: false,
            });

            window.setTimeout(() => {
              const cur = get();
              if (cur.status !== 'flipping') return;
              const won = data.result.isWin;

              if (won) {
                set({
                  status: 'playing',
                  gameId: data.round.id,
                  multiplier: Number(data.round.current_multiplier),
                  steps: Number(data.round.streak),
                  lastFlip: landed,
                  flipCount: cur.flipCount + 1,
                  pendingPick: null,
                  pendingResult: null,
                });
                return;
              }

              // Busted
              const round = mapGameToCoinflipRound(data.round);
              if (round) {
                round.flips = streakFlips;
                // Seeds as disclosed by the server (none yet for coin flip).
                recordStreak(round, serverSeedsOf(data.round));
              }
              set({
                status: 'idle',
                gameId: null,
                bet: 0,
                multiplier: 1,
                steps: 0,
                lastFlip: landed,
                flipCount: cur.flipCount + 1,
                pendingPick: null,
                pendingResult: null,
                lastResult: {
                  kind: 'loss',
                  amount: Number(data.round.wager_amount),
                  multiplier: 0,
                  steps: Number(data.round.streak),
                },
                history: round ? [round, ...cur.history].slice(0, HISTORY_SIZE) : cur.history,
              });
            }, FLIP_DURATION_MS);

          } catch (err: any) {
            // Revert optimistic deduction if starting game
            if (isNewGame) {
              adjustUserBalance(activeBet);
            }

            const errMsg = err.response?.data?.message || err.message || 'An error occurred placing bet.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        cashOut: async () => {
          const s = get();
          if (s.status !== 'playing' || s.isRequesting) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            if (s.steps === 0) return;

            const payout = round2(s.bet * s.multiplier);
            getPlatform().wallet.credit(payout);

            const round: CoinflipRound = {
              id: uid(),
              bet: s.bet,
              steps: s.steps,
              multiplier: s.multiplier,
              outcome: 'win',
              payout,
              timestamp: Date.now(),
              flips: streakFlips,
              serverSeed: streakFair?.seeds?.serverSeed ?? undefined,
              serverSeedHash: streakFair?.seeds?.serverSeedHash,
              clientSeed: streakFair?.seeds?.clientSeed,
              nonce: streakFair?.seeds?.nonce,
            };
            recordStreak(round, streakFair?.seeds ?? null);

            set((curState) => ({
              status: 'idle',
              bet: 0,
              multiplier: 1,
              steps: 0,
              lastResult: {
                kind: 'win',
                amount: payout,
                multiplier: s.multiplier,
                steps: s.steps,
              },
              demoHistory: [round, ...curState.demoHistory].slice(0, HISTORY_SIZE),
            }));
            return;
          }

          // Live Mode
          if (!s.gameId) return;

          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/coinflip/cashout', {
              roundId: s.gameId,
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Cash out failed.');
            }

            const data = response.data.data;
            syncWalletBalance(data.wallet);

            const round = mapGameToCoinflipRound(data.round);
            if (round) {
              round.flips = streakFlips;
              recordStreak(round, serverSeedsOf(data.round));
            }

            set((cur) => ({
              status: 'idle',
              gameId: null,
              bet: 0,
              multiplier: 1,
              steps: 0,
              lastResult: {
                kind: 'win',
                amount: Number(data.result.payout),
                multiplier: Number(data.result.multiplier),
                steps: Number(data.result.streak),
              },
              history: round ? [round, ...cur.history].slice(0, HISTORY_SIZE) : cur.history,
              isRequesting: false,
            }));

          } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || 'An error occurred during cash out.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        hydrate: async () => {
          if (get().isHydrating) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            set({
              status: 'idle',
              gameId: null,
              bet: 0,
              multiplier: 1,
              steps: 0,
              lastResult: null,
            });
            return;
          }

          set({ isHydrating: true, error: null });

          try {
            const latestRes = await getPlatform().api.get('/coinflip/latest');
            const latestData = latestRes.data.data;

            clearFairRoundsFor(COINFLIP_GAME_ID);
            if (latestData && latestData.status === 'ACTIVE') {
              // A streak still running on the server: keep rotation blocked until it ends.
              beginServerFairRound(COINFLIP_GAME_ID, String(latestData.id));
              const lastFlip = latestData.flips && latestData.flips.length > 0
                ? (latestData.flips[latestData.flips.length - 1].result_side.toLowerCase() as CoinSide)
                : null;
              set({
                status: 'playing',
                gameId: latestData.id,
                bet: Number(latestData.wager_amount),
                multiplier: Number(latestData.current_multiplier),
                steps: Number(latestData.streak),
                lastFlip,
                lastResult: null,
              });
            } else {
              set({
                status: 'idle',
                gameId: null,
                bet: 0,
                multiplier: 1,
                steps: 0,
                lastResult: null,
              });
            }

          } catch (err) {
            console.error('Failed to hydrate Coinflip store:', err);
          } finally {
            set({ isHydrating: false });
          }
        },

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const response = await getPlatform().api.get(`/coinflip/history?limit=10&page=${pageIndex + 1}`);
              const data = response.data.data;
              if (response.data.success && data && Array.isArray(data.items)) {
                return {
                  items: data.items
                    .map(mapGameToCoinflipRound)
                    .filter((r: any): r is CoinflipRound => r !== null),
                  totalPages: data.pagination.totalPages,
                };
              }
              return null;
            } catch (error) {
              console.error("Failed to fetch Coinflip history:", error);
              return null;
            } finally {
              if (pageIndex === 0) activePage0Promise = null;
            }
          })();

          if (pageIndex === 0) activePage0Promise = promise;

          const result = await promise;
          if (pageIndex === 0 && result) {
            set({ history: result.items });
          }
          return result;
        },

        reset: () =>
          set({
            status: 'idle',
            gameId: null,
            bet: 0,
            multiplier: 1,
            steps: 0,
            pendingPick: null,
            pendingResult: null,
            lastResult: null,
            error: null,
          }),
      }),
      {
        name: 'winpeer-coinflip-history-v2',
        version: 2,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          flipCount: s.flipCount,
          lastFlip: s.lastFlip,
          betInput: s.betInput,
        }),
      },
    ),
  ),
);

export const COIN_FLIP_DURATION_MS = FLIP_DURATION_MS;

onDemoModeChange((enabled) => {
  const store = useCoinflipStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useCoinflipStore.setState({ history: [] });
  if (!enabled && getPlatform().session.hasUser()) {
    void store.hydrate();
  }
}, COINFLIP_GAME_ID);
