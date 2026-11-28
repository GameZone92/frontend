import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { HashDiceMode, HashDiceResult, HashDiceRound, HashDiceStatus, RecentRoll } from '../types';
import {
  clampTarget,
  formatRoll5,
  isWin,
  computeMultiplier,
  winChance,
  mapBackendRoundToHashDiceRound,
  mapRoundToRecentRoll,
} from '../utils/hashdice';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { bytesToHex, hmacSha256, utf8 } from '../../core/fair/hash';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
  useFairSeedStore,
} from '../../core/fair';
import { HASH_DICE_GAME_ID, HASH_DICE_GAME_NAME, hashDiceResultOf } from '../fair';

const HISTORY_SIZE = 50;
export const ROLL_DURATION_MS = 950;

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface AutoConfig {
  betCount: number;
  onWin: 'reset' | 'increase';
  winIncreasePct: number;
  onLoss: 'reset' | 'increase';
  lossIncreasePct: number;
  stopProfit: number;
  stopLoss: number;
}
export type { RecentRoll };

export interface HashDiceState {
  betInput: number;
  baseBet: number;
  target: number;
  mode: HashDiceMode;

  status: HashDiceStatus;
  lastRoll: number | null;
  lastRollFormatted: string | null;
  lastHash: string | null;
  lastResult: HashDiceResult | null;
  spinCount: number;

  clientSeed: string;
  nonce: number;

  // Real Mode Data (memory-only, source of truth is backend/DB)
  history: HashDiceRound[];
  recentRolls: RecentRoll[];

  // Demo Mode Data (isolated, persisted up to 50 latest records)
  demoHistory: HashDiceRound[];
  demoRecentRolls: RecentRoll[];

  error: string | null;
  selectedBetSlip: RecentRoll | null;

  // Auto Betting
  isAutoRolling: boolean;
  autoBetsRemaining: number;
  autoStartingBalance: number;
  autoConfig: AutoConfig;

  setBetInput: (v: number) => void;
  setTarget: (v: number) => void;
  setMode: (mode: HashDiceMode) => void;
  toggleMode: () => void;
  setClientSeed: (seed: string) => void;
  setAutoConfig: (config: Partial<AutoConfig>) => void;
  setSelectedBetSlip: (slip: RecentRoll | null) => void;
  startAuto: () => void;
  stopAuto: () => void;
  rollDice: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  reset: () => void;
  clearDemoSession: () => void;
}

let activeHistoryPromise: Promise<void> | null = null;

