import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AutoConfig,
  StellarRushDifficulty,
  StellarRushRoundResult,
  StellarRushStatus,
} from '../types';
import {
  DIFFICULTY_CONFIGS,
  getMultiplierAt,
} from '../utils/stellarRush';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  abandonFairRound,
  beginFairRound,
  clearFairRoundsFor,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { stellarSound } from '../hooks/useStellarRushSound';
import {
  STELLAR_RUSH_GAME_ID,
  STELLAR_RUSH_GAME_NAME,
  stellarRushResultOf,
} from '../fair';

export interface MultiplierPill {
  id: string;
  label: string;
  isWin: boolean;
}

const DEFAULT_PILLS: MultiplierPill[] = [
  { id: 'p1', label: '1.05x', isWin: true },
  { id: 'p2', label: '0.00x', isWin: false },
  { id: 'p3', label: '0.00x', isWin: false },
  { id: 'p4', label: '1.46x', isWin: true },
  { id: 'p5', label: '0.00x', isWin: false },
  { id: 'p6', label: '1.69x', isWin: true },
];

function startFairRound() {
  try {
    return beginFairRound(STELLAR_RUSH_GAME_ID);
  } catch {
    abandonFairRound(STELLAR_RUSH_GAME_ID);
    return null;
  }
}

export interface StellarRushState {
  bet: number;
  betInput: number;
  difficulty: StellarRushDifficulty;
  status: StellarRushStatus;
  currentStep: number;
  currentMultiplier: number;
  nextMultiplier: number;
  crashStep: number | null;
  isTravelling: boolean;
  error: string | null;
  lastResult: StellarRushRoundResult | null;
  pills: MultiplierPill[];
  history: StellarRushRoundResult[];
  demoHistory: StellarRushRoundResult[];
  activeSeeds: FairSeedInfo | null;
  autoConfig: AutoConfig;

  // Actions
  setBet: (b: number) => void;
  setDifficulty: (d: StellarRushDifficulty) => void;
  startRound: () => Promise<void>;
  continueJourney: () => Promise<void>;
  cashOut: (forceDestination?: boolean) => Promise<void>;
  resetToIdle: () => void;
  clearError: () => void;
  setAutoConfig: (c: Partial<AutoConfig>) => void;
  startAutoBet: () => void;
  stopAutoBet: () => void;
  handleAutoBetAfterRound: (isWin: boolean) => void;
}

