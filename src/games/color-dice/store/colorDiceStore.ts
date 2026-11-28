import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ColorDiceBets,
  ColorDiceColor,
  ColorDiceDice,
  ColorDiceMode,
  ColorDiceOutcome,
  ColorDiceResult,
  ColorDiceRound,
  ColorDiceSpark,
  ColorDiceStatus,
} from '../types';
import { EMPTY_BETS, drawRound, settleBets } from '../utils/colorDice';
import {
  adjustUserBalance,
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  abandonFairRound,
  beginFairRound,
  beginServerFairRound,
  recordFairRound,
  serverSeedsOf,
  type FairSeedInfo,
} from '../../core/fair';
import { COLOR_DICE_GAME_ID, COLOR_DICE_GAME_NAME, colorDiceResultOf } from '../fair';

const HISTORY_SIZE = 50;
/** Latest rolls, for the stats. */
const ROAD_SIZE = 40;
/** On a spark round: the lit color shows before the dice go. */
export const SPARK_MS = 1_200;
/** The dice tumble and land one after another (see the die), then the round settles. */
export const ROLL_MS = 2_000;
/** Between two auto bets, once a round has settled. */
const AUTO_GAP_MS = 900;

const migrateColor = (color: string): ColorDiceColor => {
  if (color === 'red') return 'pink';
  if (color === 'purple') return 'white';
  return color as ColorDiceColor;
};

const migrateBets = (bets?: Record<string, number>): ColorDiceBets => ({
  ...EMPTY_BETS,
  yellow: bets?.yellow ?? 0,
  white: (bets?.white ?? 0) + (bets?.purple ?? 0),
  pink: (bets?.pink ?? 0) + (bets?.red ?? 0),
  blue: bets?.blue ?? 0,
  orange: bets?.orange ?? 0,
  green: bets?.green ?? 0,
});

const migrateOutcome = (outcome: ColorDiceOutcome): ColorDiceOutcome => ({
  dice: outcome.dice.map(migrateColor) as ColorDiceDice,
  spark: outcome.spark ? { ...outcome.spark, color: migrateColor(outcome.spark.color) } : null,
});

const round2 = (n: number) => Math.round(n * 100) / 100;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const errorMessage = (err: any, fallback: string): string =>
  err?.response?.data?.message || err?.message || fallback;

/**
 * Maps a server round (`POST /color/play` → `data.round`, or a `GET /color/history`
 * item) to a round of this store.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapServerRound(r: any): ColorDiceRound {
  const fairness = r?.fairness ?? {};
  const timestamp = Number(r?.timestamp) || new Date(r?.createdAt ?? r?.created_at ?? Date.now()).getTime();
  return {
    id: String(r?.id ?? uid()),
    dice: (Array.isArray(r?.dice) ? r.dice : []).map((d: string) => migrateColor(String(d).toLowerCase())) as ColorDiceDice,
    spark: r?.spark?.color
      ? { color: migrateColor(String(r.spark.color).toLowerCase()), multiplier: Number(r.spark.multiplier) }
      : null,
    bets: migrateBets(r?.bets),
    totalStake: Number(r?.totalStake ?? r?.total_stake ?? 0),
    payout: Number(r?.payout ?? r?.payout_amount ?? 0),
    timestamp,
    serverSeed: fairness.serverSeed ?? r?.server_seed ?? undefined,
    serverSeedHash: fairness.serverSeedHash ?? r?.server_seed_hash,
    clientSeed: fairness.clientSeed ?? r?.client_seed,
    nonce: fairness.nonce !== undefined ? Number(fairness.nonce) : r?.nonce !== undefined ? Number(r.nonce) : undefined,
    seedSource: 'server',
  };
}

/** The pending step of a round (roll, settle) or the next auto bet. */
let timer: number | null = null;
/** The round drawn (demo) or received from the server, until it settles. */
let pending: ColorDiceOutcome | null = null;
/** Seeds of that round. */
let pendingFairSeeds: FairSeedInfo | null = null;
/**
 * The stakes taken for that round, and whether auto placed it (it counts
 * toward the auto session even when auto is stopped mid-roll); null once void
 * (demo mode switched mid-roll). `server` is set for a round the server played:
 * it is already settled there, the store only shows it.
 */
