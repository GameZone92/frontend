import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { DiceMode, DiceResult, DiceRound, DiceStatus } from '../types';
import {
  clampTarget,
  generateRoll,
  isWin,
  computeMultiplier,
} from '../utils/dice';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, recordFairRound, serverSeedsOf } from '../../core/fair';
import { DICE_GAME_ID, DICE_GAME_NAME, diceResultOf } from '../fair';

const HISTORY_SIZE = 50;
const ROLL_ANIMATION_MS = 700;

const round2 = (n: number) => Math.round(n * 100) / 100;

export const mapBetToDiceRound = (bet: any): DiceRound => ({
  id: String(bet.id || bet._id || ''),
  bet: Number(bet.wager_amount ?? bet.bet ?? 0),
  target: Number(bet.target ?? 50),
  mode: ((bet.bet_type || bet.mode || 'under') as string).toLowerCase() as DiceMode,
  roll: Number(bet.rolled_number ?? bet.roll ?? 0),
  outcome: bet.is_won || bet.outcome === 'win' ? 'win' : 'loss',
  multiplier: bet.is_won || bet.outcome === 'win' ? Number(bet.multiplier || 0) : 0,
  payout: Number(bet.payout_amount ?? bet.payout ?? 0),
  timestamp: new Date(bet.created_at || bet.createdAt || Date.now()).getTime(),
  serverSeed: bet.round?.server_seed || bet.server_seed || bet.serverSeed || null,
  serverSeedHash: bet.round?.server_seed_hash || bet.server_seed_hash || bet.serverSeedHash,
  clientSeed: bet.round?.client_seed || bet.client_seed || bet.clientSeed,
  nonce: bet.round?.nonce !== undefined ? Number(bet.round.nonce) : bet.nonce !== undefined ? Number(bet.nonce) : undefined,
});

export interface DiceState {
  betInput: number;
  target: number;
  mode: DiceMode;

  status: DiceStatus;
  lastRoll: number | null;

  lastResult: DiceResult | null;

  history: DiceRound[];
  demoHistory: DiceRound[];
  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setTarget: (v: number) => void;
  setMode: (mode: DiceMode) => void;
  toggleMode: () => void;
  rollDice: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  clearDemoSession: () => void;
  reset: () => void;
}

export const useDiceStore = create<DiceState>()(
  persist(
    subscribeWithSelector(
      (set, get) => ({
        betInput: 10,
        target: 50,
        mode: 'under',

      status: 'idle',
      lastRoll: null,

      lastResult: null,

      history: [],
      demoHistory: [],
      isRequesting: false,
      error: null,

      clearDemoSession: () => set({ demoHistory: [] }),

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      setTarget: (v) => set({ target: clampTarget(v) }),
      setMode: (mode) => set({ mode }),
      toggleMode: () =>
        set((s) => ({ mode: s.mode === 'under' ? 'over' : 'under' })),

      rollDice: async () => {
        const { status, isRequesting, betInput, target, mode } = get();
        if (status !== 'idle' || isRequesting) return;
        if (betInput <= 0) return;

        const isDemo = isDemoSession();
        if (isDemo) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return;
          }

          const fair = beginFairRound(DICE_GAME_ID);
          const roll = generateRoll(fair.random);
          const won = isWin(roll, target, mode);
          const multiplier = computeMultiplier(target, mode);

          set({ status: 'rolling', lastRoll: roll, lastResult: null });

          window.setTimeout(() => {
            if (get().status !== 'rolling') return;

            const payout = won ? round2(betInput * multiplier) : 0;
            if (won) getPlatform().wallet.credit(payout);

            const round: DiceRound = {
              id: uid(),
              bet: betInput,
              target,
              mode,
              roll,
              outcome: won ? 'win' : 'loss',
              multiplier: won ? multiplier : 0,
              payout,
              timestamp: Date.now(),
            };

            const result: DiceResult = {
              kind: won ? 'win' : 'loss',
              amount: won ? payout : betInput,
              multiplier,
              roll,
              target,
              mode,
            };

            recordFairRound({
              gameId: DICE_GAME_ID,
              gameName: DICE_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: diceResultOf(round),
              seeds: fair.seeds,
            });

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
          const response = await getPlatform().api.post('/dice/bets', {
            betAmount: betInput,
            target,
            betType: mode.toUpperCase(),
          });

          if (!response.data.success) {
            throw new Error(response.data.message || 'Game request failed.');
          }

          const { bet: betData, result: apiResult, wallet: walletData, fairness: fairnessData } = response.data.data;

          // The round exists from now on but is not settled: keep its row hidden, block rotation.
          beginServerFairRound(DICE_GAME_ID, String(betData.id));

          // Start roll animation with final result
          set({
            status: 'rolling',
            lastRoll: Number(apiResult.roll),
            lastResult: null,
          });

          window.setTimeout(() => {
            if (get().status !== 'rolling') return;

            // Reconcile/sync the wallet balance from the server
            const finalBalance = Number(walletData.balance);
            syncUserBalance(finalBalance);

            const round = mapBetToDiceRound({
              ...betData,
              server_seed: fairnessData?.serverSeed,
              server_seed_hash: fairnessData?.serverSeedHash,
              client_seed: fairnessData?.clientSeed,
              nonce: fairnessData?.nonce,
            });

            const result: DiceResult = {
              kind: apiResult.isWin ? 'win' : 'loss',
              amount: apiResult.isWin ? Number(apiResult.payout) : Number(betData.wager_amount),
              multiplier: Number(apiResult.multiplier),
              roll: Number(apiResult.roll),
              target: Number(betData.target),
              mode: betData.bet_type.toLowerCase() as DiceMode,
            };

            // Snapshot for the Verify column, with the seeds the server disclosed (none yet for dice).
            recordFairRound({
              gameId: DICE_GAME_ID,
              gameName: DICE_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: diceResultOf(round),
              seeds: serverSeedsOf(fairnessData, betData, apiResult),
            });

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
          const response = await getPlatform().api.get('/dice/history?limit=50');
          const responseData = response.data;
          if (responseData.success && responseData.data) {
            const items = Array.isArray(responseData.data.items)
              ? responseData.data.items
              : Array.isArray(responseData.data)
                ? responseData.data
                : [];
            const history = items.map(mapBetToDiceRound);
            set({ history });
          }
        } catch (error) {
          console.error('Failed to fetch dice history:', error);
        }
      },

      reset: () =>
        set({
          status: 'idle',
          lastRoll: null,
          lastResult: null,
          error: null,
        }),
    }),
  ),
  {
    name: 'winpeer-dice-history',
    version: 2,
    partialize: (s) => ({
      demoHistory: s.demoHistory.slice(0, 50),
      betInput: s.betInput,
      target: s.target,
      mode: s.mode,
    }),
  },
),
);

onDemoModeChange((enabled) => {
  const store = useDiceStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useDiceStore.setState({ history: [] });
}, DICE_GAME_ID);

export const ROLL_DURATION_MS = ROLL_ANIMATION_MS;

