import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  abandonFairRound,
  beginFairRound,
  recordFairRound,
  type FairSeedInfo,
} from '../../core/fair';
import { getPlatform, isDemoSession } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { PARITY_GAME_ID, PARITY_GAME_NAME, parityResultOf } from '../fair';
import type {
  ParityBets,
  ParityBetType,
  ParityRoadItem,
  ParityRound,
  ParityRoundResult,
  ParityStatus,
  ParityTableBet,
} from '../types';
import {
  calculateParityPayout,
  drawParityNumber,
  formatPeriodId,
  generateInitialRoad,
  getMultiplierForBet,
  sanitizeParityRoad,
} from '../utils/parity';

const ROUND_DURATION_SEC = 18;
const LOCK_THRESHOLD_SEC = 5;
const HISTORY_SIZE = 50;
const ROAD_SIZE = 84;

const SIMULATED_PLAYERS = [
  'Eickbfgqg...',
  'AVTAAR 01',
  'jafgsimqb...',
  'CryptoGod',
  'ZetaWinner',
  'Kavita_99',
  'Rahul_V',
];

const SAMPLE_AMOUNTS = [18.84, 37.68, 18.84, 28.56, 46.9, 18.84, 9.42, 56.52];
const SAMPLE_TARGETS: ParityBetType[] = [
  'green',
  'violet',
  'red',
  1,
  9,
  2,
  8,
  3,
  7,
  0,
  5,
];

function generateSingleSimulatedBet(existingTableBets: ParityTableBet[]): ParityTableBet {
  const existingNames = new Set(existingTableBets.map((b) => b.name));
  const availablePlayers = SIMULATED_PLAYERS.filter((p) => !existingNames.has(p));
  const name =
    availablePlayers.length > 0
      ? availablePlayers[Math.floor(Math.random() * availablePlayers.length)]!
      : SIMULATED_PLAYERS[Math.floor(Math.random() * SIMULATED_PLAYERS.length)]!;

  const betType = SAMPLE_TARGETS[Math.floor(Math.random() * SAMPLE_TARGETS.length)]!;
  const amount = SAMPLE_AMOUNTS[Math.floor(Math.random() * SAMPLE_AMOUNTS.length)]!;

  return {
    id: uid(),
    userId: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    avatarSeed: Math.floor(Math.random() * 100),
    isYou: false,
    betType,
    amount,
    payout: null,
    status: 'betting',
  };
}

let intervalTimer: ReturnType<typeof setInterval> | null = null;
let revealAnimationTimer: ReturnType<typeof setTimeout> | null = null;
let nextRoundTimer: ReturnType<typeof setTimeout> | null = null;
let pendingFairSeeds: FairSeedInfo | null = null;

export interface ParityState {
  status: ParityStatus;
  periodId: string;
  periodSeq: number;
  timeLeft: number;
  selectedChip: number;
  betInput: number;

  bets: ParityBets;
  totalStake: number;
  tableBets: ParityTableBet[];

  winningNumber: number | null;
  revealingNumber: number;
  lastResult: ParityRoundResult | null;

  road: ParityRoadItem[];
  history: ParityRound[];
  demoHistory: ParityRound[];
  error: string | null;

  // Actions
  setSelectedChip: (chip: number) => void;
  setBetInput: (amount: number) => void;
  addBet: (betType: ParityBetType, chipAmount?: number) => boolean;
  clearBets: () => void;
  doubleBets: () => boolean;
  drawNow: () => void;
  tick: () => void;
  startTimer: () => void;
  stopTimer: () => void;
  settleRound: (forcedNumber?: number) => void;
  resetError: () => void;
}