let inFlight: {
  bets: ColorDiceBets;
  totalStake: number;
  auto: boolean;
  server?: { round: ColorDiceRound; balance: number | string | null };
} | null = null;

export interface ColorDiceRoadEntry {
  id: string;
  dice: ColorDiceDice;
  spark: ColorDiceSpark | null;
}

export interface ColorDiceState {
  /** What one click on a color adds to it. */
  amount: number;
  /** Chips on the board: what the next bet stakes on each color (kept between bets). */
  bets: ColorDiceBets;
  totalStake: number;

  status: ColorDiceStatus;
  /** The dice as they lie: the latest roll's faces (they change as a roll starts). */
  dice: ColorDiceDice;
  /** Bumps with every roll, so the stage tumbles the dice once per roll. */
  rollId: number;
  /** The round's spark, from the moment the bet goes in until the board changes. */
  spark: ColorDiceSpark | null;
  /** How the last round came out; cleared when the board changes or the next bet goes in. */
  outcome: ColorDiceOutcome | null;
  /** The player's settlement of that round. */
  lastResult: ColorDiceResult | null;
  road: ColorDiceRoadEntry[];
  /** Server rounds of the signed-in user. */
  history: ColorDiceRound[];
  /** Local rounds of the demo session. */
  demoHistory: ColorDiceRound[];
  /** A bet is on its way to the server. */
  isRequesting: boolean;

  mode: ColorDiceMode;
  /** Auto: bets to place (0 = until stopped), and stop once the session is up / down this much (0 = off). */
  autoBets: number;
  stopOnProfit: number;
  stopOnLoss: number;
  autoRunning: boolean;
  autoPlayed: number;
  /** Auto session's net so far. */
  autoNet: number;

  error: string | null;

  setAmount: (v: number) => void;
  placeBet: (color: ColorDiceColor) => void;
  /** Takes the amount back off a color, down to nothing. */
  reduceBet: (color: ColorDiceColor) => void;
  removeBet: (color: ColorDiceColor) => void;
  clearBets: () => void;
  /** Stakes the board and rolls; false (with an error) when it can't. */
  bet: () => boolean;
  /** Loads the signed-in player's rounds from the server. */
  fetchHistory: () => Promise<void>;
  setMode: (mode: ColorDiceMode) => void;
  setAutoBets: (n: number) => void;
  setStopOnProfit: (v: number) => void;
  setStopOnLoss: (v: number) => void;
  startAuto: () => void;
  stopAuto: () => void;
  /** The stage unmounting: auto stops, a round in play settles at once. */
  stop: () => void;
}

