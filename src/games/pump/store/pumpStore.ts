import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  PumpDifficulty,
  PumpResult,
  PumpRound,
  PumpStatus,
} from '../types';
import {
  calculateBalloonScale,
  calculateBalloonTension,
  getMaxPumps,
  getMultiplierAt,
  getNextMultiplier,
  getStepSurvivalChance,
  round2,
} from '../utils/pump';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { PUMP_GAME_ID, PUMP_GAME_NAME } from '../fair';
import {
  cashOutPumpApi,
  fetchActivePumpGameApi,
  fetchPumpHistoryApi,
  placePumpBetApi,
  pumpActionApi,
  type BackendPumpGameData,
} from '../api';

const HISTORY_SIZE = 50;
let currentFairSeeds: FairSeedInfo | null = null;
let activeHistoryPagePromise: Promise<{ items: PumpRound[]; totalPages: number } | null> | null = null;
let isHydratingActive = false;
let settlementTimeout: ReturnType<typeof setTimeout> | null = null;

const clearSettlementTimeout = () => {
  if (settlementTimeout) {
    clearTimeout(settlementTimeout);
    settlementTimeout = null;
  }
};

export interface PumpState {
  bet: number;
  difficulty: PumpDifficulty;
  status: PumpStatus;
  currentStep: number;
  currentMultiplier: number;
  nextMultiplier: number;
  burstStep: number | null;
  balloonScale: number;
  balloonTension: number;
  isPumpAnimating: boolean;
  roundResetKey: number;

  activeGameId: string | null;
  lastResult: PumpResult | null;
  history: PumpRound[];
  demoHistory: PumpRound[];
  error: string | null;
  turbo: boolean;

  setBet: (b: number) => void;
  setDifficulty: (d: PumpDifficulty) => void;
  startRound: () => Promise<void>;
  pump: () => Promise<void>;
  cashOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (page: number) => Promise<{ items: PumpRound[]; totalPages: number } | null>;
  reset: () => void;
  resetSession: () => void;
  clearDemoSession: () => void;
  clearError: () => void;
  toggleTurbo: () => void;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const usePumpStore = create<PumpState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        /**
         * Demo mode helper: Determine burst step deterministically
         */
        const determineBurstStep = (random: () => number, difficulty: PumpDifficulty): number | null => {
          const maxSteps = getMaxPumps(difficulty);
          for (let step = 1; step <= maxSteps; step++) {
            const survivalChance = getStepSurvivalChance(difficulty, step);
            const roll = random();
            if (roll >= survivalChance) {
              return step;
            }
          }
          return null;
        };

        const handleRoundLoss = (roundId: string, betAmount: number, burstStep: number) => {
          const current = get();
          const timestamp = Date.now();

          const round: PumpRound = {
            id: roundId,
            gameId: PUMP_GAME_ID,
            gameName: PUMP_GAME_NAME,
            bet: betAmount,
            difficulty: current.difficulty,
            pumpsCompleted: Math.max(0, burstStep - 1),
            maxSteps: getMaxPumps(current.difficulty),
            multiplier: 0,
            outcome: 'loss',
            payout: 0,
            timestamp,
            burstStep,
            serverSeed: currentFairSeeds?.serverSeed ?? undefined,
            serverSeedHash: currentFairSeeds?.serverSeedHash ?? undefined,
            clientSeed: currentFairSeeds?.clientSeed ?? undefined,
            nonce: currentFairSeeds?.nonce ?? undefined,
          };

          recordFairRound({
            gameId: PUMP_GAME_ID,
            gameName: PUMP_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: 0,
            payout: 0,
            outcome: 'loss',
            timestamp: round.timestamp,
            result: {
              difficulty: current.difficulty,
              pumpsCompleted: Math.max(0, burstStep - 1),
              burstStep,
              finalMultiplier: 0,
              cashedOut: false,
              stepFloats: [],
            },
            seeds: currentFairSeeds ?? null,
          });

          set((s) => ({
            status: 'burst',
            burstStep,
            currentMultiplier: 0,
            isPumpAnimating: false,
            activeGameId: null,
            lastResult: {
              outcome: 'loss',
              multiplier: 0,
              payout: 0,
              pumps: Math.max(0, burstStep - 1),
              roundId,
            },
            ...(isDemoSession()
              ? { demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [round, ...s.history].slice(0, HISTORY_SIZE) }),
          }));

          clearSettlementTimeout();
          settlementTimeout = setTimeout(() => {
            const s = get();
            if (s.status === 'burst') {
              set((prev) => ({
                status: 'idle',
                currentStep: 0,
                currentMultiplier: 1.0,
                nextMultiplier: getNextMultiplier(s.difficulty, 0),
                burstStep: null,
                balloonScale: 0.78,
                balloonTension: 0,
                isPumpAnimating: false,
                roundResetKey: prev.roundResetKey + 1,
              }));
            }
          }, 2400);
        };

