import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  DoubleColor,
  DoubleLiveBet,
  DoubleRecentSpin,
  DoubleResult,
  DoubleRound,
} from '../types';
import { colorForNumber, PAYOUT_BY_COLOR, rollNumber } from '../utils/double';
import { getPlatform, isDemoSession, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, recordFairRound, type FairSeedInfo } from '../../core/fair';
import { DOUBLE_GAME_ID, DOUBLE_GAME_NAME, doubleResultOf } from '../fair';
import type { HistoryPage } from '../../core';
import type { DoubleState } from './doubleStore';

const HISTORY_SIZE = 10;
const ROLL_DURATION_MS = 4000;
const round2 = (n: number) => Math.round(n * 100) / 100;

const DEMO_AVATAR_COLORS = [
  'bg-indigo-600',
  'bg-purple-600',
  'bg-blue-600',
  'bg-pink-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-cyan-600',
  'bg-rose-600',
];

const DEMO_AMBIENT_NAMES = [
  'CryptoWhale', 'LuckyAce', 'ShadowBlade', 'Elena_R', 'Viktor99',
  'NeonRider', 'StakeMaster', 'AceHigh', 'Zenith', 'PixelKing',
  'RocketMan', 'FrostByte', 'NovaStar', 'ViperX', 'GoldenBoy',
];

const DEMO_AMBIENT_AMOUNTS = [5, 10, 15, 20, 25, 50, 100];

// Demo loop timer handles
let demoIntervalTimer: number | null = null;
let demoTimeoutTimer: number | null = null;

