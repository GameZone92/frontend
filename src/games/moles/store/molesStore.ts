import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { getPlatform, isDemoSession, onDemoModeChange, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { MOLES_GAME_ID, MOLES_GAME_NAME } from '../fair';
import type { MolesLastResult, MolesRound, MolesStatus, MolesStep } from '../types';
import {
  HOLE_COUNT,
  MAX_HITS,
  MAX_MOLES,
  MIN_MOLES,
  multiplierForStep,
  pickMoleHoles,
  previewMoleHoles,
} from '../utils/moles';
import {
  playHitSound,
  playMissedSound,
  playMoveSound,
  playShowHamsterSound,
  playStartSound,
  playWinSound,
} from '../utils/sound';
import {
  createMolesBet,
  pickMolesHole,
  cashOutMolesBet,
  fetchActiveMolesGame,
  fetchMolesHistory,
} from '../api';
import {
  buildMolesRound,
  calculateMolesStatsUpdate,
  extractErrorMessage,
  round2,
  toNumber,
} from './molesMappers';

const HISTORY_SIZE = 50;
const STORAGE_KEY = 'winpeer-moles-ui';
const MAX_HITS_CASHOUT_DELAY_MS = 700;

export interface MolesState {
  mode: 'manual' | 'auto';
  betInput: number;
  moleCount: number;

  status: MolesStatus;
  activeGameId: string | null;
  bet: number;
  moleHoles: number[];
  pickedHole: number | null;
  isWhacking: boolean;
  streak: number;
  currentMultiplier: number;
  steps: MolesStep[];
  autoTargetHits: number;

  serverSeedHash: string | null;
  clientSeed: string | null;
  nonce: number | null;

  history: MolesRound[];
  demoHistory: MolesRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;

  lastResult: MolesLastResult | null;
  isHydrating: boolean;
  isSubmitting: boolean;
  error: string | null;

  setMode: (mode: 'manual' | 'auto') => void;
  setBetInput: (amount: number) => void;
  setMoleCount: (count: number) => void;
  setAutoTargetHits: (target: number) => void;
  placeBet: () => Promise<boolean>;
  pickHole: (hole: number) => Promise<void>;
  cashOut: () => Promise<void>;
  randomPick: () => void;
  clearError: () => void;
  fetchHistoryPage: (pageIndex: number, force?: boolean) => Promise<{ items: MolesRound[]; totalPages: number } | null>;
  clearDemoSession: () => void;
  resetSession: () => void;
  hydrate: (force?: boolean) => Promise<void>;
}

export const useMolesStore = create<MolesState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        let molesFairSeeds: FairSeedInfo | null = null;
        let activePage0Promise: Promise<{ items: MolesRound[]; totalPages: number } | null> | null = null;



        const recordLocalRound = (round: MolesRound) => {
          recordFairRound({
            id: round.id,
            gameId: MOLES_GAME_ID,
            gameName: MOLES_GAME_NAME,
            placedAt: round.timestamp,
            bet: round.bet,
            multiplier: round.multiplier,
            payout: round.payout,
            outcome: round.outcome,
            result: {
              moleCount: round.moleCount,
              streak: round.streak,
              pickedHole: round.pickedHole,
              moleHoles: round.moleHoles,
              steps: round.steps,
            },
            seeds: molesFairSeeds
              ? {
                serverSeedHash: molesFairSeeds.serverSeedHash,
                serverSeed: molesFairSeeds.serverSeed ?? null,
                clientSeed: molesFairSeeds.clientSeed,
                nonce: molesFairSeeds.nonce,
                source: 'server',
              }
              : null,
            complete: true,
          } as any);

          molesFairSeeds = null;
          clearFairRoundsFor(MOLES_GAME_ID);

          if (isDemoSession()) {
            set((cur) => ({
              demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
            }));
          } else {
            set((cur) => ({
              ...calculateMolesStatsUpdate(cur, round, HISTORY_SIZE),
            }));
          }
        };

        const recordServerRound = (round: MolesRound) => {
          recordFairRound({
            id: round.id,
            gameId: MOLES_GAME_ID,
            gameName: MOLES_GAME_NAME,
            placedAt: round.timestamp,
            bet: round.bet,
            multiplier: round.multiplier,
            payout: round.payout,
            outcome: round.outcome,
            result: {
              moleCount: round.moleCount,
              streak: round.streak,
              pickedHole: round.pickedHole,
              moleHoles: round.moleHoles,
              steps: round.steps,
            },
            seeds: round.serverSeedHash && round.clientSeed
              ? {
                serverSeedHash: round.serverSeedHash,
                serverSeed: round.serverSeed ?? null,
                clientSeed: round.clientSeed,
                nonce: round.nonce ?? 0,
                source: 'server',
              }
              : null,
            complete: true,
          } as any);

          clearFairRoundsFor(MOLES_GAME_ID);

          set((cur) => calculateMolesStatsUpdate(cur, round, HISTORY_SIZE));
        };

        return {
          mode: 'manual',
          betInput: 10,
          moleCount: 4,

          status: 'ready',
          activeGameId: null,
          bet: 0,
          moleHoles: previewMoleHoles(4),
          pickedHole: null,
          isWhacking: false,
          streak: 0,
          currentMultiplier: 1.0,
          steps: [],
          autoTargetHits: 3,

          serverSeedHash: null,
          clientSeed: null,
          nonce: null,

          history: [],
          demoHistory: [],
          historyCount: 0,
          historyWinCount: 0,
          historyWinsPercentage: 0,
          historyBestScore: '0.00',

          lastResult: null,
          isHydrating: false,
          isSubmitting: false,
          error: null,

          clearError: () => set({ error: null }),
          setMode: (mode) => set({ mode }),
          setBetInput: (amount) => set({ betInput: Number.isFinite(amount) ? Math.max(0, round2(amount)) : 0 }),
          setMoleCount: (count) => {
            const moleCount = Math.max(MIN_MOLES, Math.min(MAX_MOLES, Math.round(count)));
            const state = get();
            if (state.status === 'playing') return;
            if (moleCount !== state.moleCount) playShowHamsterSound();

            set({
              moleCount,
              status: 'ready',
              pickedHole: null,
              moleHoles: previewMoleHoles(moleCount),
            });
          },
          setAutoTargetHits: (target) =>
            set({ autoTargetHits: Math.max(1, Math.min(MAX_HITS, Math.round(target))) }),

          fetchHistoryPage: async (pageIndex: number, force = false) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise && !force) return activePage0Promise;

            const promise = (async () => {
              try {
                const response = await fetchMolesHistory({ page: pageIndex + 1, limit: 10 });
                const envelope = response.data;
                const items = envelope?.items ?? [];
                const totalPages = envelope?.pagination?.totalPages ?? 1;

                set({
                  historyCount: envelope?.pagination?.total ?? 0,
                  historyWinCount: envelope?.summary?.winsCount ?? 0,
                  historyWinsPercentage: envelope?.summary?.winPercentage ?? 0,
                  historyBestScore: envelope?.summary?.bestScore ?? '0.00',
                  ...(pageIndex === 0 ? { history: items } : {}),
                });

                return { items, totalPages };
              } catch (error) {
                console.error('Failed to fetch Moles history:', error);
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

          placeBet: async () => {
            const s = get();
            if (s.status === 'playing' || s.isSubmitting) return false;
            if (s.betInput <= 0) {
              set({ error: 'Enter a bet amount greater than zero.' });
              return false;
            }

            const isDemo = isDemoSession();
            const platform = getPlatform();

            // Demo Mode
            if (isDemo) {
              const balance = platform.wallet.getBalance();
              if (s.betInput > balance) {
                set({ error: 'Enter a stake within your available balance.' });
                return false;
              }

              if (!platform.wallet.deduct(s.betInput)) {
                set({ error: 'Your balance is too low for this bet.' });
                return false;
              }

              try {
                const fairCtx = beginFairRound(MOLES_GAME_ID);
                molesFairSeeds = fairCtx.seeds;
              } catch {
                molesFairSeeds = null;
              }

              const moleHoles = pickMoleHoles(s.moleCount);
              playStartSound();

              set({
                status: 'playing',
                activeGameId: null,
                bet: s.betInput,
                moleHoles,
                pickedHole: null,
                isWhacking: false,
                streak: 0,
                currentMultiplier: 1.0,
                steps: [],
                error: null,
                lastResult: null,
              });

              if (s.mode === 'auto') {
                const autoPlayCycle = (stepNum: number) => {
                  const state = get();
                  if (state.status !== 'playing') return;
                  const randomHole = Math.floor(Math.random() * HOLE_COUNT);
                  state.pickHole(randomHole);

                  setTimeout(() => {
                    const updated = get();
                    if (updated.status === 'playing') {
                      if (updated.streak >= updated.autoTargetHits) {
                        void updated.cashOut();
                      } else {
                        autoPlayCycle(stepNum + 1);
                      }
                    }
                  }, 1250);
                };
                setTimeout(() => autoPlayCycle(1), 350);
              }

              return true;
            }

            // Real Server Bet
            set({ isSubmitting: true, error: null });

            try {
              const response = await createMolesBet({
                betAmount: s.betInput,
                moleCount: s.moleCount,
              });

              const data = response?.data;
              if (!data || !data.gameId) {
                throw new Error(response?.message || 'Unable to start Moles game.');
              }

              beginServerFairRound(MOLES_GAME_ID, data.gameId);
              playStartSound();

              set({
                status: 'playing',
                activeGameId: data.gameId,
                bet: s.betInput,
                moleCount: data.moleCount,
                moleHoles: data.moleHoles,
                pickedHole: null,
                isWhacking: false,
                streak: 0,
                currentMultiplier: 1.0,
                steps: [],
                serverSeedHash: data.serverSeedHash,
                clientSeed: data.clientSeed,
                nonce: data.nonce,
                lastResult: null,
                error: null,
              });

              if (!isDemoSession()) {
                getPlatform().wallet.deduct(s.betInput);
              }

              if (s.mode === 'auto') {
                const autoPlayCycle = (stepNum: number) => {
                  const state = get();
                  if (state.status !== 'playing') return;
                  const randomHole = Math.floor(Math.random() * HOLE_COUNT);
                  void state.pickHole(randomHole);

                  setTimeout(() => {
                    const updated = get();
                    if (updated.status === 'playing') {
                      if (updated.streak >= updated.autoTargetHits) {
                        void updated.cashOut();
                      } else {
                        autoPlayCycle(stepNum + 1);
                      }
                    }
                  }, 1250);
                };
                setTimeout(() => autoPlayCycle(1), 350);
              }

              return true;
            } catch (error: any) {
              clearFairRoundsFor(MOLES_GAME_ID);
              const message = extractErrorMessage(error, 'Unable to start Moles game.');
              set({ error: message, isSubmitting: false });
              return false;
            } finally {
              set({ isSubmitting: false });
            }
          },

          pickHole: async (hole: number) => {
            const state = get();
            if (state.status !== 'playing' || state.isWhacking || state.isSubmitting || hole < 0 || hole >= HOLE_COUNT) return;
            if (state.streak >= MAX_HITS) return;

            const isDemo = isDemoSession();

            // Demo Mode Whack
            if (isDemo) {
              const currentMoleHoles = state.moleHoles;
              const won = currentMoleHoles.includes(hole);

              if (won) playMoveSound();
              set({ isWhacking: true, pickedHole: hole });

              setTimeout(() => {
                const cur = get();
                if (cur.status !== 'playing') return;

                const stepNumber = cur.streak + 1;
                const nextMultiplier = multiplierForStep(cur.moleCount, stepNumber);

                const stepRecord: MolesStep = {
                  step: stepNumber,
                  pickedHole: hole,
                  outcome: won ? 'win' : 'loss',
                  moleHoles: [...currentMoleHoles],
                  multiplier: won ? nextMultiplier : 0,
                };

                const newSteps = [...cur.steps, stepRecord];

                if (won) {
                  playHitSound();
                  const nextWave = pickMoleHoles(cur.moleCount);
                  set({
                    isWhacking: false,
                    streak: stepNumber,
                    currentMultiplier: nextMultiplier,
                    steps: newSteps,
                    pickedHole: hole,
                    error: null,
                  });

                  // Transition to next wave AFTER current wave ducks underground (~900ms)
                  setTimeout(() => {
                    const latest = get();
                    if (latest.status === 'playing') {
                      set({ moleHoles: nextWave, pickedHole: null });
                    }
                  }, 900);

                  if (stepNumber >= MAX_HITS) {
                    setTimeout(() => void get().cashOut(), MAX_HITS_CASHOUT_DELAY_MS);
                  }
                } else {
                  playMissedSound();
                  playShowHamsterSound();

                  const round = buildMolesRound({
                    id: uid(),
                    bet: cur.bet,
                    multiplier: 0,
                    outcome: 'loss',
                    payout: 0,
                    moleCount: cur.moleCount,
                    pickedHole: hole,
                    moleHoles: [...currentMoleHoles],
                    streak: cur.streak,
                    steps: newSteps,
                  });

                  const lastResult: MolesLastResult = {
                    outcome: 'loss',
                    amount: 0,
                    multiplier: 0,
                    streak: cur.streak,
                    bet: cur.bet,
                    moleCount: cur.moleCount,
                    pickedHole: hole,
                    roundId: round.id,
                  };

                  recordLocalRound(round);

                  set({
                    status: 'lost',
                    isWhacking: false,
                    steps: newSteps,
                    moleHoles: currentMoleHoles,
                    lastResult,
                    error: null,
                  });
                }
              }, 280);
              return;
            }

            // Real Server Whack
            if (!state.activeGameId) {
              set({ error: 'No active Moles game.' });
              return;
            }

            playMoveSound();
            set({ isWhacking: true, isSubmitting: true, pickedHole: hole });

            try {
              const response = await pickMolesHole({
                gameId: state.activeGameId,
                hole,
              });

              const data = response?.data;
              if (!data) {
                throw new Error(response?.message || 'Pick failed.');
              }

              setTimeout(async () => {
                const cur = get();
                if (cur.status !== 'playing') {
                  set({ isWhacking: false, isSubmitting: false });
                  return;
                }

                // Server reported LOSS (missed)
                if (data.status === 'lost') {
                  playMissedSound();
                  playShowHamsterSound();

                  const round = buildMolesRound({
                    id: data.gameId,
                    bet: cur.bet,
                    multiplier: 0,
                    outcome: 'loss',
                    payout: 0,
                    moleCount: data.moleCount,
                    pickedHole: hole,
                    moleHoles: data.moleHoles,
                    streak: data.streak,
                    steps: data.steps,
                    serverSeed: data.serverSeed ?? null,
                    serverSeedHash: data.serverSeedHash,
                    clientSeed: data.clientSeed,
                    nonce: data.nonce,
                  });

                  const lastResult: MolesLastResult = {
                    outcome: 'loss',
                    amount: 0,
                    multiplier: 0,
                    streak: data.streak,
                    bet: cur.bet,
                    moleCount: data.moleCount,
                    pickedHole: hole,
                    roundId: data.gameId,
                  };

                  set({
                    status: 'lost',
                    activeGameId: null,
                    isWhacking: false,
                    isSubmitting: false,
                    steps: data.steps,
                    moleHoles: data.moleHoles,
                    lastResult,
                    error: null,
                  });

                  recordServerRound(round);
                  return;
                }

                // Server reported WON (max hits cleared jackpot)
                if (data.status === 'won') {
                  playHitSound();
                  playWinSound();

                  const round = buildMolesRound({
                    id: data.gameId,
                    bet: cur.bet,
                    multiplier: data.currentMultiplier,
                    outcome: 'win',
                    payout: data.payoutAmount,
                    moleCount: data.moleCount,
                    pickedHole: hole,
                    moleHoles: data.moleHoles,
                    streak: data.streak,
                    steps: data.steps,
                    serverSeed: data.serverSeed ?? null,
                    serverSeedHash: data.serverSeedHash,
                    clientSeed: data.clientSeed,
                    nonce: data.nonce,
                  });

                  const lastResult: MolesLastResult = {
                    outcome: 'win',
                    amount: data.payoutAmount,
                    multiplier: data.currentMultiplier,
                    streak: data.streak,
                    bet: cur.bet,
                    moleCount: data.moleCount,
                    pickedHole: hole,
                    roundId: data.gameId,
                  };

                  set({
                    status: 'won',
                    activeGameId: null,
                    isWhacking: false,
                    isSubmitting: false,
                    streak: data.streak,
                    currentMultiplier: data.currentMultiplier,
                    steps: data.steps,
                    lastResult,
                    error: null,
                  });

                  recordServerRound(round);
                  if (!isDemoSession() && data.payoutAmount > 0) {
                    adjustUserBalance(data.payoutAmount);
                  }
                  return;
                }

                // Safe hit - continue playing next wave
                playHitSound();
                set({
                  isWhacking: false,
                  isSubmitting: false,
                  streak: data.streak,
                  currentMultiplier: data.currentMultiplier,
                  steps: data.steps,
                  moleHoles: data.moleHoles,
                  pickedHole: hole,
                  error: null,
                });

                // Transition to next wave AFTER current wave ducks underground (~900ms)
                setTimeout(() => {
                  const latest = get();
                  if (latest.status === 'playing') {
                    set({
                      moleHoles: [],
                      pickedHole: null,
                    });
                  }
                }, 900);

                // Auto cash out via proper cashout API if cleared all 9 hits!
                if (data.streak >= MAX_HITS) {
                  setTimeout(() => void get().cashOut(), MAX_HITS_CASHOUT_DELAY_MS);
                }
              }, 280);
            } catch (error: any) {
              set({
                isWhacking: false,
                isSubmitting: false,
                error: extractErrorMessage(error, 'Pick failed.'),
              });
            }
          },

          cashOut: async () => {
            const state = get();
            if (state.status !== 'playing' || state.streak <= 0 || state.isWhacking || state.isSubmitting) return;

            const isDemo = isDemoSession();

            // Demo Cashout
            if (isDemo) {
              const payout = round2(state.bet * state.currentMultiplier);
              if (payout > 0) {
                getPlatform().wallet.credit(payout);
              }
              playWinSound();

              const round = buildMolesRound({
                id: uid(),
                bet: state.bet,
                multiplier: state.currentMultiplier,
                outcome: 'win',
                payout,
                moleCount: state.moleCount,
                pickedHole: state.pickedHole ?? 0,
                moleHoles: [...state.moleHoles],
                streak: state.streak,
                steps: state.steps,
              });

              const lastResult: MolesLastResult = {
                outcome: 'win',
                amount: payout,
                multiplier: state.currentMultiplier,
                streak: state.streak,
                bet: state.bet,
                moleCount: state.moleCount,
                pickedHole: state.pickedHole ?? 0,
                roundId: round.id,
              };

              recordLocalRound(round);

              set({
                status: 'won',
                lastResult,
                error: null,
              });
              return;
            }

            // Real Server Cashout
            if (!state.activeGameId) {
              set({ error: 'No active Moles game.' });
              return;
            }

            set({ isSubmitting: true, error: null });

            try {
              const response = await cashOutMolesBet({ gameId: state.activeGameId });
              const data = response?.data;
              if (!data) {
                throw new Error(response?.message || 'Cash out failed.');
              }

              playWinSound();

              const round = buildMolesRound({
                id: data.gameId,
                bet: state.bet,
                multiplier: data.currentMultiplier,
                outcome: 'win',
                payout: data.payoutAmount,
                moleCount: data.moleCount,
                pickedHole: state.pickedHole ?? 0,
                moleHoles: data.moleHoles,
                streak: data.streak,
                steps: data.steps,
                serverSeed: data.serverSeed ?? null,
                serverSeedHash: data.serverSeedHash,
                clientSeed: data.clientSeed,
                nonce: data.nonce,
              });

              const lastResult: MolesLastResult = {
                outcome: 'win',
                amount: data.payoutAmount,
                multiplier: data.currentMultiplier,
                streak: data.streak,
                bet: state.bet,
                moleCount: data.moleCount,
                pickedHole: state.pickedHole ?? 0,
                roundId: data.gameId,
              };

              set({
                status: 'won',
                activeGameId: null,
                lastResult,
                isSubmitting: false,
                error: null,
              });

              recordServerRound(round);
              if (!isDemo && data.payoutAmount > 0) {
                adjustUserBalance(data.payoutAmount);
              }
            } catch (error: any) {
              set({
                isSubmitting: false,
                error: extractErrorMessage(error, 'Cash out failed.'),
              });
            }
          },

          randomPick: () => {
            const state = get();
            if (state.status === 'playing' && !state.isWhacking) {
              const hole = Math.floor(Math.random() * HOLE_COUNT);
              void state.pickHole(hole);
            }
          },

          clearDemoSession: () => set({ demoHistory: [] }),

          resetSession: () => {
            const s = get();
            if (s.status !== 'playing') {
              clearFairRoundsFor(MOLES_GAME_ID);
            }
            set({
              status: 'ready',
              activeGameId: null,
              bet: 0,
              moleHoles: previewMoleHoles(s.moleCount),
              pickedHole: null,
              isWhacking: false,
              streak: 0,
              currentMultiplier: 1.0,
              steps: [],
              lastResult: null,
              error: null,
            });
          },

          hydrate: async (force = false) => {
            const s = get();
            if (isDemoSession()) return;
            if (s.status === 'playing' && s.activeGameId && !force) return;

            set({ isHydrating: true });
            try {
              clearFairRoundsFor(MOLES_GAME_ID);

              const response = await fetchActiveMolesGame();
              const active = response?.data;

              if (active && (active.status === 'active' || (active as any).status === 'playing')) {
                beginServerFairRound(MOLES_GAME_ID, active.gameId);

                set({
                  status: 'playing',
                  activeGameId: active.gameId,
                  bet: round2(toNumber(active.betAmount)),
                  moleCount: active.moleCount,
                  streak: active.streak,
                  currentMultiplier: round2(toNumber(active.currentMultiplier, 1.0)),
                  moleHoles: active.moleHoles,
                  pickedHole: active.pickedHole,
                  steps: active.steps || [],
                  serverSeedHash: active.serverSeedHash,
                  clientSeed: active.clientSeed,
                  nonce: active.nonce,
                  lastResult: null,
                  error: null,
                });


              } else {
                set({
                  status: 'ready',
                  activeGameId: null,
                  bet: 0,
                  moleHoles: previewMoleHoles(get().moleCount),
                  pickedHole: null,
                  isWhacking: false,
                  streak: 0,
                  currentMultiplier: 1.0,
                  steps: [],
                  lastResult: null,
                  error: null,
                });
              }
            } catch (err) {
              console.error('Failed to hydrate active Moles game:', err);
            } finally {
              set({ isHydrating: false });
            }
          },
        };
      },
      {
        name: STORAGE_KEY,
        partialize: (state) => ({
          betInput: state.betInput,
          moleCount: state.moleCount,
          mode: state.mode,
          autoTargetHits: state.autoTargetHits,
          demoHistory: state.demoHistory.slice(0, HISTORY_SIZE),
        }),
        onRehydrateStorage: () => (state) => {
          if (state && (state.status === 'ready' || !state.status)) {
            useMolesStore.setState({
              moleHoles: previewMoleHoles(state.moleCount || 4),
            });
          }
        },
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useMolesStore.getState();
  store.resetSession();
  if (enabled) {
    store.clearDemoSession();
  } else {
    useMolesStore.setState({ history: [] });
    if (getPlatform().session.isAuthed?.() || getPlatform().session.hasUser?.()) {
      void store.hydrate();
    }
  }
});
