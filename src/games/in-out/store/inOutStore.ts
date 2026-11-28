import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import {
  beginFairRound,
  getPlatform,
  isDemoSession,
} from '../../core';
import type {
  InOutBetKey,
  InOutCard,
  InOutGameStatus,
  InOutHistoryEntry,
  InOutPlayerBet,
  InOutRecentRound,
  InOutResult,
  InOutSide,
} from '../types';
import {
  calculateRoundPayout,
  type DealtStep,
  IN_OUT_MULTIPLIERS,
  simulateInOutRound,
} from '../utils/inOut';
import { IN_OUT_GAME_ID, inOutRoundSnapshot } from '../fair';

const uid = () => Math.random().toString(36).substring(2, 9);
const round2 = (n: number) => Math.round(n * 100) / 100;

export interface InOutStoreState {
  chipValue: number;
  stakes: Partial<Record<InOutBetKey, number>>;
  totalStake: number;
  stakeHistory: Partial<Record<InOutBetKey, number>>[];

  status: InOutGameStatus;

  jokerCard: InOutCard | null;
  dealtSteps: DealtStep[];
  visibleDealtSteps: DealtStep[];
  winningSide: InOutSide | null;
  matchingCard: InOutCard | null;

  lastResult: InOutResult | null;
  recentWinners: InOutRecentRound[];

  history: InOutHistoryEntry[];
  demoHistory: InOutHistoryEntry[];

  liveBets: InOutPlayerBet[];
  onlineCount: number;

  error: string | null;

  // Actions
  setChipValue: (val: number) => void;
  addStake: (key: InOutBetKey) => void;
  selectSide: (side: InOutSide) => void;
  clearBets: () => void;
  doubleBets: () => void;
  undoBet: () => void;
  deal: () => Promise<void>;
  reset: () => void;
}

const INITIAL_NAMES = ['Aarav', 'Priya', 'Kabir', 'Rohan', 'Ananya', 'Vikram', 'Meera', 'Arjun', 'Zara', 'Dev'];

function generateInitialPlayers(): InOutPlayerBet[] {
  return INITIAL_NAMES.map((name, i) => ({
    id: `bot-${i}`,
    name,
    side: Math.random() < 0.5 ? 'in' : 'out',
    amount: [10, 25, 50, 100, 250][Math.floor(Math.random() * 5)],
    currencySymbol: '$',
  }));
}

