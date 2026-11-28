import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  MultiplierPill,
  TwistGameStatus,
  TwistRingLevels,
  TwistRoundResult,
  TwistSymbol,
} from '../types';
import {
  applyTwistSymbol,
  calculateTwistMultiplier,
  getLatestRingStep,
  getRingMultiplier,
  rollDeterministicSpin,
} from '../utils/twist';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  activeLocalServerSeedFor,
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  markFairRoundActive,
} from '../../core/fair';
import {
  cashOutTwistBet,
  fetchActiveTwistGame,
  fetchProfitLoss,
  fetchTwistHistory,
  playTwistBet,
  resetTwistGame,
  type TwistRoundResponseData,
  type TwistUserStats,
} from '../api';
import {
  buildTwistRound,
  createMultiplierPill,
  extractErrorMessage,
  round2,
  toNumber,
  unwrapData,
} from './twistMappers';

export const TWIST_GAME_ID = 'twist';
export const TWIST_GAME_NAME = 'Twist';

const HISTORY_SIZE = 50;
const HYDRATE_COOLDOWN_MS = 2000;
const WHEEL_SPIN_DURATION_MS = 650;



export interface TwistCashoutBanner {
  show: boolean;
  type: 'latest' | 'all';
  amount: number;
  multiplier: number;
  label: string;
}

export interface TwistToastResult {
  id: string;
  tone: 'win' | 'loss' | 'gold';
  label: string;
  amount: number;
  multiplier: number;
}

export interface TwistState {
  betInput: number;
  currentBet: number;
  status: TwistGameStatus;
  levels: TwistRingLevels;
  currentSymbol: TwistSymbol | null;
  targetSymbol: TwistSymbol | null;
  spinSequence: number;
  currentMultiplier: number;
  latestMultiplier: number;
  latestWinAmount: number;
  accumulatedPayout: number;
  totalProfit: number;
  spinsCount: number;
  symbolHistory: TwistSymbol[];
  pills: MultiplierPill[];
  lastResult: TwistRoundResult | null;
  history: TwistRoundResult[];
  demoHistory: TwistRoundResult[];
  userStats: TwistUserStats | null;
  cashoutBanner: TwistCashoutBanner | null;
  toastResult: TwistToastResult | null;
  activeDemoSeeds: {
    serverSeed: string;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
  } | null;
  historyRevision: number;
  isFetchingStats: boolean;
  isRequesting: boolean;
  isHydrating: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  placeBet: () => Promise<void>;
  cashOutLatest: () => Promise<void>;
  cashOutAll: () => Promise<void>;
  dismissCashoutBanner: () => void;
  dismissToast: () => void;
  fetchHistoryPage: (
    pageIndex: number,
    force?: boolean
  ) => Promise<{ items: TwistRoundResult[]; totalPages: number } | null>;
  fetchUserStats: () => Promise<void>;
  hydrate: (force?: boolean) => Promise<void>;
  clearError: () => void;
  reset: () => void;
  resetGame: () => Promise<void>;
  clearDemoSession: () => void;
}



const activeHistoryRequests = new Map<
  number,
  Promise<{ items: TwistRoundResult[]; totalPages: number } | null>
>();

let activeHydratePromise: Promise<void> | null = null;
let lastHydrateTime = 0;

