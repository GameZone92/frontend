import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { LimboResult, LimboRound, LimboStatus } from '../types';
import { clampTarget, generateMultiplier } from '../utils/limbo';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, clearFairRoundsFor, recordFairRound, serverSeedsOf } from '../../core/fair';
import { LIMBO_GAME_ID, LIMBO_GAME_NAME, limboResultOf } from '../fair';

const HISTORY_SIZE = 50;
const ROLL_ANIMATION_MS = 700;

const round2 = (n: number) => Math.round(n * 100) / 100;

export const mapBetToLimboRound = (bet: any): LimboRound => ({
  id: String(bet.id || bet._id || ''),
  bet: Number(bet.wager_amount ?? bet.bet ?? 0),
  target: Number(bet.target ?? 2),
  rolled: Number(bet.result_multiplier ?? bet.rolled ?? 0),
  outcome: bet.is_won || bet.outcome === 'win' ? 'win' : 'loss',
  payout: Number(bet.payout_amount ?? bet.payout ?? 0),
  timestamp: new Date(bet.created_at || bet.createdAt || Date.now()).getTime(),
  serverSeed: bet.round?.server_seed || bet.server_seed || bet.serverSeed || null,
  serverSeedHash: bet.round?.server_seed_hash || bet.server_seed_hash || bet.serverSeedHash,
  clientSeed: bet.round?.client_seed || bet.client_seed || bet.clientSeed,
  nonce:
    bet.round?.nonce !== undefined
      ? Number(bet.round.nonce)
      : bet.nonce !== undefined
        ? Number(bet.nonce)
        : undefined,
});

export interface LimboState {
  betInput: number;
  target: number;

  status: LimboStatus;
  lastRolled: number | null;

  lastResult: LimboResult | null;

  history: LimboRound[];
  demoHistory: LimboRound[];
  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setTarget: (v: number) => void;
  rollLimbo: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  clearDemoSession: () => void;
  reset: () => void;
}

export const useLimboStore = create<LimboState>()(
  persist(
    subscribeWithSelector(
      (set, get) => ({
      betInput: 10,
      target: 2,

      status: 'idle',
      lastRolled: null,

      lastResult: null,

      history: [],
      demoHistory: [],
      isRequesting: false,
      error: null,

      clearDemoSession: () => set({ demoHistory: [] }),

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      setTarget: (v) => set({ target: clampTarget(v) }),

      rollLimbo: async () => {
        const { status, isRequesting, betInput, target } = get();
        if (status !== 'idle' || isRequesting) return;
        if (betInput <= 0) return;

        const isDemo = isDemoSession();
        if (isDemo) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return;
          }

          const fair = beginFairRound(LIMBO_GAME_ID);
          const rolled = generateMultiplier(fair.random);
          const won = rolled >= target;
          const payout = won ? round2(betInput * target) : 0;

          set({
            status: 'rolling',
            lastRolled: rolled,
            lastResult: null,
          });

          window.setTimeout(() => {
            if (get().status !== 'rolling') return;

            if (won) getPlatform().wallet.credit(payout);

            const round: LimboRound = {
              id: uid(),
              bet: betInput,
              target,
              rolled,
              outcome: won ? 'win' : 'loss',
              payout,
              timestamp: Date.now(),
              serverSeed: fair.seeds.serverSeed,
              serverSeedHash: fair.seeds.serverSeedHash,
              clientSeed: fair.seeds.clientSeed,
              nonce: fair.seeds.nonce,
            };

            const result: LimboResult = {
              kind: won ? 'win' : 'loss',
              amount: won ? payout : betInput,
              rolled,
              target,
            };

            recordFairRound({
              gameId: LIMBO_GAME_ID,
              gameName: LIMBO_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: won ? target : 0,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: limboResultOf(round),
              seeds: fair.seeds,
            });
            clearFairRoundsFor(LIMBO_GAME_ID);

            set((s) => ({
              status: 'idle',
              lastResult: result,
              demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
            }));
          }, ROLL_ANIMATION_MS);
          return;
        }

        set({ isRequesting: true, error: null });

        // Optimistic balance update
        const ok = getPlatform().wallet.deduct(betInput);
        if (!ok) {
          set({ isRequesting: false, error: 'Insufficient balance' });
          return;
        }

        try {
          const response = await getPlatform().api.post('/limbo/bets', {
            betAmount: betInput,
            target,
          });

          if (!response.data.success) {
            throw new Error(response.data.message || 'Game request failed.');
          }

          const {
            bet: betData,
            result: apiResult,
            wallet: walletData,
            fairness: fairnessData,
          } = response.data.data;
          beginServerFairRound(LIMBO_GAME_ID, String(betData.id));

          // Start roll animation with final result
          set({
            status: 'rolling',
            lastRolled: Number(apiResult.multiplier),
            lastResult: null,
          });

          window.setTimeout(() => {
            if (get().status !== 'rolling') return;

            // Reconcile/sync the wallet balance from the server
            const finalBalance = Number(walletData.balance);
            syncUserBalance(finalBalance);

            const round = mapBetToLimboRound({
              ...betData,
              server_seed: fairnessData?.serverSeed,
              server_seed_hash: fairnessData?.serverSeedHash,
              client_seed: fairnessData?.clientSeed,
              nonce: fairnessData?.nonce,
            });

            const result: LimboResult = {
              kind: apiResult.isWin ? 'win' : 'loss',
              amount: apiResult.isWin ? Number(apiResult.payout) : Number(betData.wager_amount),
              rolled: Number(apiResult.multiplier),
              target: Number(betData.target),
            };

            // Snapshot for the Verify column, with the seeds the server disclosed
            recordFairRound({
              gameId: LIMBO_GAME_ID,
              gameName: LIMBO_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.outcome === 'win' ? round.target : 0,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: limboResultOf(round),
              seeds: serverSeedsOf(fairnessData, betData, apiResult, round),
            });
            clearFairRoundsFor(LIMBO_GAME_ID);

            set((s) => ({
              status: 'idle',
              isRequesting: false,
              lastResult: result,
              history: [round, ...s.history].slice(0, HISTORY_SIZE),
            }));
          }, ROLL_ANIMATION_MS);

        } catch (err: any) {
          // Revert optimistic deduction
          adjustUserBalance(betInput);

          const errMsg = err.response?.data?.message || err.message || 'An error occurred placing bet.';
          set({
            status: 'idle',
            isRequesting: false,
            error: errMsg,
          });
        }
      },

      fetchHistory: async () => {
        if (isDemoSession()) return;
        try {
          const response = await getPlatform().api.get('/limbo/history?limit=50');
          const responseData = response.data;
          if (responseData.success && responseData.data) {
            const items = Array.isArray(responseData.data.items)
              ? responseData.data.items
              : Array.isArray(responseData.data)
                ? responseData.data
                : [];
            const history = items.map(mapBetToLimboRound);
            set({ history });
          }
        } catch (error) {
          console.error('Failed to fetch limbo history:', error);
        }
      },

      reset: () =>
        set({
          status: 'idle',
          lastRolled: null,
          lastResult: null,
          error: null,
        }),
    }),
  ),
  {
    name: 'winpeer-limbo-history',
    version: 2,
    partialize: (s) => ({
      demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
      betInput: s.betInput,
      target: s.target,
    }),
  },
),
);

onDemoModeChange((enabled) => {
  const store = useLimboStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useLimboStore.setState({ history: [] });
}, LIMBO_GAME_ID);

export const ROLL_DURATION_MS = ROLL_ANIMATION_MS;