export const useHashDiceStore = create<HashDiceState>()(
  persist(
    subscribeWithSelector((set, get) => ({
      betInput: 10,
      baseBet: 10,
      target: 50000,
      mode: 'under',

      status: 'idle',
      lastRoll: null,
      lastRollFormatted: null,
      lastHash: null,
      lastResult: null,
      spinCount: 0,

      clientSeed: 'client_' + Math.random().toString(36).substring(2, 9),
      nonce: 1,

      history: [],
      recentRolls: [],

      demoHistory: [],
      demoRecentRolls: [],

      error: null,
      selectedBetSlip: null,

      isAutoRolling: false,
      autoBetsRemaining: 0,
      autoStartingBalance: 0,
      autoConfig: {
        betCount: 10,
        onWin: 'reset',
        winIncreasePct: 100,
        onLoss: 'reset',
        lossIncreasePct: 100,
        stopProfit: 0,
        stopLoss: 0,
      },

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)), baseBet: Math.max(0, round2(v)) }),
      setTarget: (v) => set({ target: clampTarget(v) }),
      setMode: (mode) => set({ mode }),
      toggleMode: () => set((s) => ({ mode: s.mode === 'under' ? 'over' : 'under' })),
      setClientSeed: (seed) => set({ clientSeed: seed }),
      setAutoConfig: (cfg) =>
        set((s) => ({ autoConfig: { ...s.autoConfig, ...cfg } })),
      setSelectedBetSlip: (slip) => set({ selectedBetSlip: slip }),

      stopAuto: () => {
        set({ isAutoRolling: false, autoBetsRemaining: 0 });
      },

      startAuto: () => {
        const { autoConfig, betInput } = get();
        const currentBal = getPlatform().wallet.getBalance();
        set({
          isAutoRolling: true,
          autoBetsRemaining: autoConfig.betCount > 0 ? autoConfig.betCount : 999999,
          autoStartingBalance: currentBal,
          baseBet: betInput,
        });
        get().rollDice();
      },

      rollDice: async () => {
        const { status, betInput, target, mode } = get();
        if (status !== 'idle' || betInput <= 0) return;

        const isDemo = isDemoSession();

        if (isDemo) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance', isAutoRolling: false });
            return;
          }

          // Generate provably fair outcome
          const fair = beginFairRound(HASH_DICE_GAME_ID);
          const f = fair.random();
          const roll = Math.floor(f * 100000);
          const won = isWin(roll, target, mode);
          const multiplier = computeMultiplier(target, mode);
          const formatted = formatRoll5(roll);
          const message = utf8(`${fair.seeds.clientSeed}:${fair.seeds.nonce}:0`);
          const key = utf8(fair.seeds.serverSeed || '');
          const hash = bytesToHex(hmacSha256(key, message));

          set((s) => ({
            error: null,
            status: 'rolling',
            lastRoll: roll,
            lastRollFormatted: formatted,
            lastHash: hash,
            spinCount: s.spinCount + 1,
          }));

          window.setTimeout(() => {
            if (get().status !== 'rolling') return;

            const payout = won ? round2(betInput * multiplier) : 0;
            if (won) {
              getPlatform().wallet.credit(payout);
            }

            const roundId = uid();
            const betId = '1878' + Math.floor(100000000000000 + Math.random() * 900000000000000);
            const chance = winChance(target, mode);

            const round: HashDiceRound = {
              id: roundId,
              bet: betInput,
              target,
              mode,
              roll,
              rollFormatted: formatted,
              outcome: won ? 'win' : 'loss',
              multiplier: won ? multiplier : 0,
              payout,
              hash,
              timestamp: Date.now(),
              serverSeed: fair.seeds.serverSeed,
              serverSeedHash: fair.seeds.serverSeedHash,
              clientSeed: fair.seeds.clientSeed,
              nonce: fair.seeds.nonce,
            };

            const result: HashDiceResult = {
              kind: won ? 'win' : 'loss',
              amount: won ? payout : betInput,
              multiplier,
              roll,
              rollFormatted: formatted,
              target,
              mode,
              hash,
            };

            const recentItem: RecentRoll = {
              id: roundId,
              roll,
              rollFormatted: formatted,
              multiplier,
              won,
              hash,
              bet: betInput,
              payout,
              target,
              mode,
              chance,
              timestamp: round.timestamp,
              betId,
              clientSeed: fair.seeds.clientSeed,
              nonce: fair.seeds.nonce,
              serverSeedHash: fair.seeds.serverSeedHash,
            };

            recordFairRound({
              gameId: HASH_DICE_GAME_ID,
              gameName: HASH_DICE_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: hashDiceResultOf(round),
              seeds: fair.seeds,
            });
            clearFairRoundsFor(HASH_DICE_GAME_ID);

            const state = get();
            let nextBet = state.betInput;
            let continueAuto = state.isAutoRolling && state.autoBetsRemaining > 1;

            if (state.isAutoRolling) {
              const cfg = state.autoConfig;
              const currentBal = getPlatform().wallet.getBalance();
              const profit = currentBal - state.autoStartingBalance;

              if (cfg.stopProfit > 0 && profit >= cfg.stopProfit) {
                continueAuto = false;
              } else if (cfg.stopLoss > 0 && profit <= -cfg.stopLoss) {
                continueAuto = false;
              } else {
                if (won) {
                  if (cfg.onWin === 'reset') nextBet = state.baseBet;
                  else nextBet = round2(nextBet * (1 + cfg.winIncreasePct / 100));
                } else {
                  if (cfg.onLoss === 'reset') nextBet = state.baseBet;
                  else nextBet = round2(nextBet * (1 + cfg.lossIncreasePct / 100));
                }
              }
            }

            set((s) => ({
              status: 'idle',
              lastRoll: roll,
              lastRollFormatted: formatted,
              lastHash: hash,
              lastResult: result,
              nonce: s.nonce + 1,
              betInput: nextBet,
              isAutoRolling: continueAuto,
              autoBetsRemaining: continueAuto ? s.autoBetsRemaining - 1 : 0,
              // Strictly isolated demo history: capped at 50, removing older
              demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
              demoRecentRolls: [recentItem, ...s.demoRecentRolls].slice(0, 8),
            }));

            if (continueAuto) {
              window.setTimeout(() => {
                if (get().isAutoRolling) {
                  get().rollDice();
                }
              }, 350);
            }
          }, ROLL_DURATION_MS);
        } else {
          // Real authenticated game
          if (!getPlatform().session.hasUser()) {
            set({ error: 'Please log in to play with real funds', isAutoRolling: false });
            return;
          }

          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance', isAutoRolling: false });
            return;
          }

          set((s) => ({
            error: null,
            status: 'rolling',
            spinCount: s.spinCount + 1,
          }));

          try {
            const clientSeed = useFairSeedStore.getState().clientSeed;
            const response = await getPlatform().api.post('/hashdice/play', {
              wagerAmount: betInput,
              target,
              mode,
              clientSeed,
            });

            if (!response.data?.success && !response.data?.data) {
              throw new Error(response.data?.message || response.data?.error || 'Game request failed.');
            }

            const { round: roundData, result: apiResult, wallet: walletData, fairness: fairnessData } = response.data.data;
            const roll = Number(apiResult.roll);
            const formatted = String(apiResult.rollFormatted || formatRoll5(roll));
            const hash = String(apiResult.hash);
            const won = apiResult.kind === 'win';
            const multiplier = Number(apiResult.multiplier);
            const payout = Number(apiResult.payout);
            const roundId = String(roundData.id || uid());
            const betId = '1878' + Math.floor(100000000000000 + Math.random() * 900000000000000);
            const chance = winChance(target, mode);

            beginServerFairRound(HASH_DICE_GAME_ID, roundId);

            set({
              lastRoll: roll,
              lastRollFormatted: formatted,
              lastHash: hash,
            });

            window.setTimeout(() => {
              if (get().status !== 'rolling') return;

              if (walletData?.balance !== undefined) {
                syncUserBalance(Number(walletData.balance));
              }

              const round: HashDiceRound = {
                id: roundId,
                bet: betInput,
                target,
                mode,
                roll,
                rollFormatted: formatted,
                outcome: won ? 'win' : 'loss',
                multiplier,
                payout,
                hash,
                timestamp: Date.now(),
                serverSeed: fairnessData?.serverSeed ?? roundData?.server_seed ?? null,
                serverSeedHash: fairnessData?.serverSeedHash || roundData?.server_seed_hash,
                clientSeed: fairnessData?.clientSeed || roundData?.client_seed,
                nonce:
                  fairnessData?.nonce !== undefined
                    ? Number(fairnessData.nonce)
                    : roundData?.nonce !== undefined
                      ? Number(roundData.nonce)
                      : undefined,
              };

              const result: HashDiceResult = {
                kind: won ? 'win' : 'loss',
                amount: won ? payout : betInput,
                multiplier,
                roll,
                rollFormatted: formatted,
                target,
                mode,
                hash,
              };

              const seeds =
                serverSeedsOf(fairnessData, roundData) ||
                (fairnessData?.serverSeedHash && fairnessData?.clientSeed
                  ? {
                    serverSeed: fairnessData.serverSeed ?? '',
                    clientSeed: fairnessData.clientSeed,
                    nonce: Number(fairnessData.nonce) || 0,
                    serverSeedHash: fairnessData.serverSeedHash,
                    source: 'server' as const,
                  }
                  : null);

              recordFairRound({
                gameId: HASH_DICE_GAME_ID,
                gameName: HASH_DICE_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: round.multiplier,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: hashDiceResultOf(round),
                seeds,
              });

              const recentItem: RecentRoll = {
                id: roundId,
                roll,
                rollFormatted: formatted,
                multiplier,
                won,
                hash,
                bet: betInput,
                payout,
                target,
                mode,
                chance,
                timestamp: round.timestamp,
                betId,
                clientSeed: fairnessData?.clientSeed,
                nonce: fairnessData?.nonce,
                serverSeedHash: fairnessData?.serverSeedHash,
              };

              const state = get();
              let nextBet = state.betInput;
              let continueAuto = state.isAutoRolling && state.autoBetsRemaining > 1;

              if (state.isAutoRolling) {
                const cfg = state.autoConfig;
                const currentBal = getPlatform().wallet.getBalance();
                const profit = currentBal - state.autoStartingBalance;

                if (cfg.stopProfit > 0 && profit >= cfg.stopProfit) {
                  continueAuto = false;
                } else if (cfg.stopLoss > 0 && profit <= -cfg.stopLoss) {
                  continueAuto = false;
                } else {
                  if (won) {
                    if (cfg.onWin === 'reset') nextBet = state.baseBet;
                    else nextBet = round2(nextBet * (1 + cfg.winIncreasePct / 100));
                  } else {
                    if (cfg.onLoss === 'reset') nextBet = state.baseBet;
                    else nextBet = round2(nextBet * (1 + cfg.lossIncreasePct / 100));
                  }
                }
              }

              set((s) => ({
                status: 'idle',
                lastRoll: roll,
                lastRollFormatted: formatted,
                lastHash: hash,
                lastResult: result,
                nonce: s.nonce + 1,
                betInput: nextBet,
                isAutoRolling: continueAuto,
                autoBetsRemaining: continueAuto ? s.autoBetsRemaining - 1 : 0,
                // Real DB/session history
                history: [round, ...s.history].slice(0, HISTORY_SIZE),
                recentRolls: [recentItem, ...s.recentRolls].slice(0, 8),
              }));

              if (continueAuto) {
                window.setTimeout(() => {
                  if (get().isAutoRolling) {
                    get().rollDice();
                  }
                }, 350);
              }
            }, ROLL_DURATION_MS);
          } catch (err: any) {
            adjustUserBalance(betInput);
            const errMsg = err.response?.data?.message || err.message || 'An error occurred placing bet.';
            set({
              status: 'idle',
              isAutoRolling: false,
              error: errMsg,
            });
          }
        }
      },

      fetchHistory: async () => {
        if (isDemoSession() || !getPlatform().session.hasUser()) {
          return;
        }
        if (activeHistoryPromise) {
          return activeHistoryPromise;
        }
        activeHistoryPromise = (async () => {
          try {
            const response = await getPlatform().api.get('/hashdice/history?page=1&limit=50');
            const responseData = response.data;
            if (responseData?.success && responseData?.data) {
              const items = Array.isArray(responseData.data.items) ? responseData.data.items : [];
              const history = items.map(mapBackendRoundToHashDiceRound);
              const recentRolls = items.slice(0, 8).map(mapRoundToRecentRoll);
              set({ history, recentRolls });
            }
          } catch (error) {
            console.error('Failed to fetch HashDice history:', error);
          } finally {
            activeHistoryPromise = null;
          }
        })();
        return activeHistoryPromise;
      },

      reset: () => {
        set({
          status: 'idle',
          lastRoll: null,
          lastRollFormatted: null,
          lastHash: null,
          lastResult: null,
          error: null,
          isAutoRolling: false,
          autoBetsRemaining: 0,
        });
      },

      clearDemoSession: () => {
        set({
          demoHistory: [],
          demoRecentRolls: [],
        });
      },
    }),
    ),
    {
      name: 'winpeer-hashdice-history',
      version: 2,
      partialize: (s) => ({
        // Only persist demo history (max 50) and settings. Real history is strictly loaded from DB/server!
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        demoRecentRolls: s.demoRecentRolls.slice(0, 8),
        betInput: s.betInput,
        target: s.target,
        mode: s.mode,
      }),
    },
  ),
);

if (typeof window !== 'undefined') {
  (window as any).__hashDiceStore = useHashDiceStore;
}

onDemoModeChange((enabled) => {
  const store = useHashDiceStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useHashDiceStore.setState({ history: [], recentRolls: [] });
}, HASH_DICE_GAME_ID);