export const useTwistStore = create<TwistState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 5,
        currentBet: 5,
        status: 'idle',
        levels: { emerald: 0, amber: 0, amethyst: 0 },
        currentSymbol: 'emerald',
        targetSymbol: null,
        spinSequence: 0,
        currentMultiplier: 0,
        latestMultiplier: 0,
        latestWinAmount: 0,
        accumulatedPayout: 0,
        totalProfit: 0,
        spinsCount: 0,
        symbolHistory: [],
        pills: [],
        lastResult: null,
        history: [],
        demoHistory: [],
        userStats: null,
        cashoutBanner: null,
        toastResult: null,
        activeDemoSeeds: null,
        historyRevision: 0,
        isFetchingStats: false,
        isRequesting: false,
        isHydrating: false,
        error: null,

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
        clearError: () => set({ error: null }),
        clearDemoSession: () => set({ demoHistory: [], activeDemoSeeds: null }),
        dismissCashoutBanner: () => set({ cashoutBanner: null }),
        dismissToast: () => set({ toastResult: null }),

        reset: () =>
          set((s) => ({
            status: 'idle',
            levels: { emerald: 0, amber: 0, amethyst: 0 },
            currentSymbol: 'emerald',
            targetSymbol: null,
            spinSequence: 0,
            currentMultiplier: 0,
            latestWinAmount: 0,
            accumulatedPayout: 0,
            totalProfit: 0,
            spinsCount: 0,
            symbolHistory: [],
            lastResult: null,
            cashoutBanner: null,
            toastResult: null,
            historyRevision: s.historyRevision + 1,
            error: null,
          })),

        fetchHistoryPage: async (pageIndex: number, force = false) => {
          if (isDemoSession()) return null;
          if (force) {
            activeHistoryRequests.delete(pageIndex);
          } else if (activeHistoryRequests.has(pageIndex)) {
            return activeHistoryRequests.get(pageIndex)!;
          }

          const promise = (async () => {
            try {
              const res = await fetchTwistHistory({ page: pageIndex + 1, limit: 10 });
              const envelope = unwrapData<any>(res);
              if (!envelope?.items || !Array.isArray(envelope.items)) return null;

              const items: TwistRoundResult[] = envelope.items.map((it: any) =>
                buildTwistRound({
                  id: it.id,
                  gameId: TWIST_GAME_ID,
                  gameName: TWIST_GAME_NAME,
                  bet: toNumber(it.bet),
                  symbol: it.symbol || (Array.isArray(it.symbolHistory) && it.symbolHistory.length > 0 ? it.symbolHistory[it.symbolHistory.length - 1] : undefined),
                  hitMultiplier: it.hitMultiplier !== undefined ? toNumber(it.hitMultiplier) : toNumber(it.multiplier),
                  cashoutMultiplier: toNumber(it.multiplier),
                  removedMultiplier: it.removedMultiplier !== undefined ? toNumber(it.removedMultiplier) : undefined,
                  payout: toNumber(it.payout),
                  outcome: it.outcome === 'win' ? 'win' : 'loss',
                  spinsCount: toNumber(it.spinsCount),
                  symbolHistory: Array.isArray(it.symbolHistory) ? it.symbolHistory : [],
                  finalLevels: it.levels || { emerald: 0, amber: 0, amethyst: 0 },
                  timestamp: it.completedAt
                    ? new Date(it.completedAt).getTime()
                    : it.createdAt
                      ? new Date(it.createdAt).getTime()
                      : Date.now(),
                  status: it.status || (it.completedAt ? 'settled' : 'active'),
                  serverSeed: it.serverSeed,
                  serverSeedHash: it.serverSeedHash,
                  clientSeed: it.clientSeed,
                  nonce: it.nonce,
                })
              );

              const totalPages = envelope.pagination?.totalPages ?? 1;

              if (pageIndex === 0) {
                set({ history: items, lastResult: items[0] ?? null });
              }

              return { items, totalPages };
            } catch (err) {
              console.error('[Twist] fetchHistoryPage error:', err);
              return null;
            } finally {
              activeHistoryRequests.delete(pageIndex);
            }
          })();

          activeHistoryRequests.set(pageIndex, promise);
          return promise;
        },

        fetchUserStats: async () => {
          if (isDemoSession()) return;
          if (get().isFetchingStats) return;

          try {
            set({ isFetchingStats: true });
            const res = await fetchProfitLoss();
            const stats = unwrapData<TwistUserStats>(res);
            if (stats && stats.timeframe) {
              set({ userStats: stats });
            }
          } catch (err) {
            console.error('[Twist] fetchUserStats error:', err);
          } finally {
            set({ isFetchingStats: false });
          }
        },

        hydrate: async (force = false) => {
          if (isDemoSession()) return;
          const now = Date.now();
          if (!force && now - lastHydrateTime < HYDRATE_COOLDOWN_MS) {
            return;
          }
          if (activeHydratePromise) {
            return activeHydratePromise;
          }

          lastHydrateTime = now;
          set({ isHydrating: true });

          activeHydratePromise = (async () => {
            try {
              const res = await fetchActiveTwistGame();
              const active = unwrapData<TwistRoundResponseData>(res);
              if (active && active.status === 'active') {
                beginServerFairRound(TWIST_GAME_ID, active.roundId);
                const activeLevels = active.levels || { emerald: 0, amber: 0, amethyst: 0 };
                const currentMult = toNumber(active.currentMultiplier);
                const activeBet = toNumber(active.betAmount) > 0 ? toNumber(active.betAmount) : 5;
                const totalBoardPayout = toNumber(active.accumulatedPayout) > 0
                  ? toNumber(active.accumulatedPayout)
                  : round2(activeBet * currentMult);
                const { stepMultiplier } = getLatestRingStep(activeLevels, active.currentSymbol);
                const latestStepPayout = toNumber(active.latestWinAmount) > 0
                  ? toNumber(active.latestWinAmount)
                  : round2(activeBet * stepMultiplier);

                set({
                  status: 'active',
                  currentBet: activeBet,
                  levels: activeLevels,
                  currentSymbol: active.currentSymbol,
                  currentMultiplier: currentMult,
                  latestMultiplier: stepMultiplier,
                  latestWinAmount: latestStepPayout,
                  accumulatedPayout: totalBoardPayout,
                  totalProfit: round2(totalBoardPayout - activeBet),
                  spinsCount: toNumber(active.spinsCount),
                  symbolHistory: Array.isArray(active.symbolHistory) ? active.symbolHistory : [],
                });
              } else if (get().status === 'active') {
                set({ status: 'idle' });
              }
            } catch (err) {
              console.warn('[Twist] hydrate notice:', err);
            } finally {
              set({ isHydrating: false });
              activeHydratePromise = null;
            }
          })();

          return activeHydratePromise;
        },

        placeBet: async () => {
          const {
            status,
            isRequesting,
            betInput,
            levels: currentLevels,
            spinsCount: currentSpins,
            symbolHistory: currentHistory,
            pills,
            demoHistory,
            currentMultiplier: prevMultiplierDemo,
          } = get();

          if (isRequesting || status === 'spinning' || status === 'cashing_out') return;

          const isDemo = isDemoSession();
          const activeBet = betInput === 0 ? 10 : betInput;

          // =========================================================
          // 1. Client Demo Session Mode
          // =========================================================
          if (isDemo) {
            // Deduct demo bet on EVERY bet click
            const ok = getPlatform().wallet.deduct(activeBet);
            if (!ok) {
              set({ error: 'Insufficient demo balance' });
              return;
            }
            syncUserBalance(undefined);

            const betId = uid();
            let seeds = get().activeDemoSeeds;
            if (!seeds || currentSpins === 0 || status !== 'active') {
              const fair = beginFairRound(TWIST_GAME_ID);
              const serverSeed = activeLocalServerSeedFor(fair.seeds.serverSeedHash) || fair.seeds.serverSeed || '';
              seeds = {
                serverSeed,
                serverSeedHash: fair.seeds.serverSeedHash,
                clientSeed: fair.seeds.clientSeed,
                nonce: fair.seeds.nonce,
              };
              set({ activeDemoSeeds: seeds });
            }

            const nextSpins = currentSpins + 1;
            const roll = rollDeterministicSpin(seeds.serverSeed, seeds.clientSeed, seeds.nonce, nextSpins);

            set((state) => ({
              cashoutBanner: null,
              toastResult: null,
              status: 'spinning',
              targetSymbol: roll.symbol,
              spinSequence: state.spinSequence + 1,
              error: null,
              currentBet: activeBet,
              lastResult: null,
              historyRevision: state.historyRevision + 1,
            }));

            await new Promise((resolve) => setTimeout(resolve, WHEEL_SPIN_DURATION_MS));

            const { next, isBust, isBonus, hitMultiplier } = applyTwistSymbol(currentLevels, roll.symbol);
            const nextHistory = [...currentHistory, roll.symbol];
            const newMultiplier = calculateTwistMultiplier(next);

            let rollLabel = '0.00x';
            let rollTone: 'win' | 'loss' | 'neutral' | 'gold' = 'neutral';
            let rollIsWin = false;

            if (isBust || roll.symbol === 'dark_gem') {
              // Calculate how much multiplier was removed by the skull
              const removedMult = round2(prevMultiplierDemo - newMultiplier);
              rollLabel = removedMult > 0 ? `-${removedMult.toFixed(2)}x` : '0.00x';
              rollTone = 'loss';
              rollIsWin = false;
            } else if (roll.symbol === 'neutral') {
              rollLabel = '0.00x';
              rollTone = 'neutral';
              rollIsWin = false;
            } else if (hitMultiplier > 0) {
              rollLabel = `${hitMultiplier.toFixed(2)}x`;
              rollTone = hitMultiplier >= 10 ? 'gold' : 'win';
              rollIsWin = true;
            } else {
              rollLabel = '0.00x';
              rollTone = 'neutral';
              rollIsWin = false;
            }

            const newPills: MultiplierPill[] = [
              ...pills.slice(-9),
              createMultiplierPill(rollLabel, rollIsWin, rollTone),
            ];

            // Case: Bust
            if (isBust) {
              clearFairRoundsFor(TWIST_GAME_ID);
              // Settle all prior active bets as loss (preserving hit multiplier)
              const updatedDemoHistory = demoHistory.map((r) =>
                r.status === 'active'
                  ? { ...r, status: 'settled' as const, outcome: 'loss' as const, payout: 0, profit: -r.bet }
                  : r
              );

              const newBetResult = buildTwistRound({
                id: betId,
                gameId: TWIST_GAME_ID,
                gameName: TWIST_GAME_NAME,
                bet: activeBet,
                symbol: roll.symbol,
                hitMultiplier: hitMultiplier,
                cashoutMultiplier: hitMultiplier,
                progressMultiplier: 0,
                removedMultiplier: round2(prevMultiplierDemo),
                payout: 0,
                outcome: 'loss',
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                finalLevels: next,
                timestamp: Date.now(),
                status: 'settled',
                serverSeed: seeds.serverSeed,
                serverSeedHash: seeds.serverSeedHash,
                clientSeed: seeds.clientSeed,
                nonce: seeds.nonce,
              });

              set({
                status: 'settled',
                activeDemoSeeds: null,
                levels: next,
                currentSymbol: roll.symbol,
                targetSymbol: null,
                currentMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: 0,
                totalProfit: -activeBet,
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                pills: newPills,
                lastResult: newBetResult,
                toastResult: {
                  id: betId,
                  tone: 'loss',
                  label: 'Busted!',
                  amount: activeBet,
                  multiplier: 0,
                },
                demoHistory: [newBetResult, ...updatedDemoHistory.slice(0, HISTORY_SIZE - 1)],
              });
              return;
            }

            // Case: Skull Penalty (Partial - not total bust)
            if (roll.symbol === 'dark_gem') {
              const removedIndices = new Set<number>();
              if (currentLevels.emerald > 0) {
                const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'emerald');
                if (idx !== -1) removedIndices.add(idx);
              }
              if (currentLevels.amber > 0) {
                const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'amber');
                if (idx !== -1) removedIndices.add(idx);
              }
              if (currentLevels.amethyst > 0) {
                const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'amethyst');
                if (idx !== -1) removedIndices.add(idx);
              }

              const updatedDemoHistory = demoHistory.map((r, idx) =>
                removedIndices.has(idx)
                  ? { ...r, status: 'settled' as const, outcome: 'loss' as const, multiplier: 0, cashoutMultiplier: 0, payout: 0, profit: -r.bet }
                  : r
              );

              const skullBetRecord = buildTwistRound({
                id: betId,
                gameId: TWIST_GAME_ID,
                gameName: TWIST_GAME_NAME,
                bet: activeBet,
                symbol: 'dark_gem',
                hitMultiplier: 0,
                cashoutMultiplier: 0,
                progressMultiplier: newMultiplier,
                removedMultiplier: round2(prevMultiplierDemo - newMultiplier),
                payout: 0,
                outcome: 'loss',
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                finalLevels: next,
                timestamp: Date.now(),
                status: 'settled',
                serverSeed: seeds.serverSeed,
                serverSeedHash: seeds.serverSeedHash,
                clientSeed: seeds.clientSeed,
                nonce: seeds.nonce,
              });

              set({
                status: 'active',
                levels: next,
                currentSymbol: 'dark_gem',
                targetSymbol: null,
                currentMultiplier: newMultiplier,
                latestMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: round2(activeBet * newMultiplier),
                totalProfit: round2(activeBet * newMultiplier - activeBet),
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                pills: newPills,
                lastResult: skullBetRecord,
                demoHistory: [skullBetRecord, ...updatedDemoHistory.slice(0, HISTORY_SIZE - 1)],
              });
              return;
            }

            // Case: Jackpot Bonus
            if (isBonus) {
              clearFairRoundsFor(TWIST_GAME_ID);
              let totalBonusPayout = round2(activeBet * newMultiplier);

              const updatedDemoHistory = demoHistory.map((r) => {
                if (r.status === 'active') {
                  const p = round2(r.bet * newMultiplier);
                  totalBonusPayout += p;
                  return {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'win' as const,
                    cashoutMultiplier: newMultiplier,
                    payout: p,
                    profit: round2(p - r.bet),
                  };
                }
                return r;
              });

              getPlatform().wallet.credit(totalBonusPayout);
              syncUserBalance(undefined);

              const newBetResult = buildTwistRound({
                id: betId,
                gameId: TWIST_GAME_ID,
                gameName: TWIST_GAME_NAME,
                bet: activeBet,
                cashoutMultiplier: newMultiplier,
                payout: round2(activeBet * newMultiplier),
                outcome: 'win',
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                finalLevels: next,
                timestamp: Date.now(),
                status: 'settled',
                serverSeed: seeds.serverSeed,
                serverSeedHash: seeds.serverSeedHash,
                clientSeed: seeds.clientSeed,
                nonce: seeds.nonce,
              });

              set({
                status: 'settled',
                activeDemoSeeds: null,
                levels: next,
                currentSymbol: roll.symbol,
                targetSymbol: null,
                currentMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: 0,
                totalProfit: round2(totalBonusPayout - activeBet),
                spinsCount: nextSpins,
                symbolHistory: nextHistory,
                pills: newPills,
                lastResult: newBetResult,
                toastResult: {
                  id: betId,
                  tone: 'gold',
                  label: 'JACKPOT BONUS',
                  amount: totalBonusPayout,
                  multiplier: newMultiplier,
                },
                demoHistory: [newBetResult, ...updatedDemoHistory.slice(0, HISTORY_SIZE - 1)],
              });
              return;
            }

            // Case: Active progression
            const isGem = roll.symbol === 'emerald' || roll.symbol === 'amber' || roll.symbol === 'amethyst';
            const betHitMultiplier = isGem ? hitMultiplier : 0;
            const thisBetPayout = round2(activeBet * betHitMultiplier);
            const totalBoardPayout = round2(activeBet * newMultiplier);

            const newDemoRecord = buildTwistRound({
              id: betId,
              gameId: TWIST_GAME_ID,
              gameName: TWIST_GAME_NAME,
              bet: activeBet,
              symbol: roll.symbol,
              hitMultiplier: betHitMultiplier,
              cashoutMultiplier: betHitMultiplier,
              progressMultiplier: newMultiplier,
              payout: thisBetPayout,
              outcome: 'win',
              spinsCount: nextSpins,
              symbolHistory: nextHistory,
              finalLevels: next,
              timestamp: Date.now(),
              status: 'active',
              serverSeed: seeds.serverSeed,
              serverSeedHash: seeds.serverSeedHash,
              clientSeed: seeds.clientSeed,
              nonce: seeds.nonce,
            });

            set({
              status: 'active',
              levels: next,
              currentSymbol: roll.symbol,
              targetSymbol: null,
              currentMultiplier: newMultiplier,
              latestMultiplier: betHitMultiplier,
              latestWinAmount: thisBetPayout > 0 ? thisBetPayout : totalBoardPayout,
              accumulatedPayout: totalBoardPayout,
              totalProfit: round2(totalBoardPayout - activeBet),
              spinsCount: nextSpins,
              symbolHistory: nextHistory,
              pills: newPills,
              demoHistory: [newDemoRecord, ...demoHistory.slice(0, HISTORY_SIZE - 1)],
            });
            return;
          }

          // =========================================================
          // 2. Real Server Authenticated Mode
          // =========================================================
          set({ isRequesting: true, error: null });

          // Snapshot current multiplier BEFORE spin (for skull negative pill calculation)
          const prevMultiplierServer = get().currentMultiplier;

          try {
            const payload = { betAmount: activeBet };
            const res = await playTwistBet(payload);
            const data = unwrapData<TwistRoundResponseData>(res);

            if (!data || !data.roundId) {
              throw new Error(extractErrorMessage(res, 'Failed to place bet'));
            }

            // Sync user balance directly from authoritative server response
            if (data.wallet?.balance !== undefined) {
              syncUserBalance(data.wallet.balance);
            } else {
              getPlatform().wallet.deduct(data.betAmount);
              syncUserBalance(undefined);
            }

            set((state) => ({
              cashoutBanner: null,
              toastResult: null,
              status: 'spinning',
              targetSymbol: data.currentSymbol,
              spinSequence: state.spinSequence + 1,
              currentBet: toNumber(data.betAmount),
              lastResult: null,
              isRequesting: false,
              historyRevision: state.historyRevision + 1,
            }));

            // Wheel rotation animation duration
            await new Promise((resolve) => setTimeout(resolve, WHEEL_SPIN_DURATION_MS));

            const isGem = data.currentSymbol === 'emerald' || data.currentSymbol === 'amber' || data.currentSymbol === 'amethyst';
            const hitMult = isGem
              ? (toNumber(data.hitMultiplier) > 0 ? toNumber(data.hitMultiplier) : toNumber(data.multiplier))
              : 0;
            let rollLabel = '0.00x';
            let rollTone: 'win' | 'loss' | 'neutral' | 'gold' = 'neutral';
            let rollIsWin = false;

            if (data.status === 'settled' && data.outcome === 'loss' && data.currentSymbol !== 'dark_gem') {
              rollLabel = '0.00x';
              rollTone = 'loss';
              rollIsWin = false;
            } else if (data.currentSymbol === 'dark_gem') {
              // Show negative multiplier = how much was removed by skull
              const serverRemoved = toNumber(data.removedMultiplier);
              const newMultAfterSkull = toNumber(data.currentMultiplier);
              const calcRemoved = round2(prevMultiplierServer - newMultAfterSkull);
              const removedMult = serverRemoved > 0 ? serverRemoved : calcRemoved;
              rollLabel = removedMult > 0 ? `-${removedMult.toFixed(2)}x` : '0.00x';
              rollTone = 'loss';
              rollIsWin = false;
            } else if (data.currentSymbol === 'neutral') {
              rollLabel = '0.00x';
              rollTone = 'neutral';
              rollIsWin = false;
            } else if (hitMult > 0) {
              rollLabel = `${hitMult.toFixed(2)}x`;
              rollTone = hitMult >= 10 ? 'gold' : 'win';
              rollIsWin = true;
            } else {
              rollLabel = '0.00x';
              rollTone = 'neutral';
            }

            const newPills: MultiplierPill[] = [
              ...pills.slice(-9),
              createMultiplierPill(rollLabel, rollIsWin, rollTone),
            ];

            const betHitMult = hitMult;
            const newBetRecord = buildTwistRound({
              id: data.roundId,
              gameId: TWIST_GAME_ID,
              gameName: TWIST_GAME_NAME,
              bet: toNumber(data.betAmount),
              symbol: (data.currentSymbol as any) ?? undefined,
              hitMultiplier: betHitMult,
              cashoutMultiplier: betHitMult,
              progressMultiplier: toNumber(data.currentMultiplier),
              // For skull rounds: store how much multiplier was removed
              removedMultiplier: data.currentSymbol === 'dark_gem'
                ? toNumber(data.removedMultiplier) > 0
                  ? toNumber(data.removedMultiplier)
                  : round2(prevMultiplierServer - toNumber(data.currentMultiplier)) > 0
                    ? round2(prevMultiplierServer - toNumber(data.currentMultiplier))
                    : 0
                : undefined,
              payout: toNumber(data.payoutAmount),
              outcome: data.outcome === 'win' ? 'win' : 'loss',
              spinsCount: toNumber(data.spinsCount),
              symbolHistory: Array.isArray(data.symbolHistory) ? data.symbolHistory : [],
              finalLevels: data.levels || { emerald: 0, amber: 0, amethyst: 0 },
              timestamp: data.completedAt ? new Date(data.completedAt).getTime() : Date.now(),
              status: data.status,
              serverSeed: data.serverSeed ?? undefined,
              serverSeedHash: data.serverSeedHash,
              clientSeed: data.clientSeed,
              nonce: data.nonce,
            });

            if (data.status === 'settled') {
              clearFairRoundsFor(TWIST_GAME_ID);
              if (data.wallet?.balance !== undefined) {
                syncUserBalance(data.wallet.balance);
              }

              // Settle prior active bets (preserving hit multiplier)
              const updatedHistory = (get().history || []).map((r) =>
                r.status === 'active'
                  ? {
                      ...r,
                      status: 'settled' as const,
                      outcome: data.outcome === 'win' ? ('win' as const) : ('loss' as const),
                      payout: data.outcome === 'win' ? round2(r.bet * data.currentMultiplier) : 0,
                      profit: data.outcome === 'win' ? round2(r.bet * data.currentMultiplier - r.bet) : -r.bet,
                    }
                  : r
              );

              set({
                status: 'settled',
                levels: data.levels || { emerald: 0, amber: 0, amethyst: 0 },
                currentSymbol: data.currentSymbol,
                targetSymbol: null,
                currentMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: 0,
                totalProfit: toNumber(data.profitAmount),
                spinsCount: toNumber(data.spinsCount),
                symbolHistory: Array.isArray(data.symbolHistory) ? data.symbolHistory : [],
                pills: newPills,
                lastResult: newBetRecord,
                toastResult: {
                  id: data.roundId || uid(),
                  tone: data.outcome === 'win' ? (toNumber(data.multiplier) >= 10 ? 'gold' : 'win') : 'loss',
                  label: data.outcome === 'win' ? 'Cashed Out' : 'Busted!',
                  amount: data.outcome === 'win' ? toNumber(data.payoutAmount) : toNumber(data.betAmount),
                  multiplier: data.outcome === 'win' ? (toNumber(data.multiplier) || 1) : 0,
                },
                history: [newBetRecord, ...updatedHistory.slice(0, HISTORY_SIZE - 1)],
              });
              return;
            }

            // Case: Active round (preserve individual bet history)
            markFairRoundActive(TWIST_GAME_ID, data.roundId);
            const totalBoardPayout = toNumber(data.accumulatedPayout) > 0 ? toNumber(data.accumulatedPayout) : round2(toNumber(data.betAmount) * toNumber(data.currentMultiplier));

            set({
              status: 'active',
              levels: data.levels || { emerald: 0, amber: 0, amethyst: 0 },
              currentSymbol: data.currentSymbol,
              targetSymbol: null,
              currentMultiplier: toNumber(data.currentMultiplier),
              latestMultiplier: betHitMult,
              latestWinAmount: toNumber(data.latestWinAmount) > 0 ? toNumber(data.latestWinAmount) : totalBoardPayout,
              accumulatedPayout: totalBoardPayout,
              totalProfit: toNumber(data.totalProfit),
              spinsCount: toNumber(data.spinsCount),
              symbolHistory: Array.isArray(data.symbolHistory) ? data.symbolHistory : [],
              pills: newPills,
              history: [newBetRecord, ...(get().history || []).slice(0, HISTORY_SIZE - 1)],
            });

            if (data.currentSymbol === 'dark_gem') {
              get().fetchHistoryPage(0, true).catch(() => {});
            }
          } catch (err: any) {
            syncUserBalance(undefined);
            set({
              status: 'idle',
              error: extractErrorMessage(err, 'Failed to place bet'),
              isRequesting: false,
            });
          }
        },
        cashOutLatest: async () => {
          const { status, levels, isRequesting, demoHistory } = get();
          if (status !== 'active' || isRequesting) return;

          const isDemo = isDemoSession();

          // Calculate top step multiplier across all active rings
          const emStep = levels.emerald > 0 ? getRingMultiplier('emerald', levels.emerald) - getRingMultiplier('emerald', levels.emerald - 1) : 0;
          const amStep = levels.amber > 0 ? getRingMultiplier('amber', levels.amber) - getRingMultiplier('amber', levels.amber - 1) : 0;
          const pmStep = levels.amethyst > 0 ? getRingMultiplier('amethyst', levels.amethyst) - getRingMultiplier('amethyst', levels.amethyst - 1) : 0;
          const latestStepMultiplier = round2(emStep + amStep + pmStep);

          const nextLevels: TwistRingLevels = {
            emerald: Math.max(0, levels.emerald - 1),
            amber: Math.max(0, levels.amber - 1),
            amethyst: Math.max(0, levels.amethyst - 1),
          };
          const newMultiplier = calculateTwistMultiplier(nextLevels);
          const allCleared = newMultiplier === 0 || (nextLevels.emerald === 0 && nextLevels.amber === 0 && nextLevels.amethyst === 0);

          if (isDemo) {
            const targetIndices = new Set<number>();
            if (levels.emerald > 0) {
              const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'emerald');
              if (idx !== -1) targetIndices.add(idx);
            }
            if (levels.amber > 0) {
              const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'amber');
              if (idx !== -1) targetIndices.add(idx);
            }
            if (levels.amethyst > 0) {
              const idx = demoHistory.findIndex((r) => r.status === 'active' && r.symbol === 'amethyst');
              if (idx !== -1) targetIndices.add(idx);
            }

            if (targetIndices.size === 0) {
              const idx = demoHistory.findIndex((r) => r.status === 'active' && (r.hitMultiplier ?? 0) > 0);
              if (idx !== -1) targetIndices.add(idx);
            }

            let totalPayout = 0;
            const updatedDemoHistory = demoHistory.map((r, idx) => {
              if (targetIndices.has(idx)) {
                const wonMult = r.hitMultiplier && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0);
                const p = round2(r.bet * wonMult);
                totalPayout += p;
                return {
                  ...r,
                  status: 'settled' as const,
                  outcome: 'win' as const,
                  multiplier: wonMult,
                  cashoutMultiplier: wonMult,
                  payout: p,
                  profit: round2(p - r.bet),
                  finalLevels: r.finalLevels,
                };
              }
              if (allCleared && r.status === 'active') {
                return {
                  ...r,
                  status: 'settled' as const,
                  outcome: 'loss' as const,
                  multiplier: 0,
                  cashoutMultiplier: 0,
                  payout: 0,
                  profit: -r.bet,
                  finalLevels: r.finalLevels,
                };
              }
              return r;
            });

            totalPayout = round2(totalPayout);
            getPlatform().wallet.credit(totalPayout);
            syncUserBalance(undefined);

            const activeBet = get().currentBet > 0 ? get().currentBet : (get().betInput > 0 ? get().betInput : 5);
            const demoWonMult = activeBet > 0 ? round2(totalPayout / activeBet) : 0;

            if (allCleared) {
              clearFairRoundsFor(TWIST_GAME_ID);
              set({
                status: 'settled',
                activeDemoSeeds: null,
                levels: { emerald: 0, amber: 0, amethyst: 0 },
                currentMultiplier: 0,
                latestMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: 0,
                totalProfit: round2(totalPayout - activeBet),
                lastResult: updatedDemoHistory[0] ?? null,
                demoHistory: updatedDemoHistory,
                toastResult: {
                  id: uid(),
                  tone: demoWonMult >= 10 ? 'gold' : 'win',
                  label: 'Cashed Out',
                  amount: totalPayout,
                  multiplier: demoWonMult,
                },
                historyRevision: get().historyRevision + 1,
              });
              return;
            }

            const nextBoardPayout = round2(activeBet * newMultiplier);
            set({
              levels: nextLevels,
              currentMultiplier: newMultiplier,
              latestMultiplier: latestStepMultiplier,
              latestWinAmount: 0,
              accumulatedPayout: nextBoardPayout,
              totalProfit: round2(nextBoardPayout - activeBet),
              lastResult: updatedDemoHistory[0] ?? null,
              demoHistory: updatedDemoHistory,
              toastResult: {
                id: uid(),
                tone: demoWonMult >= 10 ? 'gold' : 'win',
                label: 'Cashed Out',
                amount: totalPayout,
                multiplier: demoWonMult,
              },
              historyRevision: get().historyRevision + 1,
            });
            return;
          }

          // Server authenticated mode
          set({ isRequesting: true, error: null });
          try {
            const res = await cashOutTwistBet({ type: 'latest' });
            const data = unwrapData<TwistRoundResponseData>(res);
            if (data) {
              if (data.wallet?.balance !== undefined) {
                syncUserBalance(data.wallet.balance);
              }

              const nextLevels = data.levels || { emerald: 0, amber: 0, amethyst: 0 };
              const newMultiplier = toNumber(data.currentMultiplier);
              const allCleared = newMultiplier === 0 || (nextLevels.emerald === 0 && nextLevels.amber === 0 && nextLevels.amethyst === 0);
              const betAmt = toNumber(data.betAmount) || get().currentBet || 5;

              // Identify the target winning bets in local history to settle immediately
              const targetIndices = new Set<number>();
              if (levels.emerald > 0) {
                const idx = (get().history || []).findIndex((r) => r.status === 'active' && r.symbol === 'emerald');
                if (idx !== -1) targetIndices.add(idx);
              }
              if (levels.amber > 0) {
                const idx = (get().history || []).findIndex((r) => r.status === 'active' && r.symbol === 'amber');
                if (idx !== -1) targetIndices.add(idx);
              }
              if (levels.amethyst > 0) {
                const idx = (get().history || []).findIndex((r) => r.status === 'active' && r.symbol === 'amethyst');
                if (idx !== -1) targetIndices.add(idx);
              }

              const updatedHistory = (get().history || []).map((r, idx) => {
                if (targetIndices.has(idx)) {
                  const wonMult = r.hitMultiplier && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0);
                  const p = round2(r.bet * wonMult);
                  return {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'win' as const,
                    multiplier: wonMult,
                    cashoutMultiplier: wonMult,
                    payout: p,
                    profit: round2(p - r.bet),
                    finalLevels: r.finalLevels || nextLevels,
                  };
                }
                if (allCleared && r.status === 'active') {
                  return {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'loss' as const,
                    multiplier: 0,
                    cashoutMultiplier: 0,
                    payout: 0,
                    profit: -r.bet,
                    finalLevels: r.finalLevels || nextLevels,
                  };
                }
                return r;
              });

              const cashedOutPayout = toNumber(data.payoutAmount);
              const cashedOutMult = toNumber(data.multiplier) || (betAmt > 0 ? round2(cashedOutPayout / betAmt) : 0);

              if (allCleared) {
                clearFairRoundsFor(TWIST_GAME_ID);
                set({
                  status: 'settled',
                  levels: { emerald: 0, amber: 0, amethyst: 0 },
                  currentMultiplier: 0,
                  latestMultiplier: 0,
                  latestWinAmount: 0,
                  accumulatedPayout: 0,
                  totalProfit: toNumber(data.totalProfit),
                  history: updatedHistory,
                  lastResult: updatedHistory[0] ?? null,
                  toastResult: {
                    id: data.roundId || uid(),
                    tone: cashedOutMult >= 10 ? 'gold' : 'win',
                    label: 'Cashed Out',
                    amount: cashedOutPayout,
                    multiplier: cashedOutMult,
                  },
                  historyRevision: get().historyRevision + 1,
                });
              } else {
                const nextBoardPayout = round2(betAmt * newMultiplier);
                set({
                  status: 'active',
                  levels: nextLevels,
                  currentMultiplier: newMultiplier,
                  latestMultiplier: newMultiplier,
                  latestWinAmount: nextBoardPayout,
                  accumulatedPayout: nextBoardPayout,
                  totalProfit: round2(nextBoardPayout - betAmt),
                  history: updatedHistory,
                  lastResult: updatedHistory[0] ?? null,
                  toastResult: {
                    id: data.roundId || uid(),
                    tone: cashedOutMult >= 10 ? 'gold' : 'win',
                    label: 'Cashed Out',
                    amount: cashedOutPayout,
                    multiplier: cashedOutMult,
                  },
                  historyRevision: get().historyRevision + 1,
                });
              }

              // Real-time server sync
              await get().fetchHistoryPage(0, true);
              await get().fetchUserStats();
            }
          } catch (err: any) {
            console.error('[Twist] cashOutLatest error:', err);
            set({ error: extractErrorMessage(err, 'Cash out latest failed') });
          } finally {
            set({ isRequesting: false });
          }
        },

        cashOutAll: async () => {
          const { status, isRequesting, demoHistory } = get();
          if (status !== 'active' || isRequesting) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            set({ status: 'cashing_out' });
            clearFairRoundsFor(TWIST_GAME_ID);
            let totalPayout = 0;
            const finalBoardLevels = { ...get().levels };
            const finalSpinsCount = get().spinsCount;
            const finalSymbolHistory = [...get().symbolHistory];
            const updatedDemoHistory = demoHistory.map((r) => {
              if (r.status === 'active') {
                const wonMult = r.hitMultiplier && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0);
                if (wonMult > 0) {
                  const p = round2(r.bet * wonMult);
                  totalPayout += p;
                  return {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'win' as const,
                    multiplier: wonMult,
                    cashoutMultiplier: wonMult,
                    payout: p,
                    profit: round2(p - r.bet),
                    finalLevels: finalBoardLevels,
                    spinsCount: finalSpinsCount,
                    symbolHistory: finalSymbolHistory,
                  };
                } else {
                  return {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'loss' as const,
                    multiplier: 0,
                    cashoutMultiplier: 0,
                    payout: 0,
                    profit: -r.bet,
                    finalLevels: finalBoardLevels,
                    spinsCount: finalSpinsCount,
                    symbolHistory: finalSymbolHistory,
                  };
                }
              }
              return r;
            });

            totalPayout = round2(totalPayout);
            getPlatform().wallet.credit(totalPayout);
            syncUserBalance(undefined);

            const activeBet = get().currentBet > 0 ? get().currentBet : (get().betInput > 0 ? get().betInput : 5);
            const demoWonMult = activeBet > 0 ? round2(totalPayout / activeBet) : 0;

            set({
              status: 'settled',
              activeDemoSeeds: null,
              levels: { emerald: 0, amber: 0, amethyst: 0 },
              currentMultiplier: 0,
              latestMultiplier: 0,
              latestWinAmount: 0,
              accumulatedPayout: 0,
              totalProfit: round2(totalPayout - activeBet),
              lastResult: updatedDemoHistory[0] ?? null,
              demoHistory: updatedDemoHistory,
              toastResult: {
                id: uid(),
                tone: demoWonMult >= 10 ? 'gold' : 'win',
                label: 'Cashed Out',
                amount: totalPayout,
                multiplier: demoWonMult,
              },
              historyRevision: get().historyRevision + 1,
            });
            return;
          }

          // Server authenticated mode
          set({ isRequesting: true, error: null });
          try {
            const res = await cashOutTwistBet({ type: 'all' });
            const data = unwrapData<TwistRoundResponseData>(res);
            if (data) {
              if (data.wallet?.balance !== undefined) {
                syncUserBalance(data.wallet.balance);
              }

              // Update each active bet with its own won multiplier and payout
              const cashedLevels = data.levels || get().levels;
              const updatedHistory = (get().history || []).map((r) => {
                if (r.status === 'active') {
                  const wonMult = r.hitMultiplier && r.hitMultiplier > 0 ? r.hitMultiplier : (r.multiplier || 0);
                  if (wonMult > 0) {
                    const p = round2(r.bet * wonMult);
                    return {
                      ...r,
                      status: 'settled' as const,
                      outcome: 'win' as const,
                      multiplier: wonMult,
                      cashoutMultiplier: wonMult,
                      payout: p,
                      profit: round2(p - r.bet),
                      finalLevels: cashedLevels,
                    };
                  } else {
                    return {
                      ...r,
                      status: 'settled' as const,
                      outcome: 'loss' as const,
                      multiplier: 0,
                      cashoutMultiplier: 0,
                      payout: 0,
                      profit: -r.bet,
                      finalLevels: cashedLevels,
                    };
                  }
                }
                return r;
              });

              const totalWon = toNumber(data.payoutAmount);
              const activeBet = get().currentBet || 5;
              const wonMult = totalWon > 0 ? round2(totalWon / activeBet) : 0;
              clearFairRoundsFor(TWIST_GAME_ID);

              set({
                status: 'settled',
                levels: { emerald: 0, amber: 0, amethyst: 0 },
                currentMultiplier: 0,
                latestMultiplier: 0,
                latestWinAmount: 0,
                accumulatedPayout: 0,
                totalProfit: toNumber(data.totalProfit),
                history: updatedHistory,
                lastResult: updatedHistory[0] ?? null,
                toastResult: {
                  id: data.roundId || uid(),
                  tone: wonMult >= 10 ? 'gold' : 'win',
                  label: 'Cashed Out',
                  amount: totalWon,
                  multiplier: wonMult,
                },
                historyRevision: get().historyRevision + 1,
              });

              // Real-time server sync
              await get().fetchHistoryPage(0, true);
              await get().fetchUserStats();
            }
          } catch (err: any) {
            console.error('[Twist] cashOutAll error:', err);
            set({ error: extractErrorMessage(err, 'Cash out all failed') });
          } finally {
            set({ isRequesting: false });
          }
        },

        resetGame: async () => {
          const isDemo = isDemoSession();
          if (isDemo) {
            clearFairRoundsFor(TWIST_GAME_ID);
            const updatedDemoHistory = get().demoHistory.map((r) =>
              r.status === 'active'
                ? {
                    ...r,
                    status: 'settled' as const,
                    outcome: 'loss' as const,
                    payout: 0,
                    profit: -r.bet,
                  }
                : r
            );
            set({
              status: 'idle',
              activeDemoSeeds: null,
              levels: { emerald: 0, amber: 0, amethyst: 0 },
              currentMultiplier: 0,
              latestMultiplier: 0,
              latestWinAmount: 0,
              accumulatedPayout: 0,
              totalProfit: 0,
              lastResult: null,
              cashoutBanner: null,
              toastResult: null,
              historyRevision: get().historyRevision + 1,
              demoHistory: updatedDemoHistory,
            });
            return;
          }

          try {
            await resetTwistGame();
          } catch (e) {
            console.warn('[Twist] reset failed on server:', e);
          }
          clearFairRoundsFor(TWIST_GAME_ID);

          const updatedHistory = (get().history || []).map((r) =>
            r.status === 'active'
              ? {
                  ...r,
                  status: 'settled' as const,
                  outcome: 'loss' as const,
                  payout: 0,
                  profit: -r.bet,
                }
              : r
          );

          set({
            status: 'idle',
            levels: { emerald: 0, amber: 0, amethyst: 0 },
            currentMultiplier: 0,
            latestMultiplier: 0,
            latestWinAmount: 0,
            accumulatedPayout: 0,
            totalProfit: 0,
            lastResult: null,
            cashoutBanner: null,
            toastResult: null,
            historyRevision: get().historyRevision + 1,
            history: updatedHistory,
          });

          get().fetchHistoryPage(0).catch(() => {});
          get().fetchUserStats().catch(() => {});
        },
      }),
      {
        name: 'winpeer_twist_store_v1',
        partialize: (state) => ({
          betInput: state.betInput,
          demoHistory: state.demoHistory,
        }),
      }
    )
  )
);

onDemoModeChange((isDemo) => {
  const store = useTwistStore.getState();
  if (isDemo) {
    clearFairRoundsFor(TWIST_GAME_ID);
    store.clearDemoSession();
  } else {
    store.clearDemoSession();
    useTwistStore.setState({ history: [] });
    if (getPlatform().session.isAuthed?.() || getPlatform().session.hasUser?.()) {
      void store.hydrate();
    }
  }
}, TWIST_GAME_ID);