export const useInOutStore = create<InOutStoreState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        chipValue: 10,
        stakes: {},
        totalStake: 0,
        stakeHistory: [],

        status: 'betting',

        jokerCard: null,
        dealtSteps: [],
        visibleDealtSteps: [],
        winningSide: null,
        matchingCard: null,

        lastResult: null,
        recentWinners: [],

        history: [],
        demoHistory: [],

        liveBets: generateInitialPlayers(),
        onlineCount: 48,

        error: null,

        setChipValue: (val) => {
          const { status, stakes } = get();
          if (status === 'dealing') {
            set({ chipValue: val });
            return;
          }

          const baseReset =
            status === 'settled'
              ? {
                  status: 'betting' as InOutGameStatus,
                  jokerCard: null,
                  dealtSteps: [],
                  visibleDealtSteps: [],
                  winningSide: null,
                  matchingCard: null,
                  lastResult: null,
                }
              : {};

          const nextStakes = { ...stakes };
          // Enforce mutual exclusivity if both somehow existed
          if (nextStakes.in && nextStakes.out) {
            delete nextStakes.out;
          }

          // Update EVERY active stake on the table to the new chip value
          let nextTotal = 0;
          for (const key of Object.keys(nextStakes) as InOutBetKey[]) {
            if ((nextStakes[key] || 0) > 0) {
              nextStakes[key] = val;
              nextTotal += val;
            }
          }

          set({
            ...baseReset,
            chipValue: val,
            stakes: nextStakes,
            totalStake: round2(nextTotal),
            error: null,
          });
        },

        addStake: (key) => {
          const { status, chipValue, stakes, stakeHistory } = get();
          if (status === 'dealing') return;

          const baseReset =
            status === 'settled'
              ? {
                  status: 'betting' as InOutGameStatus,
                  jokerCard: null,
                  dealtSteps: [],
                  visibleDealtSteps: [],
                  winningSide: null,
                  matchingCard: null,
                  lastResult: null,
                }
              : {};

          const nextStakes = status === 'settled' ? {} : { ...stakes };
          if (key === 'in') {
            delete nextStakes.out;
            nextStakes.in = chipValue;
          } else if (key === 'out') {
            delete nextStakes.in;
            nextStakes.out = chipValue;
          } else {
            const current = nextStakes[key] || 0;
            if (current > 0) {
              delete nextStakes[key];
            } else {
              nextStakes[key] = chipValue;
            }
          }

          const nextTotal = round2(
            Object.values(nextStakes).reduce((sum, v) => sum + (v || 0), 0),
          );

          set({
            ...baseReset,
            stakes: nextStakes,
            totalStake: nextTotal,
            stakeHistory: status === 'settled' ? [] : [...stakeHistory, stakes],
            error: null,
          });
        },

        selectSide: (side) => {
          const { status, chipValue, stakes, stakeHistory } = get();
          if (status === 'dealing') return;

          const baseReset =
            status === 'settled'
              ? {
                  status: 'betting' as InOutGameStatus,
                  jokerCard: null,
                  dealtSteps: [],
                  visibleDealtSteps: [],
                  winningSide: null,
                  matchingCard: null,
                  lastResult: null,
                }
              : {};

          const otherSide = side === 'in' ? 'out' : 'in';
          const nextStakes = status === 'settled' ? {} : { ...stakes };
          delete nextStakes[otherSide];

          const current = nextStakes[side] || 0;
          if (current > 0) {
            delete nextStakes[side];
          } else {
            nextStakes[side] = chipValue;
          }

          const nextTotal = round2(
            Object.values(nextStakes).reduce((sum, v) => sum + (v || 0), 0),
          );

          set({
            ...baseReset,
            stakes: nextStakes,
            totalStake: nextTotal,
            stakeHistory: status === 'settled' ? [] : [...stakeHistory, stakes],
            error: null,
          });
        },

        clearBets: () => {
          const { status } = get();
          if (status === 'dealing') return;
          set({
            status: 'betting',
            stakes: {},
            totalStake: 0,
            stakeHistory: [],
            jokerCard: null,
            dealtSteps: [],
            visibleDealtSteps: [],
            winningSide: null,
            matchingCard: null,
            lastResult: null,
            error: null,
          });
        },

        doubleBets: () => {
          const { status, stakes, stakeHistory } = get();
          if (status === 'dealing') return;

          const baseReset =
            status === 'settled'
              ? {
                  status: 'betting' as InOutGameStatus,
                  jokerCard: null,
                  dealtSteps: [],
                  visibleDealtSteps: [],
                  winningSide: null,
                  matchingCard: null,
                  lastResult: null,
                }
              : {};

          const nextStakes: Partial<Record<InOutBetKey, number>> = {};
          let nextTotal = 0;
          for (const [k, v] of Object.entries(stakes)) {
            if (v && v > 0) {
              const d = round2(v * 2);
              nextStakes[k as InOutBetKey] = d;
              nextTotal += d;
            }
          }
          if (nextTotal === 0) return;

          set({
            ...baseReset,
            stakes: nextStakes,
            totalStake: round2(nextTotal),
            stakeHistory: [...stakeHistory, stakes],
            error: null,
          });
        },

        undoBet: () => {
          const { status, stakeHistory } = get();
          if (status === 'dealing' || stakeHistory.length === 0) return;

          const prevStakes = stakeHistory[stakeHistory.length - 1];
          const nextTotal = round2(
            Object.values(prevStakes).reduce((sum, v) => sum + (v || 0), 0),
          );

          set({
            stakes: prevStakes,
            totalStake: nextTotal,
            stakeHistory: stakeHistory.slice(0, -1),
            error: null,
          });
        },

        deal: async () => {
          const { status, totalStake, stakes } = get();
          if (status === 'dealing' || totalStake <= 0) return;

          const balance = getPlatform().wallet.getBalance();
          if (balance < totalStake) {
            set({ error: 'Insufficient balance to place bet.' });
            return;
          }

          const deducted = getPlatform().wallet.deduct(totalStake);
          if (!deducted) {
            set({ error: 'Failed to place bet.' });
            return;
          }

          const roundId = uid();
          const fair = beginFairRound(IN_OUT_GAME_ID);
          const sim = simulateInOutRound(fair.random);

          const { payout, profit, wonBets } = calculateRoundPayout(stakes, sim.details);
          const isWin = profit >= 0;

          const result: InOutResult = {
            kind: isWin ? 'win' : 'loss',
            payout,
            profit,
            totalStake,
            details: sim.details,
          };

          set({
            status: 'dealing',
            error: null,
            lastResult: null,
            jokerCard: sim.jokerCard,
            dealtSteps: sim.steps,
            visibleDealtSteps: [],
            winningSide: null,
            matchingCard: null,
          });

          // Animate cards step by step with smooth spacing
          const totalSteps = sim.steps.length;
          const stepInterval = Math.min(220, Math.max(90, 1800 / totalSteps));

          for (let i = 0; i < totalSteps; i++) {
            await new Promise((r) => setTimeout(r, stepInterval));
            if (get().status !== 'dealing') return;
            set({
              visibleDealtSteps: sim.steps.slice(0, i + 1),
            });
          }

          // Small pause before match celebration
          await new Promise((r) => setTimeout(r, 220));
          if (get().status !== 'dealing') return;

          if (payout > 0) {
            getPlatform().wallet.credit(payout);
          }

          const now = Date.now();
          const recentMultiplier =
            totalStake > 0
              ? round2(payout / totalStake)
              : IN_OUT_MULTIPLIERS[sim.winningSide];

          const recentEntry: InOutRecentRound = {
            id: roundId,
            winner: sim.winningSide,
            multiplier: recentMultiplier,
            isWin,
            jokerCard: sim.jokerCard,
            matchingCard: sim.matchingCard,
            cardCount: sim.totalCardsDealt,
            timestamp: now,
          };

          const targetKeys = Object.keys(stakes).filter((k) => (stakes[k as InOutBetKey] || 0) > 0);
          const targetText =
            targetKeys.length > 0
              ? targetKeys.map((k) => `≥ ${k.toUpperCase()}`).join(', ')
              : `≥ ${IN_OUT_MULTIPLIERS[sim.winningSide]}x`;

          const historyEntry: InOutHistoryEntry = {
            id: roundId,
            time: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            timestamp: now,
            gameId: 'in-out',
            betAmount: totalStake,
            payout,
            profit,
            status: isWin ? 'won' : 'lost',
            multiplier: totalStake > 0 ? round2(payout / totalStake) : 0,
            rolledMultiplier: recentMultiplier,
            target: targetText,
            winner: sim.winningSide,
            joker: `${sim.jokerCard.rank}${sim.jokerCard.suit[0]}`,
            match: `${sim.matchingCard.rank}${sim.matchingCard.suit[0]}`,
            jokerCard: sim.jokerCard,
            matchingCard: sim.matchingCard,
            cardsCount: sim.totalCardsDealt,
            firstCardMatched: sim.details.firstCardMatched,
            rangeWon: sim.details.rangeWon,
            jokerColor: sim.details.jokerColor,
            wonBets: wonBets,
            serverSeedHash: fair.seeds?.serverSeedHash,
            serverSeed: fair.seeds?.serverSeed,
            clientSeed: fair.seeds?.clientSeed,
            nonce: fair.seeds?.nonce,
          };

          inOutRoundSnapshot(historyEntry);

          const isDemo = isDemoSession();
          set((s) => ({
            status: 'settled',
            winningSide: sim.winningSide,
            matchingCard: sim.matchingCard,
            lastResult: result,
            recentWinners: [recentEntry, ...s.recentWinners].slice(0, 30),
            history: isDemo ? s.history : [historyEntry, ...s.history].slice(0, 100),
            demoHistory: isDemo ? [historyEntry, ...s.demoHistory].slice(0, 100) : s.demoHistory,
            liveBets: generateInitialPlayers(),
            onlineCount: Math.min(95, Math.max(35, s.onlineCount + Math.floor(Math.random() * 5 - 2))),
          }));
        },

        reset: () =>
          set({
            status: 'betting',
            stakes: {},
            totalStake: 0,
            stakeHistory: [],
            jokerCard: null,
            dealtSteps: [],
            visibleDealtSteps: [],
            winningSide: null,
            matchingCard: null,
            lastResult: null,
            error: null,
          }),
      }),
      {
        name: 'winpeer-in-out',
        version: 3,
        migrate: (persistedState: any, version: number) => {
          if (version < 3) {
            return {
              chipValue: persistedState?.chipValue ?? 10,
              recentWinners: persistedState?.recentWinners ?? [],
              history: persistedState?.history ?? [],
              demoHistory: persistedState?.demoHistory ?? [],
            };
          }
          return persistedState;
        },
        partialize: (s) => ({
          chipValue: s.chipValue,
          recentWinners: s.recentWinners,
          history: s.history,
          demoHistory: s.demoHistory.slice(0, 100),
        }),
      },
    ),
  ),
);