export const useParityStore = create<ParityState>()(
  persist(
    (set, get) => {
      const initialSeq = 1043;
      const initialRoad = generateInitialRoad(42, initialSeq - 1);
      const initialDate = new Date();
      const initialPeriodId = formatPeriodId(initialDate, initialSeq);
      const initialWinningNumber = initialRoad[0]?.number ?? 7;
      const initialTableBets: ParityTableBet[] = [];

      const fail = (error: string) => {
        set({ error });
        setTimeout(() => {
          if (get().error === error) set({ error: null });
        }, 3000);
      };

      const startNextRound = () => {
        const s = get();
        const nextSeq = s.periodSeq + 1;
        const nextPeriodId = formatPeriodId(new Date(), nextSeq);

        set({
          status: 'betting',
          periodId: nextPeriodId,
          periodSeq: nextSeq,
          timeLeft: ROUND_DURATION_SEC,
          bets: {},
          totalStake: 0,
          tableBets: [],
          error: null,
        });
      };

      const settle = (forcedNumber?: number) => {
        const s = get();
        if (s.status === 'revealing') return; // already revealing

        // Stop any pending next-round timers
        if (nextRoundTimer) {
          clearTimeout(nextRoundTimer);
          nextRoundTimer = null;
        }

        set({ status: 'revealing' });

        // Acquire provably fair seeds
        const fair = beginFairRound(PARITY_GAME_ID);
        const fairSeeds = fair.seeds;
        pendingFairSeeds = fairSeeds;

        const targetNumber = forcedNumber != null ? forcedNumber : drawParityNumber(fair.random);

        // Cycling suspense animation (1.4s)
        let frameCount = 0;
        const cycleInterval = setInterval(() => {
          set({ revealingNumber: Math.floor(Math.random() * 10) });
          frameCount++;
          if (frameCount >= 14) {
            clearInterval(cycleInterval);
          }
        }, 80);

        revealAnimationTimer = setTimeout(() => {
          clearInterval(cycleInterval);

          const currentState = get();
          const payoutResult = calculateParityPayout(currentState.bets, targetNumber);

          // Credit wallet if won
          if (payoutResult.totalPayout > 0) {
            getPlatform().wallet.credit(payoutResult.totalPayout);
          }

          const isDemo = isDemoSession();
          const round: ParityRound = {
            id: uid(),
            periodId: currentState.periodId,
            timestamp: Date.now(),
            bets: currentState.bets,
            totalStake: payoutResult.totalStake,
            winningNumber: targetNumber,
            winningColors: payoutResult.winningColors,
            size: payoutResult.size,
            payout: payoutResult.totalPayout,
            multiplier:
              payoutResult.totalStake > 0
                ? Math.round((payoutResult.totalPayout / payoutResult.totalStake) * 100) / 100
                : 0,
            outcome: payoutResult.kind,
            serverSeed: fairSeeds.serverSeed ?? undefined,
            serverSeedHash: fairSeeds.serverSeedHash,
            clientSeed: fairSeeds.clientSeed,
            nonce: fairSeeds.nonce,
          };

          // Record fair round if player had a stake
          if (payoutResult.totalStake > 0) {
            recordFairRound({
              gameId: PARITY_GAME_ID,
              gameName: PARITY_GAME_NAME,
              id: round.id,
              bet: round.totalStake,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: parityResultOf(round),
              seeds: fairSeeds,
            });
          } else {
            abandonFairRound(PARITY_GAME_ID);
          }
          pendingFairSeeds = null;

          const newRoadItem: ParityRoadItem = {
            id: uid(),
            periodId: currentState.periodId,
            periodSeq: currentState.periodSeq,
            number: targetNumber,
            colors: payoutResult.winningColors,
            size: payoutResult.size,
          };

          const updatedRoad = [newRoadItem, ...currentState.road].slice(0, ROAD_SIZE);
          const updatedHistory =
            payoutResult.totalStake > 0
              ? [round, ...(isDemo ? currentState.demoHistory : currentState.history)].slice(
                  0,
                  HISTORY_SIZE,
                )
              : isDemo
              ? currentState.demoHistory
              : currentState.history;

          // Settle table bets
          const settledTableBets = currentState.tableBets.map((tb) => {
            const mult = getMultiplierForBet(tb.betType, targetNumber);
            if (mult > 0) {
              const payout = Math.round(tb.amount * mult * 100) / 100;
              return { ...tb, payout, status: 'win' as const };
            }
            return { ...tb, payout: 0, status: 'loss' as const };
          });

          set({
            status: 'settled',
            winningNumber: targetNumber,
            revealingNumber: targetNumber,
            lastResult: payoutResult.totalStake > 0 ? payoutResult : null,
            road: updatedRoad,
            tableBets: settledTableBets,
            history: isDemo ? currentState.history : updatedHistory,
            demoHistory: isDemo ? updatedHistory : currentState.demoHistory,
          });

          // Wait 3.5s then start next period
          nextRoundTimer = setTimeout(() => {
            startNextRound();
          }, 3500);
        }, 1400);
      };

      return {
        status: 'betting',
        periodId: initialPeriodId,
        periodSeq: initialSeq,
        timeLeft: ROUND_DURATION_SEC,
        selectedChip: 5,
        betInput: 5,
        bets: {},
        totalStake: 0,
        tableBets: initialTableBets,
        winningNumber: initialWinningNumber,
        revealingNumber: initialWinningNumber,
        lastResult: null,
        road: initialRoad,
        history: [],
        demoHistory: [],
        error: null,

        setSelectedChip: (selectedChip) => set({ selectedChip, betInput: selectedChip }),
        setBetInput: (betInput) => set({ betInput, selectedChip: betInput }),
        resetError: () => set({ error: null }),

        addBet: (betType, chipAmount) => {
          const s = get();
          if (s.status !== 'betting') {
            fail('Round is locked for drawing.');
            return false;
          }

          const amount = chipAmount ?? s.betInput ?? s.selectedChip ?? 5;
          if (amount <= 0) return false;

          const platform = getPlatform();
          if (!platform.session.isAuthed()) {
            fail('Please sign in or enable demo play to place bets.');
            return false;
          }

          if (amount > platform.wallet.getBalance() || !platform.wallet.deduct(amount)) {
            fail('Insufficient balance');
            return false;
          }

          const currentAmount = s.bets[betType] ?? 0;
          const updatedBets: ParityBets = {
            ...s.bets,
            [betType]: Math.round((currentAmount + amount) * 100) / 100,
          };
          const newTotalStake = Math.round((s.totalStake + amount) * 100) / 100;

          // Add / update user's bet in tableBets
          const youName = platform.session.getUserName?.() || 'You';
          const existingIdx = s.tableBets.findIndex(
            (tb) => tb.isYou && String(tb.betType) === String(betType),
          );
          let updatedTableBets: ParityTableBet[];

          if (existingIdx >= 0) {
            updatedTableBets = s.tableBets.map((tb, idx) =>
              idx === existingIdx
                ? { ...tb, amount: Math.round((tb.amount + amount) * 100) / 100 }
                : tb,
            );
          } else {
            updatedTableBets = [
              {
                id: uid(),
                userId: 'you',
                name: youName,
                avatarSeed: 42,
                isYou: true,
                betType,
                amount,
                payout: null,
                status: 'betting',
              },
              ...s.tableBets,
            ];
          }

          set({
            bets: updatedBets,
            totalStake: newTotalStake,
            tableBets: updatedTableBets,
            error: null,
          });
          return true;
        },

        clearBets: () => {
          const s = get();
          if (s.status !== 'betting') {
            fail('Cannot clear bets while round is locked.');
            return;
          }
          if (s.totalStake <= 0) return;

          // Refund bets to wallet
          getPlatform().wallet.credit(s.totalStake);

          const nonUserBets = s.tableBets.filter((tb) => !tb.isYou);

          set({
            bets: {},
            totalStake: 0,
            tableBets: nonUserBets,
            error: null,
          });
        },

        doubleBets: () => {
          const s = get();
          if (s.status !== 'betting') {
            fail('Round is locked.');
            return false;
          }
          if (s.totalStake <= 0) return false;

          const platform = getPlatform();
          if (
            s.totalStake > platform.wallet.getBalance() ||
            !platform.wallet.deduct(s.totalStake)
          ) {
            fail('Insufficient balance to double bets');
            return false;
          }

          const doubledBets: ParityBets = {};
          for (const [key, val] of Object.entries(s.bets)) {
            if (val != null && val > 0) {
              doubledBets[key as ParityBetType] = val * 2;
            }
          }

          const updatedTableBets = s.tableBets.map((tb) =>
            tb.isYou ? { ...tb, amount: tb.amount * 2 } : tb,
          );

          set({
            bets: doubledBets,
            totalStake: Math.round(s.totalStake * 2 * 100) / 100,
            tableBets: updatedTableBets,
            error: null,
          });
          return true;
        },

        drawNow: () => {
          const s = get();
          if (s.status === 'revealing') return;
          settle();
        },

        settleRound: (forcedNumber?: number) => {
          settle(forcedNumber);
        },

        tick: () => {
          const s = get();
          if (s.status === 'revealing' || s.status === 'settled') return;

          const nextTime = s.timeLeft - 1;

          if (nextTime <= 0) {
            set({ timeLeft: 0 });
            settle();
          } else if (nextTime <= LOCK_THRESHOLD_SEC) {
            set({
              timeLeft: nextTime,
              status: 'locked',
            });
          } else {
            let updatedTableBets = s.tableBets;
            const otherBetsCount = updatedTableBets.filter((b) => !b.isYou).length;
            // Simulated players join dynamically across the countdown (especially prominent by 10s-6s)
            if (nextTime === 15 && otherBetsCount === 0) {
              updatedTableBets = [...updatedTableBets, generateSingleSimulatedBet(updatedTableBets)];
            } else if (nextTime === 13 && otherBetsCount < 2) {
              updatedTableBets = [...updatedTableBets, generateSingleSimulatedBet(updatedTableBets)];
            } else if (nextTime === 11 && otherBetsCount < 3) {
              updatedTableBets = [...updatedTableBets, generateSingleSimulatedBet(updatedTableBets)];
            } else if (nextTime === 9 && otherBetsCount < 4) {
              updatedTableBets = [...updatedTableBets, generateSingleSimulatedBet(updatedTableBets)];
            } else if (nextTime === 7 && otherBetsCount < 5) {
              updatedTableBets = [...updatedTableBets, generateSingleSimulatedBet(updatedTableBets)];
            }

            set({
              timeLeft: nextTime,
              status: 'betting',
              tableBets: updatedTableBets,
            });
          }
        },

        startTimer: () => {
          if (intervalTimer) return;
          intervalTimer = setInterval(() => {
            get().tick();
          }, 1000);
        },

        stopTimer: () => {
          if (intervalTimer) {
            clearInterval(intervalTimer);
            intervalTimer = null;
          }
          if (revealAnimationTimer) {
            clearTimeout(revealAnimationTimer);
            revealAnimationTimer = null;
          }
          if (nextRoundTimer) {
            clearTimeout(nextRoundTimer);
            nextRoundTimer = null;
          }
          if (pendingFairSeeds) {
            abandonFairRound(PARITY_GAME_ID);
            pendingFairSeeds = null;
          }
        },
      };
    },
    {
      name: 'winpeer:parity-game',
      partialize: (s) => ({
        history: s.history,
        demoHistory: s.demoHistory,
        road: s.road,
        periodSeq: s.periodSeq,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const { road, latestSeq } = sanitizeParityRoad(state.road, 1042);
        state.road = road;
        state.periodSeq = Math.max(state.periodSeq ?? 0, latestSeq + 1);
        state.periodId = formatPeriodId(new Date(), state.periodSeq);
        // Always reset default bet amount to $5 on page refresh / reload
        state.betInput = 5;
        state.selectedChip = 5;
      },
    },
  ),
);
