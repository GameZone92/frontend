import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  WheelResult,
  WheelRisk,
  WheelRound,
  WheelSegments,
  WheelStatus,
} from '../types';
import { generateSegment, getMultipliers } from '../utils/wheel';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, clearFairRoundsFor, recordFairRound, serverSeedsOf } from '../../core/fair';
import { WHEEL_GAME_ID, WHEEL_GAME_NAME, wheelResultOf } from '../fair';

const HISTORY_SIZE = 50;
const SPIN_DURATION_MS = 3000;
const FULL_TURNS = 5;

const round2 = (n: number) => Math.round(n * 100) / 100;

export const mapBetToWheelRound = (bet: any): WheelRound => ({
  id: String(bet.id || bet._id || ''),
  bet: Number(bet.wager_amount ?? bet.bet ?? 0),
  segments: Number(bet.segments ?? 10) as WheelSegments,
  risk: ((bet.difficulty || bet.risk || 'medium') as string).toLowerCase() as WheelRisk,
  segment: Number(bet.selected_segment ?? bet.segment ?? 0),
  multiplier: Number(bet.multiplier ?? 0),
  payout: Number(bet.payout_amount ?? bet.payout ?? 0),
  outcome: bet.is_won || bet.outcome === 'win' || (Number(bet.multiplier ?? 0) >= 1) ? 'win' : 'loss',
  timestamp: new Date(bet.created_at || bet.createdAt || Date.now()).getTime(),
  serverSeed: bet.round?.server_seed ?? bet.server_seed ?? null,
  serverSeedHash: bet.round?.server_seed_hash ?? bet.server_seed_hash ?? undefined,
  clientSeed: bet.round?.client_seed ?? bet.client_seed ?? undefined,
  nonce: bet.round?.nonce != null ? Number(bet.round.nonce) : bet.nonce != null ? Number(bet.nonce) : undefined,
});

export interface WheelState {
  betInput: number;
  risk: WheelRisk;
  segments: WheelSegments;

  status: WheelStatus;
  activeBet: number | null;
  rotation: number;
  landedSegment: number | null;

  lastResult: WheelResult | null;

  history: WheelRound[];
  demoHistory: WheelRound[];
  isRequesting: boolean;
  error: string | null;
  activeMultipliers: number[] | null;

  setBetInput: (v: number) => void;
  setRisk: (risk: WheelRisk) => void;
  setSegments: (segments: WheelSegments) => void;
  spin: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  clearDemoSession: () => void;
  reset: () => void;
}

