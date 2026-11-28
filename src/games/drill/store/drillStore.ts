import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { DrillId, DrillResult, DrillRound, DrillStatus } from '../types';
import { clampTarget, generateDrillMultiplier, round2, multiplierToDepthPercent, DRILL_IDS } from '../utils/drill';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
  adjustUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
} from '../../core/fair';
import { DRILL_GAME_ID, DRILL_GAME_NAME, drillResultOf } from '../fair';
import { createDrillBet, fetchDrillHistory } from '../api';

const HISTORY_SIZE = 50;

export const mapBetToDrillRound = (bet: any): DrillRound => {
  const round = bet.round || {};
  const chosenDrill: DrillId = (bet.chosen_drill || round.chosen_drill || 'cyan_diamond') as DrillId;
  const isWon = bet.is_won !== undefined ? Boolean(bet.is_won) : bet.outcome === 'win';
  const target = Number(bet.target ?? 2.0);
  const chosenMultiplier = Number(bet.chosen_multiplier ?? round.chosen_multiplier ?? 1.0);

  const outcomes: Record<DrillId, number> = {
    cyan_diamond: Number(round.cyan_multiplier ?? (chosenDrill === 'cyan_diamond' ? chosenMultiplier : 1.0)),
    yellow_circle: Number(round.yellow_multiplier ?? (chosenDrill === 'yellow_circle' ? chosenMultiplier : 1.0)),
    green_triangle: Number(round.green_multiplier ?? (chosenDrill === 'green_triangle' ? chosenMultiplier : 1.0)),
  };

  return {
    id: String(bet.id || bet._id || ''),
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: Number(bet.wager_amount ?? bet.bet ?? 0),
    multiplier: isWon ? target : 0,
    target,
    chosenDrill,
    outcomes,
    chosenMultiplier,
    outcome: isWon ? 'win' : 'loss',
    payout: Number(bet.payout_amount ?? bet.payout ?? 0),
    timestamp: new Date(bet.created_at || bet.createdAt || Date.now()).getTime(),
    serverSeed: round.server_seed ?? bet.server_seed ?? bet.serverSeed ?? null,
    serverSeedHash: round.server_seed_hash ?? bet.server_seed_hash ?? bet.serverSeedHash,
    clientSeed: round.client_seed ?? bet.client_seed ?? bet.clientSeed,
    nonce:
      round.nonce !== undefined
        ? Number(round.nonce)
        : bet.nonce !== undefined
          ? Number(bet.nonce)
          : undefined,
  };
};

export interface DrillState {
  betInput: number;
  target: number;
  chosenDrill: DrillId;
  turbo: boolean;

  status: DrillStatus;
  activeMultipliers: Record<DrillId, number>;
  activeDepths: Record<DrillId, number>;
  activeCrashed: Record<DrillId, boolean>;
  activeReachedTarget: Record<DrillId, boolean>;

  lastOutcomes: Record<DrillId, number> | null;
  lastResult: DrillResult | null;

  history: DrillRound[];
  demoHistory: DrillRound[];
  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  setTarget: (v: number) => void;
  setChosenDrill: (drill: DrillId) => void;
  toggleTurbo: () => void;
  startDrilling: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  clearDemoSession: () => void;
  clearError: () => void;
  reset: () => void;
}

const INITIAL_MULTIPLIERS: Record<DrillId, number> = {
  cyan_diamond: 1.0,
  yellow_circle: 1.0,
  green_triangle: 1.0,
};

const INITIAL_DEPTHS: Record<DrillId, number> = {
  cyan_diamond: 0,
  yellow_circle: 0,
  green_triangle: 0,
};

const INITIAL_CRASHED: Record<DrillId, boolean> = {
  cyan_diamond: false,
  yellow_circle: false,
  green_triangle: false,
};

const INITIAL_REACHED: Record<DrillId, boolean> = {
  cyan_diamond: false,
  yellow_circle: false,
  green_triangle: false,
};

