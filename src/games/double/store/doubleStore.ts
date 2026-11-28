import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  DoubleColor,
  DoubleLiveBet,
  DoubleRecentSpin,
  DoubleResult,
  DoubleRound,
  DoubleStatus,
} from '../types';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { recordFairRound } from '../../core/fair';
import { DOUBLE_GAME_ID, DOUBLE_GAME_NAME, doubleResultOf } from '../fair';
import { doubleSocket, type DoubleInitStatePayload } from '../services/doubleSocket';
import type { HistoryPage } from '../../core';
import { useAuthStore } from '@shared/store/authStore';
import { useDemoDoubleStore } from './demoDoubleStore';

export { useDemoDoubleStore };

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 4000;
let activePage0Promise: Promise<HistoryPage<DoubleRound> | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function parseTimestamp(value?: string | null): number {
  if (!value) return Date.now();
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapHistoryRound(b: any): DoubleRound {
  const round = b.round || {};
  const pick = (b.bet_selection || b.selected_color || 'red').toLowerCase() as DoubleColor;
  const rolledNum = round.winning_number != null ? Number(round.winning_number) : round.rolled_number != null ? Number(round.rolled_number) : 0;
  const rolledCol = (round.winning_selection || round.rolled_color || (rolledNum === 0 ? 'green' : [1, 2, 3, 4, 5, 6, 7].includes(rolledNum) ? 'red' : 'black')).toLowerCase() as DoubleColor;
  const isWon = Boolean(b.is_won);
  const mult = isWon ? (Number(b.result_multiplier ?? b.multiplier) || (pick === 'green' ? 14 : 2)) : 0;

  return {
    id: b.id,
    bet: round2(toNumber(b.wager_amount)),
    pickColor: pick,
    rolledNumber: rolledNum,
    rolledColor: rolledCol,
    outcome: isWon ? 'win' : 'loss',
    multiplier: mult,
    payout: round2(toNumber(b.payout_amount) || (isWon ? (Number(b.wager_amount) || 0) * mult : 0)),
    timestamp: parseTimestamp(b.created_at || b.createdAt),
    fairSeeds: round.server_seed_hash
      ? {
        clientSeed: round.client_seed || '',
        serverSeedHash: round.server_seed_hash,
        serverSeed: round.server_seed ?? null,
        nonce: Math.round(toNumber(round.nonce)),
      }
      : undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapHistory(rows: any[]): DoubleRound[] {
  return rows
    .map(mapHistoryRound)
    .filter((row): row is DoubleRound => row !== null)
    .slice(0, HISTORY_SIZE);
}

export interface DoubleState {
  betInput: number;
  pickColor: DoubleColor;

  status: DoubleStatus;
  bet: number;
  lockedColor: DoubleColor | null;
  rolledNumber: number | null;
  rollKey: number;

  timeLeft: number;
  totalDuration: number;
  currentRoundId: string | null;
  serverSeedHash: string | null;

  lastResult: DoubleResult | null;
  history: DoubleRound[];
  recentGlobalSpins: DoubleRecentSpin[];
  liveBets: DoubleLiveBet[];
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  initMultiplayer: () => () => void;
  setBetInput: (v: number) => void;
  setPickColor: (c: DoubleColor) => void;
  placeBet: (color?: DoubleColor, amount?: number) => Promise<boolean>;
  spin: () => Promise<void>;
  clearBets: () => void;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<HistoryPage<DoubleRound> | null>;
  clearError: () => void;
  reset: () => void;
  resetSession: () => void;
}

export const useServerDoubleStore = create<DoubleState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        return {
          betInput: 10,
          pickColor: 'red',

          status: 'betting',
          bet: 0,
          lockedColor: null,
          rolledNumber: null,
          rollKey: 0,

          timeLeft: 15,
          totalDuration: 15,
          currentRoundId: null,
          serverSeedHash: null,

          lastResult: null,
          history: [],
          recentGlobalSpins: [],
          liveBets: [],
          isHydrating: false,
          isSubmitting: false,
          error: null,

          /**
           * Connects to the real-time multiplayer socket and subscribes to server game events.
           * Returns a cleanup function to unsubscribe on unmount.
           */
          initMultiplayer: () => {
            doubleSocket.connect();

            // When user signs in or profile updates, re-authenticate the active socket
            const unsubAuth = useAuthStore.subscribe((authState) => {
              if (authState.user) {
                doubleSocket.updateAuth();
              }
            });

            const unsubs = [
              doubleSocket.on('double:init_state', (data: DoubleInitStatePayload) => {
                const currentUserId = useAuthStore.getState().user?.id;
                const statusMap: Record<string, DoubleStatus> = {
                  BETTING: 'betting',
                  ROLLING: 'rolling',
                  SETTLED: 'resolved',
                };

                const mappedBets: DoubleLiveBet[] = (data.bets || []).map((b: any) => ({
                  ...b,
                  isUser: Boolean(currentUserId && String(b.userId) === String(currentUserId)),
                }));

                const mappedRecentSpins: DoubleRecentSpin[] = (data.history || []).map((h: any) => ({
                  id: String(h.id),
                  winningNumber: Number(h.winningNumber ?? 0),
                  winningColor: h.winningColor,
                  serverSeedHash: h.serverSeedHash,
                  clientSeed: h.clientSeed,
                  timestamp: h.timestamp ?? Date.now(),
                }));

                set({
                  status: statusMap[data.status] || 'betting',
                  timeLeft: data.timeLeft ?? 15,
                  totalDuration: data.totalDuration ?? 15,
                  currentRoundId: data.roundId,
                  serverSeedHash: data.serverSeedHash,
                  liveBets: mappedBets,
                  rolledNumber: data.winningNumber ?? null,
                  ...(mappedRecentSpins.length > 0 ? { recentGlobalSpins: mappedRecentSpins } : {}),
                });
              }),

              doubleSocket.on('double:round_start', (data: any) => {
                set({
                  status: 'betting',
                  timeLeft: data.timeLeft ?? 15,
                  totalDuration: 15,
                  currentRoundId: data.roundId,
                  serverSeedHash: data.serverSeedHash,
                  liveBets: [],
                  lastResult: null,
                  rolledNumber: null,
                  lockedColor: null,
                  error: null,
                });
              }),

              doubleSocket.on('double:timer', (data: any) => {
                const statusMap: Record<string, DoubleStatus> = {
                  BETTING: 'betting',
                  ROLLING: 'rolling',
                  SETTLED: 'resolved',
                };
                set((state) => ({
                  timeLeft: data.timeLeft,
                  status: statusMap[data.status] || state.status,
                }));
              }),

              doubleSocket.on('double:bet_placed', (data: any) => {
                const currentUserId = useAuthStore.getState().user?.id;
                const rawBet = data.bet;
                if (!rawBet) return;

                const liveBet: DoubleLiveBet = {
                  ...rawBet,
                  isUser: Boolean(currentUserId && String(rawBet.userId) === String(currentUserId)),
                };

                set((state) => ({
                  liveBets: [liveBet, ...state.liveBets.filter((b) => b.id !== liveBet.id)],
                }));
              }),

              doubleSocket.on('double:spin', (data: any) => {
                set((state) => ({
                  status: 'rolling',
                  rolledNumber: data.winningNumber,
                  lockedColor: state.pickColor,
                  rollKey: state.rollKey + 1,
                  error: null,
                }));
              }),

              doubleSocket.on('double:settled', (data: any) => {
                const currentUserId = useAuthStore.getState().user?.id;
                const winningColor = (data.winningColor as DoubleColor) || 'red';
                const winningNumber = Number(data.winningNumber ?? 0);

                const settledBets: DoubleLiveBet[] = (data.bets || []).map((b: any) => {
                  const won = b.color === winningColor;
                  return {
                    ...b,
                    isUser: Boolean(currentUserId && String(b.userId) === String(currentUserId)),
                    status: won ? ('won' as const) : ('lost' as const),
                    payout: won ? round2(b.amount * b.multiplier) : 0,
                  };
                });

                const fairSeeds = {
                  clientSeed: data.clientSeed || data.historyItem?.clientSeed || '',
                  serverSeedHash: data.serverSeedHash || data.historyItem?.serverSeedHash || '',
                  serverSeed: null, // Concealed while active, revealed ONLY upon seed pair rotation!
                  nonce: Number(data.nonce ?? data.historyItem?.nonce ?? 0),
                };

                const newGlobalSpin: DoubleRecentSpin = {
                  id: data.roundId || uid(),
                  winningNumber,
                  winningColor,
                  serverSeed: undefined,
                  serverSeedHash: fairSeeds.serverSeedHash,
                  clientSeed: fairSeeds.clientSeed,
                  nonce: fairSeeds.nonce,
                  timestamp: data.historyItem?.timestamp ?? Date.now(),
                };

                const userBets = settledBets.filter((b) => b.isUser);
                let lastResult: DoubleResult | null = null;
                const personalRoundsToAdd: DoubleRound[] = [];

                if (userBets.length > 0) {
                  const totalWager = round2(userBets.reduce((sum, b) => sum + b.amount, 0));
                  const totalPayout = round2(userBets.reduce((sum, b) => sum + b.payout, 0));
                  const winningUserBet = userBets.find((b) => b.color === winningColor);
                  const isWon = totalPayout > 0;

                  lastResult = {
                    kind: isWon ? 'win' : 'loss',
                    amount: isWon ? totalPayout : totalWager,
                    multiplier: winningUserBet ? winningUserBet.multiplier : 0,
                    rolledNumber: winningNumber,
                    rolledColor: winningColor,
                    pickColor: winningUserBet ? winningUserBet.color : userBets[0].color,
                  };

                  for (const ub of userBets) {
                    const roundItem: DoubleRound = {
                      id: ub.id,
                      bet: ub.amount,
                      pickColor: ub.color,
                      rolledNumber: winningNumber,
                      rolledColor: winningColor,
                      outcome: ub.status === 'won' ? 'win' : 'loss',
                      multiplier: ub.status === 'won' ? ub.multiplier : 0,
                      payout: ub.payout,
                      timestamp: Date.now(),
                      fairSeeds,
                    };
                    personalRoundsToAdd.push(roundItem);

                    // Record to provably fair verification storage
                    recordFairRound({
                      gameId: DOUBLE_GAME_ID,
                      gameName: DOUBLE_GAME_NAME,
                      id: roundItem.id,
                      bet: roundItem.bet,
                      multiplier: roundItem.multiplier,
                      payout: roundItem.payout,
                      outcome: roundItem.outcome,
                      timestamp: roundItem.timestamp,
                      result: doubleResultOf(roundItem),
                      seeds: {
                        source: 'server',
                        clientSeed: fairSeeds.clientSeed,
                        serverSeedHash: fairSeeds.serverSeedHash,
                        serverSeed: fairSeeds.serverSeed,
                        nonce: fairSeeds.nonce,
                      },
                    });
                  }
                }

                set((state) => ({
                  status: 'resolved',
                  liveBets: settledBets,
                  lastResult,
                  recentGlobalSpins: [
                    newGlobalSpin,
                    ...state.recentGlobalSpins.filter((s) => s.id !== newGlobalSpin.id),
                  ].slice(0, 100),
                  ...(personalRoundsToAdd.length > 0
                    ? {
                      history: [
                        ...personalRoundsToAdd,
                        ...state.history.filter((h) => !personalRoundsToAdd.some((p) => p.id === h.id)),
                      ].slice(0, HISTORY_SIZE),
                    }
                    : {}),
                }));

                // Refresh user wallet balance immediately from settlement data and backend
                if (currentUserId && typeof data.userBalances?.[currentUserId] === 'number') {
                  getPlatform().session.setUserBalance(data.userBalances[currentUserId]);
                }
                void getPlatform().session.refreshUser();
              }),
            ];

            return () => {
              unsubAuth();
              unsubs.forEach((unsub) => unsub());
            };
          },

          setBetInput: (v) => {
            const state = get();
            if (state.status === 'rolling' || state.isSubmitting) return;
            set({ betInput: Math.max(0, round2(v)), error: null });
          },

          setPickColor: (c) => {
            const state = get();
            if (state.status === 'rolling' || state.isSubmitting) return;
            set({ pickColor: c, error: null });
          },

          /**
           * Places a bet in the multiplayer round on the specified or selected color.
           */
          placeBet: async (targetColor?: DoubleColor, targetAmount?: number) => {
            const state = get();
            const color = targetColor ?? state.pickColor;
            const amount = targetAmount ?? state.betInput;

            if (state.status !== 'betting') {
              set({ error: 'Betting is closed for this round. Please wait for next round.' });
              return false;
            }

            if (amount <= 0 || !Number.isFinite(amount)) {
              set({ error: 'Please enter a valid bet amount.' });
              return false;
            }

            if (!getPlatform().session.hasUser()) {
              set({ error: 'Please log in to place bets.' });
              return false;
            }

            set({ isSubmitting: true, error: null });

            const result = await doubleSocket.placeBet(color, amount);
            set({ isSubmitting: false });

            if (!result.success) {
              set({ error: result.error || 'Failed to place bet.' });
              return false;
            }

            if (typeof result.balance === 'number') {
              getPlatform().session.setUserBalance(result.balance);
            } else {
              void getPlatform().session.refreshUser();
            }

            return true;
          },

          spin: async () => {
            const state = get();
            await state.placeBet(state.pickColor, state.betInput);
          },

          hydrate: async () => {
            // State initialization; round history is fetched on demand by RoundHistoryPanel
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await getPlatform().api.get(`/double/history?page=${pageIndex + 1}&limit=${HISTORY_SIZE}`);
                const resData = response.data;
                if (!resData || !resData.success) return null;
                const items = Array.isArray(resData.data) ? resData.data : [];
                const total = Number(resData.total_count) || items.length;
                const mapped = mapHistory(items);
                if (pageIndex === 0) {
                  set({ history: mapped });
                }
                return {
                  items: mapped,
                  totalPages: Math.max(1, Math.ceil(total / HISTORY_SIZE)),
                };
              } catch (err) {
                console.error('Failed to fetch double history page:', err);
                return null;
              } finally {
                if (pageIndex === 0) {
                  activePage0Promise = null;
                }
              }
            })();

            if (pageIndex === 0) {
              activePage0Promise = promise;
            }

            return promise;
          },

          clearError: () => set({ error: null }),
          clearBets: () => set({ liveBets: [] }),

          reset: () =>
            set({
              status: 'betting',
              bet: 0,
              lockedColor: null,
              rolledNumber: null,
              lastResult: null,
              liveBets: [],
              isHydrating: false,
              isSubmitting: false,
              error: null,
            }),

          resetSession: () =>
            set((state) => ({
              status: 'betting',
              bet: 0,
              lockedColor: null,
              rolledNumber: null,
              lastResult: null,
              history: [],
              recentGlobalSpins: state.recentGlobalSpins,
              liveBets: [],
              isHydrating: false,
              isSubmitting: false,
              error: null,
            })),
        };
      },
      {
        name: 'winpeer-double-ui',
        version: 4,
        partialize: (state) => ({
          betInput: state.betInput,
          rollKey: state.rollKey,
          pickColor: state.pickColor,
          recentGlobalSpins: state.recentGlobalSpins.slice(0, 50),
        }),
      },
    ),
  ),
);

