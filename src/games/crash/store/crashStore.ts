import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { FakePlayer, GameStatus, Round } from '../types';
import { generateCrashPoint } from '../utils/crash';
import { generateFakePlayers } from '../utils/fakePlayers';
import { getPlatform, isDemoSession } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { abandonFairRound, beginFairRound, recordFairRound, type FairSeedInfo } from '../../core/fair';
import { CRASH_GAME_ID, CRASH_GAME_NAME } from '../fair';

const HISTORY_SIZE = 100;

/** Seeds of the round in flight (its crash point is drawn from them). */
let roundFairSeeds: FairSeedInfo | null = null;
const COUNTDOWN_MS = 10000;
const POST_CRASH_MS = 2500;

export interface CrashGameState {
  betInput: number;
  autoCashout: number | null;
  autoBet: boolean;

  status: GameStatus;
  multiplier: number;
  crashPoint: number | null;
  countdownEndsAt: number | null;
  roundStartedAt: number | null;

  activeBet: number | null;
  cashedOutAt: number | null;

  history: Round[];
  fakePlayers: FakePlayer[];

  lastResult: {
    kind: 'win' | 'loss';
    amount: number;
    multiplier: number;
  } | null;

  setBetInput: (v: number) => void;
  setAutoCashout: (v: number | null) => void;
  toggleAutoBet: () => void;
  placeBet: () => void;
  startCountdown: () => void;
  startRound: () => void;
  tick: (multiplier: number) => void;
  cashOut: () => void;
  crash: () => void;
  resetForNextRound: () => void;
}