const DEFAULT_DEMO_ROUNDS: DrillRound[] = [
  {
    id: 'drill-demo-1',
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: 5,
    multiplier: 2.97,
    target: 2.0,
    chosenDrill: 'green_triangle',
    outcomes: { cyan_diamond: 1.45, yellow_circle: 1.12, green_triangle: 2.97 },
    chosenMultiplier: 2.97,
    outcome: 'win',
    payout: 10,
    timestamp: Date.now() - 360000,
  },
  {
    id: 'drill-demo-2',
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: 5,
    multiplier: 1.7,
    target: 1.5,
    chosenDrill: 'cyan_diamond',
    outcomes: { cyan_diamond: 1.7, yellow_circle: 1.05, green_triangle: 1.2 },
    chosenMultiplier: 1.7,
    outcome: 'win',
    payout: 7.5,
    timestamp: Date.now() - 300000,
  },
  {
    id: 'drill-demo-3',
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: 5,
    multiplier: 0,
    target: 2.0,
    chosenDrill: 'yellow_circle',
    outcomes: { cyan_diamond: 1.8, yellow_circle: 1.15, green_triangle: 2.4 },
    chosenMultiplier: 1.15,
    outcome: 'loss',
    payout: 0,
    timestamp: Date.now() - 240000,
  },
  {
    id: 'drill-demo-4',
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: 5,
    multiplier: 0,
    target: 3.0,
    chosenDrill: 'cyan_diamond',
    outcomes: { cyan_diamond: 1.22, yellow_circle: 1.6, green_triangle: 1.1 },
    chosenMultiplier: 1.22,
    outcome: 'loss',
    payout: 0,
    timestamp: Date.now() - 180000,
  },
  {
    id: 'drill-demo-5',
    gameId: DRILL_GAME_ID,
    gameName: DRILL_GAME_NAME,
    bet: 5,
    multiplier: 2.5,
    target: 2.0,
    chosenDrill: 'yellow_circle',
    outcomes: { cyan_diamond: 1.1, yellow_circle: 2.5, green_triangle: 1.35 },
    chosenMultiplier: 2.5,
    outcome: 'win',
    payout: 10,
    timestamp: Date.now() - 120000,
  },
];

interface DrillAnimationParams {
  outcomes: Record<DrillId, number>;
  target: number;
  turbo: boolean;
  onUpdate: (state: {
    activeMultipliers: Record<DrillId, number>;
    activeDepths: Record<DrillId, number>;
    activeCrashed: Record<DrillId, boolean>;
    activeReachedTarget: Record<DrillId, boolean>;
  }) => void;
  onComplete: () => void;
}

/**
 * Runs the drill animation in two distinct, suspense-building phases:
 * Phase 1 (Warmup): The drills rev up and spin furiously at the surface (depth 0, 1.00x),
 * throwing sparks and building tension before breaking ground.
 * Phase 2 (Descent): Drills smoothly plunge into the shaft. Drills that crash are given
 * a minimum descent window (staggered by multiplier) so even 1.08x at high target (e.g. 100x)
 * drills visibly into the bedrock rather than halting instantaneously on frame 1.
 */
function runDrillAnimation({ outcomes, target, turbo, onUpdate, onComplete }: DrillAnimationParams) {
  const WARMUP_MS = turbo ? 220 : 550;
  const DESCENT_MS = turbo ? 650 : 2000;
  const startTime = performance.now();

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;

    if (elapsed < WARMUP_MS) {
      // Warm-up phase: spinning at top surface with sparks, depth locked at 0
      onUpdate({
        activeMultipliers: { ...INITIAL_MULTIPLIERS },
        activeDepths: { ...INITIAL_DEPTHS },
        activeCrashed: { ...INITIAL_CRASHED },
        activeReachedTarget: { ...INITIAL_REACHED },
      });
      requestAnimationFrame(animate);
      return;
    }

    const descentElapsed = elapsed - WARMUP_MS;
    const progress = Math.min(1, descentElapsed / DESCENT_MS);

    const updatedMultipliers: Record<DrillId, number> = { ...INITIAL_MULTIPLIERS };
    const updatedDepths: Record<DrillId, number> = { ...INITIAL_DEPTHS };
    const updatedCrashed: Record<DrillId, boolean> = { ...INITIAL_CRASHED };
    const updatedReached: Record<DrillId, boolean> = { ...INITIAL_REACHED };

    for (const id of DRILL_IDS) {
      const finalVal = outcomes[id] ?? 1.0;
      const isTargetHit = finalVal >= target;

      if (!isTargetHit) {
        // Crashes before target.
        // Stagger crash times between 40% and 85% of descent duration based on final multiplier:
        const ratio = Math.max(0, Math.min(1, Math.log(finalVal) / Math.max(0.001, Math.log(target))));
        const tCrash = 0.40 + 0.45 * Math.pow(ratio, 0.45);
        const finalDepth = multiplierToDepthPercent(finalVal, target);

        if (progress < tCrash) {
          const u = progress / tCrash;
          const currentVal = round2(1.0 + (finalVal - 1.0) * Math.pow(u, 1.25));
          const currentDepth = round2(finalDepth * Math.pow(u, 1.1));

          updatedMultipliers[id] = currentVal;
          updatedDepths[id] = currentDepth;
          updatedCrashed[id] = false;
          updatedReached[id] = false;
        } else {
          updatedMultipliers[id] = finalVal;
          updatedDepths[id] = finalDepth;
          updatedCrashed[id] = true;
          updatedReached[id] = false;
        }
      } else {
        // Hits or exceeds target line (68% depth)
        const tTarget = 0.82;
        const targetDepth = 68;
        const finalDepth = multiplierToDepthPercent(finalVal, target);

        if (progress < tTarget) {
          const u = progress / tTarget;
          const currentVal = round2(1.0 + (target - 1.0) * Math.pow(u, 1.25));
          const currentDepth = round2(targetDepth * Math.pow(u, 1.1));

          updatedMultipliers[id] = currentVal;
          updatedDepths[id] = currentDepth;
          updatedCrashed[id] = false;
          updatedReached[id] = false;
        } else {
          const uExtra = Math.min(1, (progress - tTarget) / (1 - tTarget));
          const currentVal = round2(target + (finalVal - target) * Math.pow(uExtra, 0.9));
          const currentDepth = round2(targetDepth + (finalDepth - targetDepth) * uExtra);

          updatedMultipliers[id] = currentVal;
          updatedDepths[id] = currentDepth;
          updatedCrashed[id] = false;
          updatedReached[id] = true;
        }
      }
    }

    onUpdate({
      activeMultipliers: updatedMultipliers,
      activeDepths: updatedDepths,
      activeCrashed: updatedCrashed,
      activeReachedTarget: updatedReached,
    });

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete();
    }
  };

  requestAnimationFrame(animate);
}