        const handleRoundWin = (
          roundId: string,
          betAmount: number,
          pumpsCompleted: number,
          mult: number,
          seedsInfo?: { serverSeed?: string | null; serverSeedHash?: string; clientSeed?: string; nonce?: number }
        ) => {
          const current = get();
          const payout = round2(betAmount * mult);
          const timestamp = Date.now();

          const platform = getPlatform();
          if (isDemoSession()) {
            platform.wallet.credit(payout);
          }

          const effectiveSeeds = seedsInfo || currentFairSeeds;

          const round: PumpRound = {
            id: roundId,
            gameId: PUMP_GAME_ID,
            gameName: PUMP_GAME_NAME,
            bet: betAmount,
            difficulty: current.difficulty,
            pumpsCompleted,
            maxSteps: getMaxPumps(current.difficulty),
            multiplier: mult,
            outcome: 'win',
            payout,
            timestamp,
            serverSeed: effectiveSeeds?.serverSeed ?? undefined,
            serverSeedHash: effectiveSeeds?.serverSeedHash ?? undefined,
            clientSeed: effectiveSeeds?.clientSeed ?? undefined,
            nonce: effectiveSeeds?.nonce ?? undefined,
          };

          recordFairRound({
            gameId: PUMP_GAME_ID,
            gameName: PUMP_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: mult,
            payout,
            outcome: 'win',
            timestamp: round.timestamp,
            result: {
              difficulty: current.difficulty,
              pumpsCompleted,
              burstStep: null,
              finalMultiplier: mult,
              cashedOut: true,
              stepFloats: [],
            },
            seeds: (effectiveSeeds as any) ?? null,
          });

          set((s) => ({
            status: 'cashed_out',
            currentMultiplier: mult,
            isPumpAnimating: false,
            activeGameId: null,
            lastResult: {
              outcome: 'win',
              multiplier: mult,
              payout,
              pumps: pumpsCompleted,
              roundId,
            },
            ...(isDemoSession()
              ? { demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE) }
              : { history: [round, ...s.history].slice(0, HISTORY_SIZE) }),
          }));