export const useWheelStore = create<WheelState>()(
  persist(
    subscribeWithSelector(
      (set, get) => ({
      betInput: 10,
      risk: 'medium',
      segments: 10,

      status: 'idle',
      activeBet: null,
      rotation: 0,
      landedSegment: null,

      lastResult: null,

      history: [],
      demoHistory: [],
      isRequesting: false,
      error: null,
      activeMultipliers: null,

      clearDemoSession: () => set({ demoHistory: [] }),

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      setRisk: (risk) => {
        if (get().status === 'spinning') return;
        set({ risk, activeMultipliers: null });
      },
      setSegments: (segments) => {
        if (get().status === 'spinning') return;
        set({ segments, activeMultipliers: null });
      },

      spin: async () => {
        const { status, isRequesting, betInput, risk, segments, rotation } = get();
        if (status !== 'idle' || isRequesting) return;
        if (betInput <= 0) return;

        const isDemo = isDemoSession();
        if (isDemo) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return;
          }

          const fair = beginFairRound(WHEEL_GAME_ID);
          const landedSegment = generateSegment(segments, fair.random);

          const segAngle = 360 / segments;
          const targetMod = (segments - landedSegment - 0.5) * segAngle;
          const currentMod = ((rotation % 360) + 360) % 360;
          let delta = targetMod - currentMod;
          if (delta <= 0) delta += 360;
          const newRotation = rotation + FULL_TURNS * 360 + delta;

          const multipliers = getMultipliers(risk, segments);

          set({
            status: 'spinning',
            activeBet: betInput,
            rotation: newRotation,
            landedSegment,
            lastResult: null,
            activeMultipliers: multipliers,
          });

          window.setTimeout(() => {
            if (get().status !== 'spinning') return;
            const s = get();
            if (s.activeBet == null) return;

            const multiplier = multipliers[landedSegment] ?? 0;
            const payout = round2(s.activeBet * multiplier);
            if (payout > 0) getPlatform().wallet.credit(payout);

            const isWin = multiplier >= 1;
            const round: WheelRound = {
              id: uid(),
              bet: s.activeBet,
              segments,
              risk,
              segment: landedSegment,
              multiplier,
              payout,
              outcome: isWin ? 'win' : 'loss',
              timestamp: Date.now(),
            };
            const result: WheelResult = {
              kind: isWin ? 'win' : 'loss',
              amount: isWin ? payout : round2(s.activeBet - payout),
              multiplier,
              segment: landedSegment,
            };

            recordFairRound({
              gameId: WHEEL_GAME_ID,
              gameName: WHEEL_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: wheelResultOf(round, multipliers),
              seeds: fair.seeds,
            });
            clearFairRoundsFor(WHEEL_GAME_ID);

            set((prev) => ({
              status: 'idle',
              activeBet: null,
              lastResult: result,
              demoHistory: [round, ...prev.demoHistory].slice(0, HISTORY_SIZE),
            }));
          }, SPIN_DURATION_MS);
          return;
        }

        set({ isRequesting: true, error: null });

        // Optimistic balance deduction
        const ok = getPlatform().wallet.deduct(betInput);
        if (!ok) {
          set({ isRequesting: false, error: 'Insufficient balance' });
          return;
        }

        try {
          const response = await getPlatform().api.post('/spin/bets', {
            betAmount: betInput,
            difficulty: risk.toUpperCase(),
            segments: segments,
            clientSeed: 'optional',
          });

          if (!response.data.success) {
            throw new Error(response.data.message || 'Game request failed.');
          }

          const { bet: betData, result: apiResult, wallet: walletData, fairness: fairnessData, round: roundData } = response.data.data;
          beginServerFairRound(WHEEL_GAME_ID, String(betData.id));
          const landedSegment = Number(apiResult.selectedSegment);

          // Determine rotation target based on returned segment
          const segmentsCount = Number(betData.segments) || segments;
          const segAngle = 360 / segmentsCount;
          const targetMod = (segmentsCount - landedSegment - 0.5) * segAngle;
          const currentMod = ((rotation % 360) + 360) % 360;
          let delta = targetMod - currentMod;
          if (delta <= 0) delta += 360;
          const newRotation = rotation + FULL_TURNS * 360 + delta;

          const serverMultipliers = apiResult.wheel
            ? apiResult.wheel.map((w: any) => Number(w.multiplier))
            : null;

          set({
            status: 'spinning',
            activeBet: betInput,
            rotation: newRotation,
            landedSegment,
            lastResult: null,
            activeMultipliers: serverMultipliers,
          });

          window.setTimeout(() => {
            if (get().status !== 'spinning') return;

            // Synchronize client balance from backend
            const finalBalance = Number(walletData.balance);
            syncUserBalance(finalBalance);

            const round = mapBetToWheelRound({
              ...betData,
              round: roundData,
              server_seed: fairnessData?.serverSeed,
              server_seed_hash: fairnessData?.serverSeedHash,
              client_seed: fairnessData?.clientSeed,
              nonce: fairnessData?.nonce,
            });

            const isWin = betData.is_won;
            const result: WheelResult = {
              kind: isWin ? 'win' : 'loss',
              amount: isWin
                ? Number(betData.payout_amount)
                : round2(Number(betData.wager_amount) - Number(betData.payout_amount)),
              multiplier: Number(betData.multiplier),
              segment: landedSegment,
            };

            // Snapshot for the Verify column, with the seeds the server disclosed.
            recordFairRound({
              gameId: WHEEL_GAME_ID,
              gameName: WHEEL_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.multiplier,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: wheelResultOf(round, serverMultipliers),
              seeds: serverSeedsOf(fairnessData, roundData, betData, apiResult),
            });
            clearFairRoundsFor(WHEEL_GAME_ID);

            set((prev) => ({
              status: 'idle',
              activeBet: null,
              isRequesting: false,
              lastResult: result,
              history: [round, ...prev.history].slice(0, HISTORY_SIZE),
            }));
          }, SPIN_DURATION_MS);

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
          const response = await getPlatform().api.get('/spin/history?limit=10');
          const responseData = response.data;
          if (responseData.success && responseData.data) {
            const items = Array.isArray(responseData.data.items)
              ? responseData.data.items
              : Array.isArray(responseData.data)
                ? responseData.data
                : [];
            const history = items.map(mapBetToWheelRound);
            set({ history });
          }
        } catch (error) {
          console.error('Failed to fetch spin history:', error);
        }
      },

      reset: () =>
        set({
          status: 'idle',
          activeBet: null,
          landedSegment: null,
          lastResult: null,
          error: null,
          activeMultipliers: null,
        }),
    }),
  ),
  {
    name: 'winpeer-wheel-history',
    version: 2,
    partialize: (s) => ({
      demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
      betInput: s.betInput,
      risk: s.risk,
      segments: s.segments,
    }),
  },
),
);

onDemoModeChange((enabled) => {
  const store = useWheelStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useWheelStore.setState({ history: [] });
}, WHEEL_GAME_ID);

export const SPIN_DURATION = SPIN_DURATION_MS;