export const useCrashStore = create<CrashGameState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,
        autoCashout: 2,
        autoBet: false,

        status: 'idle',
        multiplier: 1,
        crashPoint: null,
        countdownEndsAt: null,
        roundStartedAt: null,

        activeBet: null,
        cashedOutAt: null,

        history: [],
        fakePlayers: [],
        lastResult: null,

        setBetInput: (v) =>
          set({ betInput: Math.max(0, Math.round(v * 100) / 100) }),
        setAutoCashout: (v) =>
          set({
            autoCashout:
              v == null ? null : Math.max(1.01, Math.round(v * 100) / 100),
          }),
        toggleAutoBet: () => {
          const next = !get().autoBet;
          set({ autoBet: next });
          // Turning it on during the idle/countdown window bets right away
          // instead of waiting for the following round.
          if (next) get().placeBet();
        },

        placeBet: () => {
          const { status, betInput, activeBet } = get();
          if (status !== 'idle' && status !== 'countdown') return;
          if (activeBet != null) return;
          if (betInput <= 0) return;
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) return;
          set({ activeBet: betInput, cashedOutAt: null });
          if (status === 'idle') {
            get().startCountdown();
          }
        },

        startCountdown: () => {
          if (get().status !== 'idle') return;
          set({
            status: 'countdown',
            multiplier: 1,
            crashPoint: null,
            countdownEndsAt: Date.now() + COUNTDOWN_MS,
            cashedOutAt: null,
            lastResult: null,
            fakePlayers: [],
          });

          const totalPlayers = 8 + Math.floor(Math.random() * 6);
          const spreadMs = COUNTDOWN_MS * 0.78;
          for (let i = 0; i < totalPlayers; i += 1) {
            const baseDelay = (i / totalPlayers) * spreadMs;
            const jitter = Math.random() * 320;
            window.setTimeout(
              () => {
                if (get().status !== 'countdown') return;
                const next = generateFakePlayers(1);
                if (next.length === 0) return;
                set((s) => ({ fakePlayers: [...s.fakePlayers, ...next] }));
              },
              Math.floor(baseDelay + jitter),
            );
          }
        },

        startRound: () => {
          if (get().status !== 'countdown') return;
          const fair = beginFairRound(CRASH_GAME_ID);
          roundFairSeeds = fair.seeds;
          // Crash rounds run without a bet too; only a round the player is in blocks rotation.
          if (get().activeBet == null) abandonFairRound(CRASH_GAME_ID);
          const crashPoint = generateCrashPoint(fair.random);
          set({
            status: 'running',
            multiplier: 1,
            crashPoint,
            countdownEndsAt: null,
            roundStartedAt: performance.now(),
          });
        },

        tick: (m) => {
          const s = get();
          if (s.status !== 'running') return;

          let players = s.fakePlayers;
          let mutated = false;
          for (let i = 0; i < players.length; i += 1) {
            const p = players[i]!;
            if (p.status === 'playing' && m >= p.cashOutTarget) {
              if (!mutated) {
                players = players.slice();
                mutated = true;
              }
              players[i] = { ...p, status: 'cashed', cashedOutAt: m };
            }
          }

          const patch: Partial<CrashGameState> = { multiplier: m };
          if (mutated) patch.fakePlayers = players;
          set(patch);

          const { autoCashout, activeBet, cashedOutAt } = s;
          if (
            autoCashout != null &&
            activeBet != null &&
            cashedOutAt == null &&
            m >= autoCashout
          ) {
            get().cashOut();
          }
        },

        cashOut: () => {
          const s = get();
          if (s.status !== 'running') return;
          if (s.activeBet == null || s.cashedOutAt != null) return;
          const m = s.multiplier;
          const payout = Math.round(s.activeBet * m * 100) / 100;
          getPlatform().wallet.credit(payout);
          set({
            cashedOutAt: m,
            lastResult: { kind: 'win', amount: payout, multiplier: m },
          });
        },

        crash: () => {
          const s = get();
          if (s.status !== 'running') return;
          const cp = s.crashPoint ?? s.multiplier;

          // Crash rounds run continuously whether or not this player bet on
          // them. A round with no bet is never a transaction: don't record
          // it, don't post it and don't add it to the history table.
          if (s.activeBet == null) {
            roundFairSeeds = null;
            set({ status: 'crashed', multiplier: cp, fakePlayers: [] });
            window.setTimeout(() => {
              get().resetForNextRound();
            }, POST_CRASH_MS);
            return;
          }

          const round: Round = {
            id: uid(),
            crashPoint: cp,
            bet: s.activeBet,
            cashedOutAt: s.cashedOutAt,
            payout:
              s.cashedOutAt != null
                ? Math.round(s.activeBet * s.cashedOutAt * 100) / 100
                : 0,
            timestamp: Date.now(),
          };

          const lostThisRound =
            s.cashedOutAt == null
              ? { kind: 'loss' as const, amount: s.activeBet, multiplier: cp }
              : s.lastResult;

          recordFairRound({
            gameId: CRASH_GAME_ID,
            gameName: CRASH_GAME_NAME,
            id: round.id,
            bet: round.bet,
            multiplier: round.cashedOutAt ?? 0,
            payout: round.payout,
            outcome: round.cashedOutAt != null ? 'win' : 'loss',
            timestamp: round.timestamp,
            result: { crashPoint: cp, cashedOutAt: round.cashedOutAt },
            seeds: roundFairSeeds,
          });
          roundFairSeeds = null;

          const isDemo = isDemoSession();
          set({
            status: 'crashed',
            multiplier: cp,
            // Demo rounds are discarded in the frontend too: never shown in
            // My Bets, never persisted locally.
            history: isDemo ? s.history : [round, ...s.history].slice(0, HISTORY_SIZE),
            fakePlayers: [],
            lastResult: lostThisRound,
          });

          window.setTimeout(() => {
            get().resetForNextRound();
          }, POST_CRASH_MS);
        },

        resetForNextRound: () => {
          const wasAutoBet = get().autoBet;
          const lastBet = get().betInput;
          const balance = getPlatform().wallet.getBalance();

          set({
            status: 'idle',
            multiplier: 1,
            crashPoint: null,
            roundStartedAt: null,
            countdownEndsAt: null,
            activeBet: null,
            cashedOutAt: null,
          });

          get().startCountdown();

          if (wasAutoBet) {
            if (lastBet > 0 && lastBet <= balance) {
              get().placeBet();
            } else {
              // Can't afford the next bet: switch auto-bet off so it never runs unseen.
              set({ autoBet: false });
            }
          }
        },
      }),
      {
        name: 'winpeer-crash-history',
        version: 1,
        partialize: (s) => ({ history: s.history }),
      },
    ),
  ),
);