export const useDemoDoubleStore = create<DoubleState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        const clearDemoTimers = () => {
          if (demoIntervalTimer !== null) {
            window.clearInterval(demoIntervalTimer);
            demoIntervalTimer = null;
          }
          if (demoTimeoutTimer !== null) {
            window.clearTimeout(demoTimeoutTimer);
            demoTimeoutTimer = null;
          }
        };

        const spawnDemoAmbientBet = () => {
          const current = get();
          if (current.status !== 'betting') return;

          const existingNames = new Set(current.liveBets.map((b) => b.name));
          const availableNames = DEMO_AMBIENT_NAMES.filter((n) => !existingNames.has(n));
          if (availableNames.length === 0) return;

          const name = availableNames[Math.floor(Math.random() * availableNames.length)];
          const rand = Math.random();
          const color: DoubleColor = rand < 0.46 ? 'red' : rand < 0.92 ? 'black' : 'green';
          const amount = DEMO_AMBIENT_AMOUNTS[Math.floor(Math.random() * DEMO_AMBIENT_AMOUNTS.length)];
          const avatarBg = DEMO_AVATAR_COLORS[Math.floor(Math.random() * DEMO_AVATAR_COLORS.length)];

          const liveBet: DoubleLiveBet = {
            id: `amb-${uid()}`,
            name,
            avatarBg,
            isUser: false,
            color,
            amount,
            status: 'pending',
            multiplier: PAYOUT_BY_COLOR[color],
            payout: 0,
            timestamp: Date.now(),
          };

          set((s) => ({
            liveBets: [liveBet, ...s.liveBets],
          }));
        };

        const startDemoBettingPhase = () => {
          clearDemoTimers();
          set({
            status: 'betting',
            timeLeft: 15,
            totalDuration: 15,
            currentRoundId: uid(),
            liveBets: [],
            lastResult: null,
            rolledNumber: null,
            lockedColor: null,
            error: null,
          });

          // Pre-populate 1-2 ambient multiplayer bets
          spawnDemoAmbientBet();
          if (Math.random() > 0.4) {
            setTimeout(() => {
              if (get().status === 'betting') spawnDemoAmbientBet();
            }, 800);
          }

          demoIntervalTimer = window.setInterval(() => {
            const current = get();
            if (current.status !== 'betting') return;

            const nextTime = current.timeLeft - 1;

            if ([12, 9, 6, 3].includes(nextTime)) {
              spawnDemoAmbientBet();
            }

            if (nextTime <= 0) {
              clearDemoTimers();
              set({ timeLeft: 0 });
              startDemoRollingPhase();
            } else {
              set({ timeLeft: nextTime });
            }
          }, 1000);
        };

        const startDemoRollingPhase = () => {
          const fair = beginFairRound(DOUBLE_GAME_ID);
          const rolledNumber = rollNumber(fair.random);
          const rolledColor = colorForNumber(rolledNumber);

          set((s) => ({
            status: 'rolling',
            rolledNumber,
            rollKey: s.rollKey + 1,
            lockedColor: s.pickColor,
            error: null,
          }));

          demoTimeoutTimer = window.setTimeout(() => {
            settleDemoMultiplayerRound(rolledNumber, rolledColor, fair.seeds);
          }, ROLL_DURATION_MS);
        };

        const settleDemoMultiplayerRound = (
          rolledNumber: number,
          rolledColor: DoubleColor,
          seeds: FairSeedInfo | null,
        ) => {
          const current = get();
          const settledLiveBets = current.liveBets.map((item) => {
            const won = item.color === rolledColor;
            return {
              ...item,
              status: won ? ('won' as const) : ('lost' as const),
              payout: won ? round2(item.amount * item.multiplier) : 0,
            };
          });

          const userBets = settledLiveBets.filter((b) => b.isUser);
          let lastResult: DoubleResult | null = null;
          const personalRoundsToAdd: DoubleRound[] = [];

          if (userBets.length > 0) {
            const totalWager = round2(userBets.reduce((sum, b) => sum + b.amount, 0));
            const totalPayout = round2(userBets.reduce((sum, b) => sum + b.payout, 0));
            const winningUserBet = userBets.find((b) => b.color === rolledColor);
            const isWon = totalPayout > 0;

            if (totalPayout > 0) {
              void getPlatform().wallet.credit(totalPayout);
            }

            lastResult = {
              kind: isWon ? 'win' : 'loss',
              amount: isWon ? totalPayout : totalWager,
              multiplier: winningUserBet ? winningUserBet.multiplier : 0,
              rolledNumber,
              rolledColor,
              pickColor: winningUserBet ? winningUserBet.color : userBets[0].color,
            };

            for (const ub of userBets) {
              const roundItem: DoubleRound = {
                id: ub.id,
                bet: ub.amount,
                pickColor: ub.color,
                rolledNumber,
                rolledColor,
                outcome: ub.status === 'won' ? 'win' : 'loss',
                multiplier: ub.status === 'won' ? ub.multiplier : 0,
                payout: ub.payout,
                timestamp: Date.now(),
                fairSeeds: seeds
                  ? {
                      clientSeed: seeds.clientSeed,
                      serverSeedHash: seeds.serverSeedHash,
                      serverSeed: seeds.serverSeed,
                      nonce: seeds.nonce,
                    }
                  : undefined,
              };
              personalRoundsToAdd.push(roundItem);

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
                seeds,
              });
            }
          }

          const newRecentSpin: DoubleRecentSpin = {
            id: current.currentRoundId || uid(),
            winningNumber: rolledNumber,
            winningColor: rolledColor,
            serverSeed: seeds?.serverSeed ?? undefined,
            serverSeedHash: seeds?.serverSeedHash,
            clientSeed: seeds?.clientSeed,
            nonce: seeds?.nonce,
            timestamp: Date.now(),
          };

          set((s) => ({
            status: 'resolved',
            liveBets: settledLiveBets,
            lastResult,
            recentGlobalSpins: [newRecentSpin, ...s.recentGlobalSpins].slice(0, 100),
            ...(personalRoundsToAdd.length > 0
              ? {
                  history: [
                    ...personalRoundsToAdd,
                    ...s.history.filter((h) => !personalRoundsToAdd.some((p) => p.id === h.id)),
                  ].slice(0, HISTORY_SIZE),
                }
              : {}),
          }));

          demoTimeoutTimer = window.setTimeout(() => {
            if (isDemoSession()) {
              startDemoBettingPhase();
            }
          }, 3500);
        };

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

          initMultiplayer: () => {
            startDemoBettingPhase();
            return () => {
              clearDemoTimers();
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

            const existingUserBets = state.liveBets.filter((b) => b.isUser);
            if (existingUserBets.length >= 10) {
              set({ error: 'Maximum 10 bets per round reached.' });
              return false;
            }

            const ok = getPlatform().wallet.deduct(amount);
            if (!ok) {
              set({ error: 'Insufficient balance.' });
              return false;
            }

            const userBet: DoubleLiveBet = {
              id: uid(),
              name: getPlatform().session.getUserName?.() ?? 'You',
              avatarBg: 'bg-indigo-600',
              isUser: true,
              color,
              amount,
              status: 'pending',
              multiplier: PAYOUT_BY_COLOR[color],
              payout: 0,
              timestamp: Date.now(),
            };

            set((s) => ({
              bet: s.bet + amount,
              lockedColor: color,
              liveBets: [userBet, ...s.liveBets],
              error: null,
            }));

            return true;
          },

          spin: async () => {
            const state = get();
            await state.placeBet(state.pickColor, state.betInput);
          },

          clearError: () => set({ error: null }),
          clearBets: () => set({ liveBets: [] }),

          hydrate: async () => {
            set({ isHydrating: false, isSubmitting: false, error: null });
          },

          fetchHistoryPage: async (pageIndex: number): Promise<HistoryPage<DoubleRound> | null> => {
            const history = get().history;
            return {
              items: history.slice(pageIndex * HISTORY_SIZE, (pageIndex + 1) * HISTORY_SIZE),
              totalPages: Math.max(1, Math.ceil(history.length / HISTORY_SIZE)),
            };
          },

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

          resetSession: () => {
            clearDemoTimers();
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
            }));
          },
        };
      },
      {
        name: 'winpeer-demo-double-ui',
        version: 1,
        partialize: (state) => ({
          betInput: state.betInput,
          rollKey: state.rollKey,
          pickColor: state.pickColor,
          history: state.history.slice(0, 10),
          recentGlobalSpins: state.recentGlobalSpins.slice(0, 50),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const demoStore = useDemoDoubleStore.getState();
  if (enabled) {
    demoStore.resetSession();
    demoStore.initMultiplayer();
  } else {
    demoStore.resetSession();
  }
}, DOUBLE_GAME_ID);