export const useStellarRushStore = create<StellarRushState>()(
  persist(
    (set, get) => ({
      bet: 10,
      betInput: 10,
      difficulty: 'medium',
      status: 'idle',
      currentStep: 0,
      currentMultiplier: 1.0,
      nextMultiplier: 1.27,
      crashStep: null,
      isTravelling: false,
      error: null,
      lastResult: null,
      pills: DEFAULT_PILLS,
      history: [],
      demoHistory: [],
      activeSeeds: null,
      autoConfig: {
        enabled: false,
        totalBets: 0,
        betsRemaining: 0,
        autoCashoutMultiplier: 1.69,
        stopOnProfit: 0,
        stopOnLoss: 0,
        onWinAction: 'reset',
        onWinPercent: 0,
        onLossAction: 'reset',
        onLossPercent: 0,
        startingBalance: 0,
      },

      setBet: (b) => {
        const val = Math.max(0.1, Number.isFinite(b) ? Math.round(b * 100) / 100 : 10);
        const { status, currentStep, difficulty } = get();
        const config = DIFFICULTY_CONFIGS[difficulty];
        // Only block while actively mid-flight across planets 1..maxPlanets
        if (
          (status === 'launching' || status === 'orbiting' || status === 'travelling') &&
          currentStep > 0 &&
          currentStep <= config.maxPlanets
        ) {
          return;
        }
        // Changing bet value resets game immediately to pure initial state
        abandonFairRound(STELLAR_RUSH_GAME_ID);
        set({
          bet: val,
          betInput: val,
          status: 'idle',
          currentStep: 0,
          currentMultiplier: 1.0,
          nextMultiplier: getMultiplierAt(difficulty, 1),
          crashStep: null,
          isTravelling: false,
          lastResult: null,
          error: null,
        });
      },

      setDifficulty: (d) => {
        const { status, currentStep, difficulty } = get();
        const config = DIFFICULTY_CONFIGS[difficulty];
        // Only block while actively mid-flight across planets 1..maxPlanets
        if (
          (status === 'launching' || status === 'orbiting' || status === 'travelling') &&
          currentStep > 0 &&
          currentStep <= config.maxPlanets
        ) {
          return;
        }
        abandonFairRound(STELLAR_RUSH_GAME_ID);
        // Switching difficulty resets game to initial state with new ladder
        set({
          difficulty: d,
          nextMultiplier: getMultiplierAt(d, 1),
          status: 'idle',
          currentStep: 0,
          currentMultiplier: 1.0,
          crashStep: null,
          isTravelling: false,
          lastResult: null,
          error: null,
        });
      },

      clearError: () => set({ error: null }),

      resetToIdle: () => {
        abandonFairRound(STELLAR_RUSH_GAME_ID);
        set((prev) => ({
          status: 'idle',
          currentStep: 0,
          currentMultiplier: 1.0,
          nextMultiplier: getMultiplierAt(prev.difficulty, 1),
          crashStep: null,
          isTravelling: false,
          error: null,
        }));
      },

      setAutoConfig: (partial) => {
        set((prev) => ({
          autoConfig: { ...prev.autoConfig, ...partial },
        }));
      },

      startAutoBet: () => {
        const platform = getPlatform();
        const currentBal = platform.wallet.getBalance();
        set((prev) => ({
          autoConfig: {
            ...prev.autoConfig,
            enabled: true,
            betsRemaining: prev.autoConfig.totalBets,
            startingBalance: currentBal,
          },
        }));
        void get().startRound();
      },

      stopAutoBet: () => {
        set((prev) => ({
          autoConfig: { ...prev.autoConfig, enabled: false },
        }));
      },

      startRound: async () => {
        const s = get();
        const config = DIFFICULTY_CONFIGS[s.difficulty];
        const canStart =
          s.status === 'idle' ||
          s.status === 'crashed' ||
          s.status === 'cashed_out' ||
          s.currentStep > config.maxPlanets;
        if (!canStart) {
          return;
        }

        const platform = getPlatform();
        const activeBet = s.bet;
        const currentBalance = platform.wallet.getBalance();
        const isDemo = isDemoSession();

        if (activeBet <= 0) {
          set({ error: 'Bet must be greater than 0' });
          return;
        }

        if (activeBet > currentBalance) {
          set({ error: 'Insufficient balance' });
          if (s.autoConfig.enabled) get().stopAutoBet();
          return;
        }

        // Deduct stake from wallet (handles both demo and real balances)
        const deducted = platform.wallet.deduct(activeBet);
        if (!deducted) {
          set({ error: 'Insufficient balance' });
          if (s.autoConfig.enabled) get().stopAutoBet();
          return;
        }
        if (!isDemo) syncUserBalance(undefined);

        // Ensure any previous unrecorded round is cleared before beginning
        abandonFairRound(STELLAR_RUSH_GAME_ID);

        // Begin provably fair round
        const fair = startFairRound();

        // Precompute crash step using provably fair seed or RNG
        let predeterminedCrashStep: number | null = null;
        const maxSteps = config.maxPlanets;
        for (let step = 1; step <= maxSteps; step++) {
          const roll = fair ? fair.random() : Math.random();
          if (roll >= config.survivalRate && predeterminedCrashStep === null) {
            predeterminedCrashStep = step;
          }
        }

        // Sound: Rocket Launch
        stellarSound.playLaunch();

        set({
          status: 'launching',
          isTravelling: true,
          currentStep: 0,
          currentMultiplier: 1.0,
          nextMultiplier: getMultiplierAt(s.difficulty, 1),
          crashStep: predeterminedCrashStep,
          activeSeeds: fair?.seeds ?? null,
          error: null,
        });

        // Launch duration ~750ms from Spaceport to Planet 1
        setTimeout(() => {
          const current = get();
          if (current.crashStep === 1) {
            // Explode right at Planet 1!
            stellarSound.playCrash();
            const result: StellarRushRoundResult = {
              id: uid(),
              gameId: STELLAR_RUSH_GAME_ID,
              gameName: STELLAR_RUSH_GAME_NAME,
              bet: activeBet,
              difficulty: s.difficulty,
              stepsCompleted: 0,
              finalMultiplier: 0,
              payout: 0,
              outcome: 'loss',
              crashedAtStep: 1,
              cashedOutAtStep: null,
              timestamp: Date.now(),
              serverSeed: fair?.seeds.serverSeed ?? undefined,
              serverSeedHash: fair?.seeds.serverSeedHash,
              clientSeed: fair?.seeds.clientSeed,
              nonce: fair?.seeds.nonce,
            };

            if (fair) {
              recordFairRound({
                id: result.id,
                gameId: STELLAR_RUSH_GAME_ID,
                gameName: STELLAR_RUSH_GAME_NAME,
                bet: activeBet,
                multiplier: 0,
                payout: 0,
                outcome: 'loss',
                timestamp: result.timestamp,
                result: stellarRushResultOf(result),
                seeds: fair.seeds,
              });
            }

            const pill: MultiplierPill = {
              id: uid(),
              label: '0.00x',
              isWin: false,
            };

            set((prev) => ({
              status: 'crashed',
              isTravelling: false,
              currentStep: 1,
              currentMultiplier: 0,
              lastResult: result,
              pills: [pill, ...prev.pills.slice(0, 11)],
              history: isDemo ? prev.history : [result, ...prev.history.slice(0, 49)],
              demoHistory: isDemo ? [result, ...prev.demoHistory.slice(0, 49)] : prev.demoHistory,
            }));

            // Handle auto-bet on loss
            get().handleAutoBetAfterRound(false);
          } else {
            // Reached Planet 1 safely!
            stellarSound.playArrival();
            const mult = getMultiplierAt(s.difficulty, 1);
            const nextMult = getMultiplierAt(s.difficulty, 2);

            set({
              status: 'orbiting',
              isTravelling: false,
              currentStep: 1,
              currentMultiplier: mult,
              nextMultiplier: nextMult,
            });

            // Auto-cashout check
            if (
              s.autoConfig.enabled &&
              mult >= s.autoConfig.autoCashoutMultiplier
            ) {
              void get().cashOut();
            } else if (s.autoConfig.enabled) {
              // Automatically continue journey in auto mode
              setTimeout(() => {
                if (get().autoConfig.enabled && get().status === 'orbiting') {
                  void get().continueJourney();
                }
              }, 400);
            }
          }
        }, 750);
      },

      continueJourney: async () => {
        const s = get();
        if (s.status !== 'orbiting' || s.isTravelling) return;

        const config = DIFFICULTY_CONFIGS[s.difficulty];

        // When currently at the final planet, continuing flies out to the Destination Spaceport!
        if (s.currentStep >= config.maxPlanets) {
          stellarSound.playContinue();
          set({
            status: 'travelling',
            isTravelling: true,
            currentStep: config.maxPlanets + 1,
          });

          setTimeout(() => {
            void get().cashOut(true);
          }, 700);
          return;
        }

        const nextStep = s.currentStep + 1;

        // Sound: Thrusters burst
        stellarSound.playContinue();

        set({
          status: 'travelling',
          isTravelling: true,
        });

        // Flight transit duration ~700ms
        setTimeout(() => {
          const current = get();
          if (current.crashStep === nextStep) {
            // Collision with asteroid!
            stellarSound.playCrash();
            const isDemo = isDemoSession();

            const result: StellarRushRoundResult = {
              id: uid(),
              gameId: STELLAR_RUSH_GAME_ID,
              gameName: STELLAR_RUSH_GAME_NAME,
              bet: current.bet,
              difficulty: current.difficulty,
              stepsCompleted: current.currentStep,
              finalMultiplier: 0,
              payout: 0,
              outcome: 'loss',
              crashedAtStep: nextStep,
              cashedOutAtStep: null,
              timestamp: Date.now(),
              serverSeed: current.activeSeeds?.serverSeed ?? undefined,
              serverSeedHash: current.activeSeeds?.serverSeedHash,
              clientSeed: current.activeSeeds?.clientSeed,
              nonce: current.activeSeeds?.nonce,
            };

            if (current.activeSeeds) {
              recordFairRound({
                id: result.id,
                gameId: STELLAR_RUSH_GAME_ID,
                gameName: STELLAR_RUSH_GAME_NAME,
                bet: current.bet,
                multiplier: 0,
                payout: 0,
                outcome: 'loss',
                timestamp: result.timestamp,
                result: stellarRushResultOf(result),
                seeds: current.activeSeeds,
              });
            }

            const pill: MultiplierPill = {
              id: uid(),
              label: '0.00x',
              isWin: false,
            };

            set((prev) => ({
              status: 'crashed',
              isTravelling: false,
              currentStep: nextStep,
              currentMultiplier: 0,
              lastResult: result,
              pills: [pill, ...prev.pills.slice(0, 11)],
              history: isDemo ? prev.history : [result, ...prev.history.slice(0, 49)],
              demoHistory: isDemo ? [result, ...prev.demoHistory.slice(0, 49)] : prev.demoHistory,
            }));

            get().handleAutoBetAfterRound(false);
          } else {
            // Safe arrival at next planet!
            stellarSound.playArrival();
            const newMultiplier = getMultiplierAt(current.difficulty, nextStep);
            const futureMultiplier = getMultiplierAt(current.difficulty, nextStep + 1);

            set({
              status: 'orbiting',
              isTravelling: false,
              currentStep: nextStep,
              currentMultiplier: newMultiplier,
              nextMultiplier: futureMultiplier,
            });

            // If final planet reached, brief celebratory pause then smoothly fly out to Destination Base!
            const routeConfig = DIFFICULTY_CONFIGS[current.difficulty];
            if (nextStep >= routeConfig.maxPlanets) {
              setTimeout(() => {
                const sAfter = get();
                if (sAfter.status === 'orbiting' && sAfter.currentStep === routeConfig.maxPlanets) {
                  void get().cashOut();
                }
              }, 600);
            } else if (
              current.autoConfig.enabled &&
              newMultiplier >= current.autoConfig.autoCashoutMultiplier
            ) {
              void get().cashOut();
            } else if (current.autoConfig.enabled) {
              // Continue in auto mode
              setTimeout(() => {
                if (get().autoConfig.enabled && get().status === 'orbiting') {
                  void get().continueJourney();
                }
              }, 400);
            }
          }
        }, 700);
      },

      cashOut: async (forceDestination = false) => {
        const s = get();
        const config = DIFFICULTY_CONFIGS[s.difficulty];

        // When cashing out at the final planet, initiate majestic flight into Destination Base!
        if (s.currentStep === config.maxPlanets && !forceDestination) {
          if (s.status !== 'orbiting' || s.isTravelling) return;
          stellarSound.playContinue();
          set({
            status: 'travelling',
            isTravelling: true,
            currentStep: config.maxPlanets + 1,
          });
          setTimeout(() => {
            void get().cashOut(true);
          }, 700);
          return;
        }

        const isAtDest = s.currentStep > config.maxPlanets;
        if (!forceDestination && !isAtDest && (s.status !== 'orbiting' || s.isTravelling || s.currentStep < 1)) {
          return;
        }

        const platform = getPlatform();
        const isDemo = isDemoSession();
        const stepsWon = Math.min(s.currentStep, config.maxPlanets);
        const finalMult = getMultiplierAt(s.difficulty, stepsWon);
        const payout = Math.round(s.bet * finalMult * 100) / 100;

        // Credit winnings unconditionally (handles both demo and real wallets)
        platform.wallet.credit(payout);
        if (!isDemo) syncUserBalance(undefined);

        // Sound: Win chime
        stellarSound.playCashOut();

        const result: StellarRushRoundResult = {
          id: uid(),
          gameId: STELLAR_RUSH_GAME_ID,
          gameName: STELLAR_RUSH_GAME_NAME,
          bet: s.bet,
          difficulty: s.difficulty,
          stepsCompleted: stepsWon,
          finalMultiplier: finalMult,
          payout,
          outcome: 'win',
          crashedAtStep: null,
          cashedOutAtStep: stepsWon,
          timestamp: Date.now(),
          serverSeed: s.activeSeeds?.serverSeed ?? undefined,
          serverSeedHash: s.activeSeeds?.serverSeedHash,
          clientSeed: s.activeSeeds?.clientSeed,
          nonce: s.activeSeeds?.nonce,
        };

        if (s.activeSeeds) {
          recordFairRound({
            id: result.id,
            gameId: STELLAR_RUSH_GAME_ID,
            gameName: STELLAR_RUSH_GAME_NAME,
            bet: s.bet,
            multiplier: finalMult,
            payout,
            outcome: 'win',
            timestamp: result.timestamp,
            result: stellarRushResultOf(result),
            seeds: s.activeSeeds,
          });
        }

        const pill: MultiplierPill = {
          id: uid(),
          label: `${finalMult.toFixed(2)}x`,
          isWin: true,
        };

        set((prev) => ({
          status: 'cashed_out',
          isTravelling: false,
          currentStep: s.currentStep,
          currentMultiplier: finalMult,
          lastResult: result,
          pills: [pill, ...prev.pills.slice(0, 11)],
          history: isDemo ? prev.history : [result, ...prev.history.slice(0, 49)],
          demoHistory: isDemo ? [result, ...prev.demoHistory.slice(0, 49)] : prev.demoHistory,
        }));

        get().handleAutoBetAfterRound(true);
      },

      handleAutoBetAfterRound: (isWin: boolean) => {
        const s = get();
        if (!s.autoConfig.enabled) return;

        const platform = getPlatform();
        const currentBalance = platform.wallet.getBalance();
        const profitSoFar = currentBalance - s.autoConfig.startingBalance;

        // Check stop on profit
        if (s.autoConfig.stopOnProfit > 0 && profitSoFar >= s.autoConfig.stopOnProfit) {
          s.stopAutoBet();
          return;
        }

        // Check stop on loss
        if (s.autoConfig.stopOnLoss > 0 && profitSoFar <= -s.autoConfig.stopOnLoss) {
          s.stopAutoBet();
          return;
        }

        const nextBetsRemaining = s.autoConfig.betsRemaining - 1;
        if (s.autoConfig.totalBets > 0 && nextBetsRemaining <= 0) {
          s.stopAutoBet();
          return;
        }

        // Calculate next bet
        let nextBet = s.bet;
        if (isWin) {
          if (s.autoConfig.onWinAction === 'reset') {
            nextBet = s.betInput;
          } else if (s.autoConfig.onWinPercent > 0) {
            nextBet = Math.round(s.bet * (1 + s.autoConfig.onWinPercent / 100) * 100) / 100;
          }
        } else {
          if (s.autoConfig.onLossAction === 'reset') {
            nextBet = s.betInput;
          } else if (s.autoConfig.onLossPercent > 0) {
            nextBet = Math.round(s.bet * (1 + s.autoConfig.onLossPercent / 100) * 100) / 100;
          }
        }

        set((prev) => ({
          bet: nextBet,
          autoConfig: {
            ...prev.autoConfig,
            betsRemaining: nextBetsRemaining,
          },
        }));

        setTimeout(() => {
          if (get().autoConfig.enabled) {
            void get().startRound();
          }
        }, 500);
      },
    }),
    {
      name: 'winpeer_stellar_rush_store',
      partialize: (s) => ({
        betInput: s.betInput,
        difficulty: s.difficulty,
        pills: s.pills,
        history: s.history,
      }),
    },
  ),
);

// Clear rounds on demo switch
onDemoModeChange(() => {
  clearFairRoundsFor(STELLAR_RUSH_GAME_ID);
});

// Auto-recovery: if page loaded or hot-reloaded with rocket at destination base while status is travelling, auto-settle cleanly
if (typeof window !== 'undefined') {
  setTimeout(() => {
    const s = useStellarRushStore.getState();
    const cfg = DIFFICULTY_CONFIGS[s.difficulty];
    if (s.status === 'travelling' && s.currentStep > cfg.maxPlanets) {
      void s.cashOut(true);
    }
  }, 100);
}