export const useDrillStore = create<DrillState>()(
  persist(
    subscribeWithSelector((set, get) => ({
      betInput: 5,
      target: 2.0,
      chosenDrill: 'cyan_diamond',
      turbo: false,

      status: 'idle',
      activeMultipliers: { ...INITIAL_MULTIPLIERS },
      activeDepths: { ...INITIAL_DEPTHS },
      activeCrashed: { ...INITIAL_CRASHED },
      activeReachedTarget: { ...INITIAL_REACHED },

      lastOutcomes: null,
      lastResult: null,

      history: [],
      demoHistory: [...DEFAULT_DEMO_ROUNDS],
      isRequesting: false,
      error: null,

      clearDemoSession: () => set({ demoHistory: [] }),
      clearError: () => set({ error: null }),

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      setTarget: (v) => set({ target: clampTarget(v) }),
      setChosenDrill: (drill) => {
        if (get().status !== 'drilling') {
          set({
            chosenDrill: drill,
            status: 'idle',
            activeMultipliers: { ...INITIAL_MULTIPLIERS },
            activeDepths: { ...INITIAL_DEPTHS },
            activeCrashed: { ...INITIAL_CRASHED },
            activeReachedTarget: { ...INITIAL_REACHED },
            lastResult: null,
          });
        }
      },
      toggleTurbo: () => set((s) => ({ turbo: !s.turbo })),

      startDrilling: async () => {
        const { status, isRequesting, betInput, target, chosenDrill, turbo } = get();
        if (status === 'drilling' || isRequesting) return;
        if (betInput <= 0) return;

        const isDemo = isDemoSession();

        if (isDemo) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return;
          }

          const fair = beginFairRound(DRILL_GAME_ID);
          const outcomes: Record<DrillId, number> = {
            cyan_diamond: generateDrillMultiplier(fair.random),
            yellow_circle: generateDrillMultiplier(fair.random),
            green_triangle: generateDrillMultiplier(fair.random),
          };

          const chosenCrash = outcomes[chosenDrill];
          const won = chosenCrash >= target;
          const payout = won ? round2(betInput * target) : 0;

          set({
            status: 'drilling',
            activeMultipliers: { ...INITIAL_MULTIPLIERS },
            activeDepths: { ...INITIAL_DEPTHS },
            activeCrashed: { ...INITIAL_CRASHED },
            activeReachedTarget: { ...INITIAL_REACHED },
            lastOutcomes: outcomes,
            lastResult: null,
            error: null,
          });

          runDrillAnimation({
            outcomes,
            target,
            turbo,
            onUpdate: (animState) => set(animState),
            onComplete: () => {
              if (won) {
                getPlatform().wallet.credit(payout);
              }

              const round: DrillRound = {
                id: uid(),
                gameId: DRILL_GAME_ID,
                gameName: DRILL_GAME_NAME,
                bet: betInput,
                multiplier: won ? target : 0,
                target,
                chosenDrill,
                outcomes,
                chosenMultiplier: chosenCrash,
                outcome: won ? 'win' : 'loss',
                payout,
                timestamp: Date.now(),
                serverSeed: fair.seeds.serverSeed,
                serverSeedHash: fair.seeds.serverSeedHash,
                clientSeed: fair.seeds.clientSeed,
                nonce: fair.seeds.nonce,
              };

              const result: DrillResult = {
                outcome: won ? 'win' : 'loss',
                amount: won ? payout : betInput,
                target,
                chosenDrill,
                chosenMultiplier: chosenCrash,
                payout,
              };

              recordFairRound({
                gameId: DRILL_GAME_ID,
                gameName: DRILL_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: won ? target : 0,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: drillResultOf(round),
                seeds: fair.seeds,
              });
              clearFairRoundsFor(DRILL_GAME_ID);

              set((s) => ({
                status: 'settled',
                lastResult: result,
                demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
              }));
            },
          });
          return;
        }

        // Live / Authenticated Mode
        set({ isRequesting: true, error: null });

        const ok = getPlatform().wallet.deduct(betInput);
        if (!ok) {
          set({ isRequesting: false, error: 'Insufficient balance' });
          return;
        }

        try {
          const response = await createDrillBet({
            betAmount: betInput,
            target,
            chosenDrill,
          });

          if (!response?.success || !response.data) {
            throw new Error(response?.message || 'Game request failed.');
          }

          const {
            bet: betData,
            result: apiResult,
            wallet: walletData,
            fairness: fairnessData,
          } = response.data;

          beginServerFairRound(DRILL_GAME_ID, String(betData.id));

          const outcomes: Record<DrillId, number> = apiResult.outcomes || {
            cyan_diamond: Number(apiResult.multiplier || 1.5),
            yellow_circle: Number(1.2),
            green_triangle: Number(2.1),
          };

          const chosenCrash = outcomes[chosenDrill] ?? Number(apiResult.multiplier);
          const won = apiResult.isWin ?? (chosenCrash >= target);
          const payout = won ? Number(apiResult.payout ?? betInput * target) : 0;

          set({
            status: 'drilling',
            activeMultipliers: { ...INITIAL_MULTIPLIERS },
            activeDepths: { ...INITIAL_DEPTHS },
            activeCrashed: { ...INITIAL_CRASHED },
            activeReachedTarget: { ...INITIAL_REACHED },
            lastOutcomes: outcomes,
            lastResult: null,
          });

          runDrillAnimation({
            outcomes,
            target,
            turbo,
            onUpdate: (animState) => set(animState),
            onComplete: () => {
              const finalBalance = Number(walletData?.balance);
              if (!Number.isNaN(finalBalance)) {
                syncUserBalance(finalBalance);
              }

              const round: DrillRound = {
                id: String(betData.id || uid()),
                gameId: DRILL_GAME_ID,
                gameName: DRILL_GAME_NAME,
                bet: betInput,
                multiplier: won ? target : 0,
                target,
                chosenDrill,
                outcomes,
                chosenMultiplier: chosenCrash,
                outcome: won ? 'win' : 'loss',
                payout,
                timestamp: Date.now(),
                serverSeed: fairnessData?.serverSeed,
                serverSeedHash: fairnessData?.serverSeedHash,
                clientSeed: fairnessData?.clientSeed,
                nonce: fairnessData?.nonce,
              };

              const result: DrillResult = {
                outcome: won ? 'win' : 'loss',
                amount: won ? payout : betInput,
                target,
                chosenDrill,
                chosenMultiplier: chosenCrash,
                payout,
              };

              recordFairRound({
                gameId: DRILL_GAME_ID,
                gameName: DRILL_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: won ? target : 0,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: drillResultOf(round),
                seeds: serverSeedsOf(fairnessData, betData, apiResult, round),
              });
              clearFairRoundsFor(DRILL_GAME_ID);

              set((s) => ({
                status: 'settled',
                isRequesting: false,
                lastResult: result,
                history: [round, ...s.history].slice(0, HISTORY_SIZE),
              }));
            },
          });
        } catch (err: any) {
          adjustUserBalance(betInput); // Revert optimistic deduction
          const message =
            err.response?.data?.message ||
            err.message ||
            'Game request failed. Please try again.';
          set({
            isRequesting: false,
            status: 'idle',
            error: message,
          });
        }
      },

      fetchHistory: async () => {
        if (isDemoSession()) return;
        try {
          const response = await fetchDrillHistory({ limit: 50 });
          if (response?.success && response.data) {
            const items = Array.isArray(response.data.items)
              ? response.data.items
              : Array.isArray(response.data)
                ? response.data
                : [];
            set({ history: items.map(mapBetToDrillRound) });
          }
        } catch {
          // history fetch ignore
        }
      },

      reset: () =>
        set({
          status: 'idle',
          activeMultipliers: { ...INITIAL_MULTIPLIERS },
          activeDepths: { ...INITIAL_DEPTHS },
          activeCrashed: { ...INITIAL_CRASHED },
          activeReachedTarget: { ...INITIAL_REACHED },
          lastResult: null,
          error: null,
        }),
    })),
    {
      name: 'winpeer-drill-history',
      version: 1,
      partialize: (s) => ({
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        betInput: s.betInput,
        target: s.target,
        chosenDrill: s.chosenDrill,
        turbo: s.turbo,
      }),
    },
  ),
);

onDemoModeChange((enabled) => {
  const store = useDrillStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useDrillStore.setState({ history: [] });
}, DRILL_GAME_ID);