export const useColorDiceStore = create<ColorDiceState>()(
  persist(
    (set, get) => {
      const schedule = (fn: () => void, ms: number) => {
        if (timer !== null) window.clearTimeout(timer);
        timer = window.setTimeout(fn, ms);
      };

      const fail = (error: string) => set({ error });

      /** The board can't change while a round is being placed or played. */
      const locked = (s: ColorDiceState) => s.status !== 'idle' || s.autoRunning || s.isRequesting;

      /**
       * Takes `amount` from the wallet for a bet; false (with an error) when it can't.
       * For a signed-in player this is the optimistic deduction, synced from the
       * server's balance once the round settles.
       */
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

      /** The board changed: the last result stops showing on it. */
      const editBoard = (bets: ColorDiceBets) =>
        set({
          bets,
          totalStake: round2(Object.values(bets).reduce((sum, v) => sum + v, 0)),
          outcome: null,
          lastResult: null,
          spark: null,
          error: null,
        });

      /** The outcome is known (`pending`): show the spark if any, then roll. */
      const play = () => {
        set({ error: null, outcome: null, lastResult: null, spark: pending!.spark });
        if (pending!.spark) {
          set({ status: 'spark' });
          schedule(roll, SPARK_MS);
        } else {
          roll();
        }
      };

      const roll = () => {
        if (!pending) return;
        set((s) => ({ status: 'rolling', dice: pending!.dice, rollId: s.rollId + 1 }));
        schedule(settle, ROLL_MS);
      };

      const settle = () => {
        const outcome = pending;
        if (!outcome) return;
        pending = null;
        const stake = inFlight;
        inFlight = null;
        const s = get();

        let lastResult: ColorDiceResult | null = null;
        let history = s.history;
        let demoHistory = s.demoHistory;
        if (stake) {
          const { totalPayout: localPayout, paying } = settleBets(stake.bets, outcome);
          // A server round is already paid out there: take its payout and balance as they are.
          const totalPayout = stake.server ? stake.server.round.payout : localPayout;
          if (stake.server) syncUserBalance(stake.server.balance);
          else if (totalPayout > 0) getPlatform().wallet.credit(totalPayout);

          const kind: ColorDiceResult['kind'] =
            totalPayout > stake.totalStake ? 'win' : totalPayout === stake.totalStake ? 'push' : 'loss';
          lastResult = { ...outcome, kind, totalStake: stake.totalStake, payout: totalPayout, paying };

          const round: ColorDiceRound = stake.server
            ? stake.server.round
            : {
                ...outcome,
                id: uid(),
                bets: stake.bets,
                totalStake: stake.totalStake,
                payout: totalPayout,
                timestamp: Date.now(),
                serverSeed: pendingFairSeeds?.serverSeed ?? undefined,
                serverSeedHash: pendingFairSeeds?.serverSeedHash,
                clientSeed: pendingFairSeeds?.clientSeed,
                nonce: pendingFairSeeds?.nonce,
                seedSource: 'local',
              };
          recordFairRound({
            gameId: COLOR_DICE_GAME_ID,
            gameName: COLOR_DICE_GAME_NAME,
            id: round.id,
            bet: round.totalStake,
            multiplier: round2(round.payout / round.totalStake),
            payout: round.payout,
            outcome: kind,
            timestamp: round.timestamp,
            result: colorDiceResultOf(round),
            seeds: pendingFairSeeds,
          });
          if (stake.server) {
            history = [round, ...s.history.filter((r) => r.id !== round.id)].slice(0, HISTORY_SIZE);
          } else {
            demoHistory = [round, ...s.demoHistory].slice(0, HISTORY_SIZE);
          }
        }
        pendingFairSeeds = null;

        const net = lastResult ? lastResult.payout - lastResult.totalStake : 0;
        set({
          status: 'idle',
          dice: outcome.dice,
          spark: outcome.spark,
          outcome,
          lastResult,
          road: [{ id: uid(), dice: outcome.dice, spark: outcome.spark }, ...s.road].slice(0, ROAD_SIZE),
          history,
          demoHistory,
          ...(stake?.auto ? { autoPlayed: s.autoPlayed + 1, autoNet: round2(s.autoNet + net) } : null),
        });
        if (get().autoRunning) nextAuto();
      };

      /** After an auto round: stop when a limit is reached, else bet again after a beat. */
      const nextAuto = () => {
        const s = get();
        const done =
          (s.autoBets > 0 && s.autoPlayed >= s.autoBets) ||
          (s.stopOnProfit > 0 && s.autoNet >= s.stopOnProfit) ||
          (s.stopOnLoss > 0 && -s.autoNet >= s.stopOnLoss);
        if (done) {
          set({ autoRunning: false });
          return;
        }
        schedule(() => {
          if (get().autoRunning && !get().bet()) set({ autoRunning: false });
        }, AUTO_GAP_MS);
      };

      /**
       * POST /color/play: the server stakes the board, rolls and pays out in one go.
       * The stake was already deducted optimistically (`take`).
       */
      const playOnServer = async (bets: ColorDiceBets, totalStake: number, auto: boolean) => {
        set({ isRequesting: true, error: null, outcome: null, lastResult: null, spark: null });
        try {
          const response = await getPlatform().api.post('/color/play', { bets });
          if (!response.data?.success) throw new Error(response.data?.message || 'Bet failed.');
          const { round: apiRound, wallet } = response.data.data;
          const round = mapServerRound(apiRound);

          beginServerFairRound(COLOR_DICE_GAME_ID, round.id);
          inFlight = {
            bets: round.bets,
            totalStake: round.totalStake,
            auto,
            server: { round, balance: wallet?.balance ?? null },
          };
          pendingFairSeeds = serverSeedsOf(apiRound?.fairness, apiRound);
          pending = { dice: round.dice, spark: round.spark };
          set({ isRequesting: false });
          play();
        } catch (err) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ((err as any)?.response) {
            // The server refused the bet: nothing was staked, restore the optimistic deduction.
            adjustUserBalance(totalStake);
          } else {
            // No answer: the bet may or may not have gone through, so take the server's balance.
            void getPlatform().session.refreshUser().catch(() => {});
          }
          set({
            isRequesting: false,
            autoRunning: false,
            error: errorMessage(err, 'Bet failed. Please try again.'),
          });
        }
      };

      return {
        amount: 10,
        bets: EMPTY_BETS,
        totalStake: 0,

        status: 'idle',
        dice: ['pink', 'yellow', 'blue'],
        rollId: 0,
        spark: null,
        outcome: null,
        lastResult: null,
        road: [],
        history: [],
        demoHistory: [],
        isRequesting: false,

        mode: 'manual',
        autoBets: 10,
        stopOnProfit: 0,
        stopOnLoss: 0,
        autoRunning: false,
        autoPlayed: 0,
        autoNet: 0,

        error: null,

        setAmount: (v) => set({ amount: Math.max(0, round2(v)), error: null }),

        placeBet: (color) => {
          const s = get();
          if (locked(s) || s.amount <= 0) return;
          editBoard({ ...s.bets, [color]: round2(s.bets[color] + s.amount) });
        },

        reduceBet: (color) => {
          const s = get();
          if (locked(s) || s.bets[color] <= 0) return;
          // With no amount set there's nothing to step by: the chip comes off whole.
          const left = s.amount > 0 ? round2(s.bets[color] - s.amount) : 0;
          editBoard({ ...s.bets, [color]: Math.max(0, left) });
        },

        removeBet: (color) => {
          const s = get();
          if (locked(s) || s.bets[color] <= 0) return;
          editBoard({ ...s.bets, [color]: 0 });
        },

        clearBets: () => {
          const s = get();
          if (locked(s) || s.totalStake <= 0) return;
          editBoard(EMPTY_BETS);
        },

        bet: () => {
          const s = get();
          if (s.status !== 'idle' || s.isRequesting) return false;
          if (s.totalStake <= 0) {
            fail('Put chips on at least one color first.');
            return false;
          }
          if (!take(s.totalStake)) return false;

          if (!isDemoSession()) {
            void playOnServer(s.bets, s.totalStake, s.autoRunning);
            return true;
          }

          let fair: ReturnType<typeof beginFairRound> | null = null;
          try {
            fair = beginFairRound(COLOR_DICE_GAME_ID);
          } catch {
            // beginFairRound marks the round active before it can fail; release it and draw unseeded.
            abandonFairRound(COLOR_DICE_GAME_ID);
          }
          inFlight = { bets: s.bets, totalStake: s.totalStake, auto: s.autoRunning };
          pendingFairSeeds = fair?.seeds ?? null;
          pending = drawRound(fair?.random);
          play();
          return true;
        },

        fetchHistory: async () => {
          if (isDemoSession() || !getPlatform().session.hasUser()) return;
          try {
            const response = await getPlatform().api.get(`/color/history?limit=${HISTORY_SIZE}`);
            const body = response.data;
            if (!body?.success || !body.data) return;
            const items = Array.isArray(body.data.items) ? body.data.items : Array.isArray(body.data) ? body.data : [];
            const fetched = items.map(mapServerRound);
            // A round still on screen (its row shows once it settles) keeps its place.
            const playing = inFlight?.server?.round.id;
            set({ history: fetched.filter((r: ColorDiceRound) => r.id !== playing) });
          } catch (error) {
            console.error('Failed to fetch color dice history:', error);
          }
        },

        setMode: (mode) => {
          if (get().autoRunning) return;
          set({ mode, error: null });
        },
        setAutoBets: (n) => set({ autoBets: Math.max(0, Math.round(n)) }),
        setStopOnProfit: (v) => set({ stopOnProfit: Math.max(0, round2(v)) }),
        setStopOnLoss: (v) => set({ stopOnLoss: Math.max(0, round2(v)) }),

        startAuto: () => {
          const s = get();
          if (s.autoRunning || s.status !== 'idle' || s.isRequesting) return;
          set({ autoRunning: true, autoPlayed: 0, autoNet: 0 });
          if (!get().bet()) set({ autoRunning: false });
        },

        stopAuto: () => {
          // A round in play still settles; only the next bet is called off.
          if (get().status === 'idle' && timer !== null) {
            window.clearTimeout(timer);
            timer = null;
          }
          set({ autoRunning: false });
        },

        stop: () => {
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          set({ autoRunning: false });
          if (pending) settle();
        },
      };
    },
    {
      name: 'winpeer-color-dice',
      version: 5,
      // v5: `history` holds the server rounds (not persisted); local rounds moved to `demoHistory`.
      migrate: (persisted, version) => {
        const old = persisted as Partial<ColorDiceState>;
        const localRounds = version < 5 ? (old.history ?? []) : (old.demoHistory ?? []);
        const bets = migrateBets(old.bets as Record<string, number> | undefined);
        return {
          ...old,
          dice: old.dice?.map(migrateColor) as ColorDiceDice | undefined,
          bets,
          totalStake: round2(Object.values(bets).reduce((sum, v) => sum + v, 0)),
          road: (old.road ?? []).map((entry) => ({ ...entry, ...migrateOutcome(entry) })),
          history: [],
          demoHistory: localRounds.map((round) => ({
            ...round,
            ...migrateOutcome(round),
            bets: migrateBets(round.bets as Record<string, number>),
          })),
        } as ColorDiceState;
      },
      partialize: (s) => ({
        amount: s.amount,
        bets: s.bets,
        totalStake: s.totalStake,
        dice: s.dice,
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        road: s.road,
        mode: s.mode,
        autoBets: s.autoBets,
        stopOnProfit: s.stopOnProfit,
        stopOnLoss: s.stopOnLoss,
      }),
    },
  ),
);

// Demo mode switched mid-round. A demo bet came out of the wallet just switched
// away from: void it rather than pay it into the other one. A server round is
// already settled on the server: show its result now. Auto stops either way.
onDemoModeChange(() => {
  const store = useColorDiceStore.getState();
  if (store.autoRunning) store.stopAuto();
  if (!inFlight) return;
  if (inFlight.server) {
    store.stop();
    return;
  }
  inFlight = null;
  // The void round is never recorded: release it so it doesn't block seed rotation.
  abandonFairRound(COLOR_DICE_GAME_ID);
  pendingFairSeeds = null;
  useColorDiceStore.setState({ error: 'Demo mode was switched: the bet in play was void.' });
}, COLOR_DICE_GAME_ID);
