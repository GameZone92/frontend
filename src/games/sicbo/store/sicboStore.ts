import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  SicBoBetKey,
  SicBoBets,
  SicBoDice,
  SicBoPhase,
  SicBoResult,
  SicBoRoadEntry,
  SicBoRound,
  SicBoTablePlayer,
  SicBoTopWinner,
} from '../types';
import { drawDice, settleBets } from '../utils/sicbo';
import { planTable, tableHasBots } from '../services/sicboTable';
import { getPlatform, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { abandonFairRound, beginFairRound, recordFairRound, type FairSeedInfo } from '../../core/fair';
import { SICBO_GAME_ID, SICBO_GAME_NAME, sicBoResultOf } from '../fair';

const HISTORY_SIZE = 50;
/** Latest rolls, for the recent results and the roll list. */
const ROAD_SIZE = 40;
/** How long the board stays open for bets. */
export const BET_MS = 12_000;
/** The countdown turns urgent (and the warning ticks) for its last seconds. */
export const URGENT_S = 3;
/** The roll, from the shaker lifting to the round settling: it shakes, slams down and the dice land under the dome. */
export const ROLL_MS = 2_600;
/** Seconds from a roll's start until the shaker has slammed back down and settled. */
export const SHAKE_S = 1.7;
/** Seconds from a roll's start until the shaker hits the table (the dice stop rattling then). */
export const SLAM_S = 1.5;
/** Seconds from a roll's start until each die comes to rest, one after another, after the slam (all before `ROLL_MS`). */
export const DIE_LANDS_S = [1.85, 2.0, 2.15] as const;
/** How long the result shows (the dice uncovered, the paying spots lit) before the next round opens. */
export const RESULT_MS = 5_000;
/** How long the player's own result pops up over the shaker. */
export const POPUP_MS = 2_200;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The pending step of the round loop (bets close, settle, next round). */
let timer: number | null = null;
/** The other players' bets still to come this round. */
let tableTimers: number[] = [];
/** True while the stage is mounted and rounds keep coming. */
let running = false;
/** Seeds of the roll in progress, when it carries a stake (its dice are drawn from them). */
let rollFairSeeds: FairSeedInfo | null = null;

const clearTableTimers = () => {
  tableTimers.forEach((t) => window.clearTimeout(t));
  tableTimers = [];
};

export interface SicBoState {
  /** What one click on a spot stakes. */
  amount: number;

  phase: SicBoPhase;
  /** When the betting window or the result shown ends (ms epoch); null while rolling. */
  phaseEndsAt: number | null;

  /** The player's own stakes. */
  bets: SicBoBets;
  totalStake: number;

  /** The other players this round, in the order they sat down. */
  table: SicBoTablePlayer[];
  /** The other players' stakes, summed by spot. */
  tableTotals: SicBoBets;
  /** The round's biggest net winner, once it settles (null when nobody came out ahead). */
  topWinner: SicBoTopWinner | null;

  /** The dice as they lie: the latest roll's faces (they change as a roll starts). */
  dice: SicBoDice;
  /** Bumps with every roll, so the shaker rattles once per roll. */
  rollId: number;
  /** The player's own settlement of the round, when they had a stake. */
  lastResult: SicBoResult | null;
  road: SicBoRoadEntry[];
  history: SicBoRound[];

  error: string | null;

  setAmount: (v: number) => void;
  placeBet: (key: SicBoBetKey) => void;
  /** Takes the amount back off a spot, down to nothing. */
  reduceBet: (key: SicBoBetKey) => void;
  removeBet: (key: SicBoBetKey) => void;
  clearBets: () => void;
  /** Another player's bet reaches the table (from the simulated table now, a live room later). */
  addTableBet: (bet: { playerId: string; name: string; key: SicBoBetKey; amount: number }) => void;
  /** Starts the round loop (the stage mounting). */
  start: () => void;
  /** Stops it (the stage unmounting): open bets are refunded, a roll in progress settles. */
  stop: () => void;
}

export const useSicBoStore = create<SicBoState>()(
  persist(
    (set, get) => {
      const schedule = (fn: () => void, ms: number) => {
        if (timer !== null) window.clearTimeout(timer);
        timer = window.setTimeout(fn, ms);
      };

      const fail = (error: string) => set({ error });

      /** Takes `amount` from the wallet for a bet; false (with an error) when it can't. */
      const take = (amount: number): boolean => {
        const platform = getPlatform();
        if (!platform.session.isAuthed()) {
          fail('Please sign in or enable demo play to place a bet.');
          return false;
        }
        if (amount > platform.wallet.getBalance() || !platform.wallet.deduct(amount)) {
          fail('Insufficient balance');
          return false;
        }
        return true;
      };

      const refund = (amount: number) => {
        if (amount > 0) getPlatform().wallet.credit(amount);
      };

      const seatTable = () => {
        clearTableTimers();
        if (!tableHasBots()) return;
        for (const planned of planTable(BET_MS)) {
          const { at, ...bet } = planned;
          tableTimers.push(window.setTimeout(() => get().addTableBet(bet), at));
        }
      };

      const openBetting = () => {
        set({
          phase: 'betting',
          phaseEndsAt: Date.now() + BET_MS,
          bets: {},
          totalStake: 0,
          table: [],
          tableTotals: {},
          topWinner: null,
          lastResult: null,
          error: null,
        });
        seatTable();
        schedule(roll, BET_MS);
      };

      const roll = () => {
        clearTableTimers();
        let random: () => number = Math.random;
        if (get().totalStake > 0) {
          const fair = beginFairRound(SICBO_GAME_ID);
          rollFairSeeds = fair.seeds;
          random = fair.random;
        }
        const dice = drawDice(random);
        set((s) => ({ phase: 'rolling', phaseEndsAt: null, dice, rollId: s.rollId + 1 }));
        schedule(settle, ROLL_MS);
      };

      const settle = () => {
        const s = get();
        if (s.phase !== 'rolling') return;

        let lastResult: SicBoResult | null = null;
        let history = s.history;

        if (s.totalStake > 0) {
          const { totalPayout, paying } = settleBets(s.bets, s.dice);
          refund(totalPayout);
          const kind: SicBoResult['kind'] =
            totalPayout > s.totalStake ? 'win' : totalPayout === s.totalStake ? 'push' : 'loss';
          lastResult = { kind, dice: s.dice, totalStake: s.totalStake, payout: totalPayout, paying };

          const round: SicBoRound = {
            id: uid(),
            dice: s.dice,
            bets: s.bets,
            totalStake: s.totalStake,
            payout: totalPayout,
            timestamp: Date.now(),
            serverSeed: rollFairSeeds?.serverSeed ?? undefined,
            serverSeedHash: rollFairSeeds?.serverSeedHash,
            clientSeed: rollFairSeeds?.clientSeed,
            nonce: rollFairSeeds?.nonce,
          };
          recordFairRound({
            gameId: SICBO_GAME_ID,
            gameName: SICBO_GAME_NAME,
            id: round.id,
            bet: round.totalStake,
            multiplier: round2(round.payout / round.totalStake),
            payout: round.payout,
            outcome: kind,
            timestamp: round.timestamp,
            result: sicBoResultOf(round),
            seeds: rollFairSeeds,
          });
          rollFairSeeds = null;
          history = [round, ...s.history].slice(0, HISTORY_SIZE);
        }

        const table = s.table.map((p) => ({ ...p, payout: settleBets(p.bets, s.dice).totalPayout }));

        // The biggest net winner at the table, the player included.
        const you = getPlatform().session.getUserName?.() || 'You';
        const contenders: SicBoTopWinner[] = [
          ...table.map((p) => ({ name: p.name, isYou: false, profit: round2((p.payout ?? 0) - p.totalStake) })),
          ...(lastResult
            ? [{ name: you, isYou: true, profit: round2(lastResult.payout - lastResult.totalStake) }]
            : []),
        ];
        const topWinner = contenders.reduce<SicBoTopWinner | null>(
          (best, c) => (c.profit > 0 && (!best || c.profit > best.profit) ? c : best),
          null,
        );

        set({
          phase: 'result',
          phaseEndsAt: Date.now() + RESULT_MS,
          lastResult,
          table,
          topWinner,
          road: [{ id: uid(), dice: s.dice }, ...s.road].slice(0, ROAD_SIZE),
          history,
        });
        if (running) schedule(openBetting, RESULT_MS);
      };

      return {
        amount: 10,

        phase: 'betting',
        phaseEndsAt: null,

        bets: {},
        totalStake: 0,

        table: [],
        tableTotals: {},
        topWinner: null,

        dice: [1, 3, 5],
        rollId: 0,
        lastResult: null,
        road: [],
        history: [],

        error: null,

        setAmount: (v) => set({ amount: Math.max(0, round2(v)), error: null }),

        placeBet: (key) => {
          const s = get();
          if (s.phase !== 'betting') {
            fail('Bets are closed — wait for the next round.');
            return;
          }
          if (s.amount <= 0 || !take(s.amount)) return;
          set({
            bets: { ...s.bets, [key]: round2((s.bets[key] ?? 0) + s.amount) },
            totalStake: round2(s.totalStake + s.amount),
            error: null,
          });
        },

        reduceBet: (key) => {
          const s = get();
          const stake = s.bets[key] ?? 0;
          if (s.phase !== 'betting' || stake <= 0) return;
          // With no amount set there's nothing to step by: the chip comes off whole.
          const taken = s.amount > 0 ? Math.min(s.amount, stake) : stake;
          const left = round2(stake - taken);
          refund(round2(taken));
          const bets = { ...s.bets };
          if (left > 0) bets[key] = left;
          else delete bets[key];
          set({ bets, totalStake: round2(s.totalStake - taken), error: null });
        },

        removeBet: (key) => {
          const s = get();
          const stake = s.bets[key] ?? 0;
          if (s.phase !== 'betting' || stake <= 0) return;
          refund(stake);
          const bets = { ...s.bets };
          delete bets[key];
          set({ bets, totalStake: round2(s.totalStake - stake), error: null });
        },

        clearBets: () => {
          const s = get();
          if (s.phase !== 'betting' || s.totalStake <= 0) return;
          refund(s.totalStake);
          set({ bets: {}, totalStake: 0, error: null });
        },

        addTableBet: ({ playerId, name, key, amount }) => {
          const s = get();
          if (s.phase !== 'betting' || amount <= 0) return;
          const seated = s.table.some((p) => p.id === playerId);
          const table = seated
            ? s.table.map((p) =>
                p.id === playerId
                  ? {
                      ...p,
                      bets: { ...p.bets, [key]: round2((p.bets[key] ?? 0) + amount) },
                      totalStake: round2(p.totalStake + amount),
                    }
                  : p,
              )
            : [
                ...s.table,
                { id: playerId, name, isYou: false, bets: { [key]: amount }, totalStake: amount, payout: null },
              ];
          set({
            table,
            tableTotals: { ...s.tableTotals, [key]: round2((s.tableTotals[key] ?? 0) + amount) },
          });
        },

        start: () => {
          if (running) return;
          running = true;
          openBetting();
        },

        stop: () => {
          running = false;
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          clearTableTimers();
          const s = get();
          if (s.phase === 'betting') {
            refund(s.totalStake);
            set({ bets: {}, totalStake: 0, table: [], tableTotals: {}, phaseEndsAt: null });
          } else if (s.phase === 'rolling') {
            settle();
          }
        },
      };
    },
    {
      name: 'winpeer-sicbo',
      version: 1,
      partialize: (s) => ({
        amount: s.amount,
        dice: s.dice,
        history: s.history.slice(0, HISTORY_SIZE),
        road: s.road,
      }),
    },
  ),
);

// Stakes still on the board came out of the wallet demo mode just switched
// away from: void them rather than pay the round into the other wallet.
onDemoModeChange(() => {
  const s = useSicBoStore.getState();
  if (s.phase === 'result' || s.totalStake <= 0) return;
  if (rollFairSeeds) {
    abandonFairRound(SICBO_GAME_ID);
    rollFairSeeds = null;
  }
  useSicBoStore.setState({
    bets: {},
    totalStake: 0,
    error: 'Demo mode was switched: your bets on the board were void.',
  });
}, SICBO_GAME_ID);