import { useIsDemoSession } from '../../core/platform';

/**
 * Universal useDoubleStore hook that automatically routes to useDemoDoubleStore in demo mode
 * and useServerDoubleStore when in real authenticated user mode.
 * Uses useIsDemoSession() hook to trigger a reactive re-render in components when demo mode toggles.
 */
export function useDoubleStore(): DoubleState;
export function useDoubleStore<T>(selector: (state: DoubleState) => T): T;
export function useDoubleStore<T>(selector?: (state: DoubleState) => T): T | DoubleState {
  const isDemo = useIsDemoSession();
  const targetStore = isDemo ? useDemoDoubleStore : useServerDoubleStore;
  return selector ? targetStore(selector) : targetStore();
}

// Attach Zustand store methods (.getState, .subscribe, .setState) for direct access
useDoubleStore.getState = () => (isDemoSession() ? useDemoDoubleStore.getState() : useServerDoubleStore.getState());
useDoubleStore.setState = (nextState: any) =>
  isDemoSession() ? useDemoDoubleStore.setState(nextState) : useServerDoubleStore.setState(nextState);
useDoubleStore.subscribe = (listener: any) =>
  isDemoSession() ? useDemoDoubleStore.subscribe(listener) : useServerDoubleStore.subscribe(listener);

onDemoModeChange((enabled) => {
  if (enabled) {
    const demoStore = useDemoDoubleStore.getState();
    demoStore.resetSession();
    demoStore.initMultiplayer();
  } else {
    const serverStore = useServerDoubleStore.getState();
    serverStore.resetSession();
    if (getPlatform().session.isAuthed()) {
      void serverStore.hydrate();
    }
  }
}, DOUBLE_GAME_ID);

export const DOUBLE_ROLL_DURATION_MS = ROLL_DURATION_MS;
