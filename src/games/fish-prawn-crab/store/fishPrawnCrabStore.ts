import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  FishPrawnCrabBetKey,
  FishPrawnCrabBets,
  FishPrawnCrabDice,
  FishPrawnCrabPhase,
  FishPrawnCrabResult,
  FishPrawnCrabRoadEntry,
  FishPrawnCrabRound,
} from '../types';
import { drawDice, settleBets } from '../utils/fishPrawnCrab';
import { getPlatform, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { abandonFairRound, beginFairRound, recordFairRound, type FairSeedInfo } from '../../core/fair';
import { FISH_PRAWN_CRAB_GAME_ID, FISH_PRAWN_CRAB_GAME_NAME, fishPrawnCrabResultOf } from '../fair';

const HISTORY_SIZE = 50;
/** Latest rolls, for the share strip and the recent rolls. */
const ROAD_SIZE = 40;
/** How long the board stays open for bets. */
export const BET_MS = 12_000;
/** Seconds from a roll's start until each die lands. */
export const DIE_LANDS_S = [1.2, 1.5, 1.8] as const;
/** The dice tumble in the middle of the stage and land one after another; the round settles a beat after the last. */
export const ROLL_MS = 2_500;
/** Once it has settled, how long the dice stay over the board before it lights up the spots that paid. */
export const RESULT_HOLD_MS = 800;
/** The same when the player had a stake: long enough to read the popup under the dice. */
export const POPUP_HOLD_MS = 1_800;
/** How long the result shows in all (the board's paying spots, for the time left after the hold) before the next round opens. */
export const RESULT_MS = 4_500;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The pending step of the round loop (bets close, settle, next round). */
let timer: number | null = null;
/** True while the stage is mounted and rounds keep coming. */
let running = false;
/** Seeds of the roll in progress, when it carries a stake (its dice are drawn from them). */
let rollFairSeeds: FairSeedInfo | null = null;

export interface FishPrawnCrabState {
  /** What one click on a spot stakes. */
  amount: number;

  phase: FishPrawnCrabPhase;
  /** When the betting window or the result shown ends (ms epoch); null while rolling. */
  phaseEndsAt: number | null;

  bets: FishPrawnCrabBets;
  totalStake: number;

  /** The dice as they lie: the latest roll's faces (they change as a roll starts). */
  dice: FishPrawnCrabDice;
  /** Bumps with every roll, so the stage tumbles the dice once per roll. */
  rollId: number;
  /** The player's own settlement of the round, when they had a stake. */
  lastResult: FishPrawnCrabResult | null;
  road: FishPrawnCrabRoadEntry[];
  history: FishPrawnCrabRound[];

  error: string | null;

  setAmount: (v: number) => void;
  placeBet: (key: FishPrawnCrabBetKey) => void;
  /** Takes the amount back off a spot, down to nothing. */
  reduceBet: (key: FishPrawnCrabBetKey) => void;
  removeBet: (key: FishPrawnCrabBetKey) => void;
  clearBets: () => void;
  /** Starts the round loop (the stage mounting). */
  start: () => void;
  /** Stops it (the stage unmounting): open bets are refunded, a roll in progress settles. */
  stop: () => void;
}

export const useFishPrawnCrabStore = create<FishPrawnCrabState>()(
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

      const openBetting = () => {
        set({
          phase: 'betting',
          phaseEndsAt: Date.now() + BET_MS,
          bets: {},
          totalStake: 0,
          lastResult: null,
          error: null,
        });
        schedule(roll, BET_MS);
      };

      const roll = () => {
        let random: () => number = Math.random;
        if (get().totalStake > 0) {
          const fair = beginFairRound(FISH_PRAWN_CRAB_GAME_ID);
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

        let lastResult: FishPrawnCrabResult | null = null;
        let history = s.history;

        if (s.totalStake > 0) {
          const { totalPayout, paying } = settleBets(s.bets, s.dice);
          refund(totalPayout);
          const kind: FishPrawnCrabResult['kind'] =
            totalPayout > s.totalStake ? 'win' : totalPayout === s.totalStake ? 'push' : 'loss';
          lastResult = { kind, dice: s.dice, totalStake: s.totalStake, payout: totalPayout, paying };

          const round: FishPrawnCrabRound = {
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
            gameId: FISH_PRAWN_CRAB_GAME_ID,
            gameName: FISH_PRAWN_CRAB_GAME_NAME,
            id: round.id,
            bet: round.totalStake,
            multiplier: round2(round.payout / round.totalStake),
            payout: round.payout,
            outcome: kind,
            timestamp: round.timestamp,
            result: fishPrawnCrabResultOf(round),
            seeds: rollFairSeeds,
          });
          rollFairSeeds = null;
          history = [round, ...s.history].slice(0, HISTORY_SIZE);
        }

        set({
          phase: 'result',
          phaseEndsAt: Date.now() + RESULT_MS,
          lastResult,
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

        dice: ['fish', 'prawn', 'crab'],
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

        start: () => {
          if (running) return;
          running = true;
          openBetting();
        },

        stop: () => {
          running = false;
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          const s = get();
          if (s.phase === 'betting') {
            refund(s.totalStake);
            set({ bets: {}, totalStake: 0, phaseEndsAt: null });
          } else if (s.phase === 'rolling') {
            settle();
          }
        },
      };
    },
    {
      name: 'winpeer-fish-prawn-crab',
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
  const s = useFishPrawnCrabStore.getState();
  if (s.phase === 'result' || s.totalStake <= 0) return;
  if (rollFairSeeds) {
    abandonFairRound(FISH_PRAWN_CRAB_GAME_ID);
    rollFairSeeds = null;
  }
  useFishPrawnCrabStore.setState({
    bets: {},
    totalStake: 0,
    error: 'Demo mode was switched: the bets on the board were void.',
  });
}, FISH_PRAWN_CRAB_GAME_ID);