          clearSettlementTimeout();
          settlementTimeout = setTimeout(() => {
            const s = get();
            if (s.status === 'cashed_out') {
              set((prev) => ({
                status: 'idle',
                currentStep: 0,
                currentMultiplier: 1.0,
                nextMultiplier: getNextMultiplier(s.difficulty, 0),
                balloonScale: 0.78,
                balloonTension: 0,
                isPumpAnimating: false,
                roundResetKey: prev.roundResetKey + 1,
              }));
            }
          }, 2400);
        };

        return {
          bet: 10,
          difficulty: 'hard',
          status: 'idle',
          currentStep: 0,
          currentMultiplier: 1.0,
          nextMultiplier: getNextMultiplier('hard', 0),
          burstStep: null,
          balloonScale: 0.78,
          balloonTension: 0,
          isPumpAnimating: false,
          roundResetKey: 0,
          activeGameId: null,

          lastResult: null,
          history: [],
          demoHistory: [],
          error: null,
          turbo: false,
          toggleTurbo: () => set((s) => ({ turbo: !s.turbo })),

          setBet: (b: number) => {
            const s = get();
            if (s.status === 'active' || s.status === 'pumping') return;
            set({ bet: Math.max(0.1, round2(b)) });
          },

          setDifficulty: (d: PumpDifficulty) => {
            const s = get();
            if (s.status === 'active' || s.status === 'pumping') return;
            set({
              difficulty: d,
              nextMultiplier: getNextMultiplier(d, 0),
              currentStep: 0,
              currentMultiplier: 1.0,
              balloonScale: 0.78,
              balloonTension: 0,
              status: 'idle',
              lastResult: null,
            });
          },

          hydrate: async () => {
            if (isDemoSession()) return;
            const platform = getPlatform();
            if (!platform.session.isAuthed()) return;
            if (isHydratingActive) return;

            isHydratingActive = true;
            try {
              const active = await fetchActivePumpGameApi();
              clearFairRoundsFor(PUMP_GAME_ID);
              if (active && (active.status === 'active' || active.status === 'pumping')) {
                beginServerFairRound(PUMP_GAME_ID, active.gameId);
                const maxSteps = active.maxSteps;
                const step = active.currentStep;
                set({
                  activeGameId: active.gameId,
                  bet: active.betAmount,
                  difficulty: active.difficulty,
                  currentStep: step,
                  currentMultiplier: active.currentMultiplier,
                  nextMultiplier: active.nextMultiplier,
                  status: 'active',
                  balloonScale: calculateBalloonScale(step, maxSteps),
                  balloonTension: calculateBalloonTension(step, maxSteps),
                });
              }
            } catch {
              // Non-blocking hydration
            } finally {
              isHydratingActive = false;
            }
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession()) {
              const s = get();
              return { items: s.demoHistory, totalPages: 1 };
            }

            // Deduplicate page 0 requests matching Mines store pattern
            if (pageIndex === 0 && activeHistoryPagePromise) {
              return activeHistoryPagePromise;
            }

            const queryPage = pageIndex + 1;
            const promise = (async () => {
              try {
                const res = await fetchPumpHistoryApi(queryPage, 10);
                const mapped: PumpRound[] = res.items.map((rec) => ({
                  id: rec.id,
                  gameId: PUMP_GAME_ID,
                  gameName: PUMP_GAME_NAME,
                  bet: Number(rec.bet_amount),
                  difficulty: rec.difficulty,
                  pumpsCompleted:
                    rec.status === 'burst'
                      ? Math.max(0, (rec.burst_step ?? rec.current_step) - 1)
                      : rec.current_step,
                  maxSteps: rec.max_steps ?? getMaxPumps(rec.difficulty),
                  multiplier: Number(rec.current_multiplier),
                  outcome: rec.status === 'burst' ? 'loss' : 'win',
                  payout: Number(rec.payout_amount),
                  timestamp: new Date(rec.created_at).getTime(),
                  burstStep: rec.burst_step ?? (rec.status === 'burst' ? rec.current_step : undefined),
                  serverSeed: rec.server_seed ?? undefined,
                  serverSeedHash: rec.server_seed_hash,
                  clientSeed: rec.client_seed,
                  nonce: rec.nonce,
                }));

                if (pageIndex === 0) {
                  set({ history: mapped });
                }

                return { items: mapped, totalPages: Math.max(1, res.totalPages) };
              } catch {
                return null;
              } finally {
                if (pageIndex === 0) {
                  activeHistoryPagePromise = null;
                }
              }
            })();

            if (pageIndex === 0) {
              activeHistoryPagePromise = promise;
            }

            return promise;
          },

          startRound: async () => {
            clearSettlementTimeout();
            const s = get();
            if (s.status === 'active' || s.status === 'pumping' || s.isPumpAnimating) return;

            const platform = getPlatform();
            if (platform.wallet.getBalance() < s.bet) {
              set({ error: 'Insufficient balance to place bet.' });
              return;
            }

            // Demo Mode Execution
            if (isDemoSession()) {
              const deducted = platform.wallet.deduct(s.bet);
              if (!deducted) {
                set({ error: 'Could not deduct bet amount.' });
                return;
              }

              const fair = beginFairRound(PUMP_GAME_ID);
              currentFairSeeds = fair.seeds ?? null;

              const roundId = uid();
              const burstStep = determineBurstStep(fair.random, s.difficulty);
              const maxSteps = getMaxPumps(s.difficulty);

              set({
                status: 'pumping',
                currentStep: 0,
                currentMultiplier: 1.0,
                nextMultiplier: getMultiplierAt(s.difficulty, 1),
                burstStep,
                balloonScale: 0.78,
                balloonTension: 0,
                isPumpAnimating: true,
                lastResult: null,
                error: null,
              });

              await sleep(s.turbo ? 120 : 350);

              if (burstStep === 1) {
                handleRoundLoss(roundId, s.bet, 1);
                return;
              }

              const newStep = 1;
              const newMult = getMultiplierAt(s.difficulty, 1);
              const nextMult = getNextMultiplier(s.difficulty, 1);
              const newScale = calculateBalloonScale(newStep, maxSteps);
              const newTension = calculateBalloonTension(newStep, maxSteps);

              set({
                status: 'active',
                currentStep: newStep,
                currentMultiplier: newMult,
                nextMultiplier: nextMult,
                balloonScale: newScale,
                balloonTension: newTension,
                isPumpAnimating: false,
              });
              return;
            }

            // Live Real-Money Backend API Execution
            try {
              set({ isPumpAnimating: true, error: null });
              const backendData: BackendPumpGameData = await placePumpBetApi({
                betAmount: s.bet,
                difficulty: s.difficulty,
              });

              // Optimistically update wallet and trigger server fair round
              if (backendData.walletBalance != null && platform.session.setUserBalance) {
                platform.session.setUserBalance(Number(backendData.walletBalance));
              } else {
                platform.wallet.deduct(s.bet);
              }
              beginServerFairRound(PUMP_GAME_ID, backendData.gameId);

              currentFairSeeds = {
                serverSeedHash: backendData.serverSeedHash,
                serverSeed: backendData.serverSeed ?? null,
                clientSeed: backendData.clientSeed,
                nonce: backendData.nonce,
                source: 'server',
              };

              set({
                activeGameId: backendData.gameId,
                status: 'pumping',
                currentStep: 0,
                currentMultiplier: 1.0,
                nextMultiplier: getMultiplierAt(backendData.difficulty, 1),
                burstStep: backendData.burstStep,
                balloonScale: 0.78,
                balloonTension: 0,
              });

              await sleep(s.turbo ? 120 : 350);

              if (backendData.status === 'burst') {
                handleRoundLoss(backendData.gameId, s.bet, 1);
                return;
              }

              const newStep = backendData.currentStep;
              const newMult = backendData.currentMultiplier;
              const nextMult = backendData.nextMultiplier;
              const newScale = calculateBalloonScale(newStep, backendData.maxSteps);
              const newTension = calculateBalloonTension(newStep, backendData.maxSteps);

              set({
                status: 'active',
                currentStep: newStep,
                currentMultiplier: newMult,
                nextMultiplier: nextMult,
                balloonScale: newScale,
                balloonTension: newTension,
                isPumpAnimating: false,
              });
            } catch (err: any) {
              set({
                status: 'idle',
                isPumpAnimating: false,
                error: err?.message || 'Failed to place pump bet.',
              });
            }
          },

          pump: async () => {
            const s = get();
            if (s.status !== 'active' || s.isPumpAnimating) return;

            set({
              status: 'pumping',
              isPumpAnimating: true,
            });

            // Demo Mode Execution
            if (isDemoSession()) {
              const nextStep = s.currentStep + 1;
              const maxSteps = getMaxPumps(s.difficulty);
              const roundId = uid();

              await sleep(s.turbo ? 120 : 360);

              if (s.burstStep !== null && nextStep >= s.burstStep) {
                handleRoundLoss(roundId, s.bet, s.burstStep);
                return;
              }

              const newMult = getMultiplierAt(s.difficulty, nextStep);
              const nextMult = getNextMultiplier(s.difficulty, nextStep);
              const newScale = calculateBalloonScale(nextStep, maxSteps);
              const newTension = calculateBalloonTension(nextStep, maxSteps);

              if (nextStep >= maxSteps) {
                handleRoundWin(roundId, s.bet, nextStep, newMult);
                return;
              }

              set({
                status: 'active',
                currentStep: nextStep,
                currentMultiplier: newMult,
                nextMultiplier: nextMult,
                balloonScale: newScale,
                balloonTension: newTension,
                isPumpAnimating: false,
              });
              return;
            }

            // Live Backend API Execution
            try {
              if (!s.activeGameId) throw new Error('No active game session.');
              const platform = getPlatform();

              await sleep(s.turbo ? 120 : 360);
              const updated = await pumpActionApi({ gameId: s.activeGameId });

              if (updated.status === 'burst') {
                handleRoundLoss(updated.gameId, s.bet, updated.burstStep ?? updated.currentStep);
                return;
              }

              if (updated.status === 'completed') {
                if (updated.walletBalance != null && platform.session.setUserBalance) {
                  platform.session.setUserBalance(Number(updated.walletBalance));
                } else if (platform.session.getUserBalance && platform.session.setUserBalance) {
                  const cur = platform.session.getUserBalance() ?? 0;
                  platform.session.setUserBalance(cur + updated.payoutAmount);
                }
                handleRoundWin(updated.gameId, s.bet, updated.currentStep, updated.currentMultiplier, {
                  serverSeedHash: updated.serverSeedHash,
                  serverSeed: updated.serverSeed,
                  clientSeed: updated.clientSeed,
                  nonce: updated.nonce,
                });
                return;
              }

              const newScale = calculateBalloonScale(updated.currentStep, updated.maxSteps);
              const newTension = calculateBalloonTension(updated.currentStep, updated.maxSteps);

              set({
                status: 'active',
                currentStep: updated.currentStep,
                currentMultiplier: updated.currentMultiplier,
                nextMultiplier: updated.nextMultiplier,
                balloonScale: newScale,
                balloonTension: newTension,
                isPumpAnimating: false,
              });
            } catch (err: any) {
              set({
                isPumpAnimating: false,
                status: 'active',
                error: err?.message || 'Pump failed.',
              });
            }
          },

          cashOut: async () => {
            const s = get();
            if (s.status !== 'active' || s.currentStep === 0 || s.isPumpAnimating) return;

            set({
              status: 'settling',
              isPumpAnimating: true,
            });

            // Demo Mode Cashout
            if (isDemoSession()) {
              const roundId = uid();
              handleRoundWin(roundId, s.bet, s.currentStep, s.currentMultiplier);
              return;
            }

            // Live Backend Cashout
            try {
              if (!s.activeGameId) throw new Error('No active game session.');
              const platform = getPlatform();

              const cashed = await cashOutPumpApi({ gameId: s.activeGameId });
              if (cashed.walletBalance != null && platform.session.setUserBalance) {
                platform.session.setUserBalance(Number(cashed.walletBalance));
              } else if (platform.session.getUserBalance && platform.session.setUserBalance) {
                const cur = platform.session.getUserBalance() ?? 0;
                platform.session.setUserBalance(cur + cashed.payoutAmount);
              }

              handleRoundWin(cashed.gameId, s.bet, cashed.currentStep, cashed.currentMultiplier, {
                serverSeedHash: cashed.serverSeedHash,
                serverSeed: cashed.serverSeed,
                clientSeed: cashed.clientSeed,
                nonce: cashed.nonce,
              });
            } catch (err: any) {
              set({
                isPumpAnimating: false,
                status: 'active',
                error: err?.message || 'Cashout failed.',
              });
            }
          },

          reset: () => {
            clearSettlementTimeout();
            const s = get();
            if (s.status === 'active' || s.status === 'pumping') return;
            clearFairRoundsFor(PUMP_GAME_ID);
            set((prev) => ({
              status: 'idle',
              currentStep: 0,
              currentMultiplier: 1.0,
              nextMultiplier: getNextMultiplier(s.difficulty, 0),
              balloonScale: 0.78,
              balloonTension: 0,
              isPumpAnimating: false,
              roundResetKey: prev.roundResetKey + 1,
              lastResult: null,
              error: null,
            }));
          },

          resetSession: () => {
            clearSettlementTimeout();
            clearFairRoundsFor(PUMP_GAME_ID);
            set((prev) => ({
              status: 'idle',
              currentStep: 0,
              currentMultiplier: 1.0,
              nextMultiplier: getNextMultiplier(prev.difficulty, 0),
              balloonScale: 0.78,
              balloonTension: 0,
              isPumpAnimating: false,
              roundResetKey: prev.roundResetKey + 1,
              lastResult: null,
              error: null,
              activeGameId: null,
            }));
          },

          clearDemoSession: () => set({ demoHistory: [] }),

          clearError: () => set({ error: null }),
        };
      },
      {
        name: 'winpeer-pump-storage',
        version: 1,
        partialize: (state) => ({
          bet: state.bet,
          difficulty: state.difficulty,
          demoHistory: state.demoHistory.slice(0, HISTORY_SIZE),
        }),
      },
    ),
  ),
);

// Listen to demo mode changes matching Mines and Tower standards
onDemoModeChange((enabled) => {
  const store = usePumpStore.getState();
  store.resetSession();
  if (enabled) {
    store.clearDemoSession();
  } else {
    usePumpStore.setState({ history: [] });
    if (getPlatform().session.isAuthed()) {
      void store.hydrate();
    }
  }
}, PUMP_GAME_ID);
