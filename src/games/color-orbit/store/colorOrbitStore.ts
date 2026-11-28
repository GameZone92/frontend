import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ColorOrbitBets,
  ColorOrbitColor,
  ColorOrbitResult,
  ColorOrbitRound,
  ColorOrbitStatus,
} from '../types';
import { EMPTY_BETS, HOME_BEAD, RING, SPIN_MS, drawBead, payoutOf } from '../utils/colorOrbit';
import { getPlatform, onDemoModeChange } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { abandonFairRound, beginFairRound, recordFairRound, type FairSeedInfo } from '../../core/fair';
import { COLOR_ORBIT_GAME_ID, COLOR_ORBIT_GAME_NAME, colorOrbitResultOf } from '../fair';

const HISTORY_SIZE = 50;
/** Latest landings, for the stats. */
const ROAD_SIZE = 40;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The pending settlement of a round. */
let timer: number | null = null;
/** The bead drawn when the bet went in, until it settles. */
let pending: number | null = null;
/** Seeds of that round (it is drawn from them). */
let pendingFairSeeds: FairSeedInfo | null = null;
/** The stakes taken for that round; null once void (demo mode switched mid-spin). */
let inFlight: { bets: ColorOrbitBets; totalStake: number } | null = null;

export interface ColorOrbitState {
  /** What the next bet stakes on each color (kept between bets). */
  bets: ColorOrbitBets;
  totalStake: number;

  status: ColorOrbitStatus;
  /** The bead at the pointer: the one the ring is heading for, or rests on once it has landed. */
  bead: number;
  /** Bumps with every spin, so the ring and the spin sound start together. */
  spinId: number;
  /** How the last round came out; cleared when the stakes change or the next bet goes in. */
  lastResult: ColorOrbitResult | null;
  /** Latest landings, newest first. */
  road: ColorOrbitColor[];
  history: ColorOrbitRound[];

  error: string | null;

  setStake: (color: ColorOrbitColor, v: number) => void;
  clearBets: () => void;
  /** Stakes the colors and spins; false (with an error) when it can't. */
  bet: () => boolean;
  /** The stage unmounting: a round in play settles at once. */
  stop: () => void;
}

export const useColorOrbitStore = create<ColorOrbitState>()(
  persist(
    (set, get) => {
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

      /** The stakes changed: the last result stops showing. */
      const editBets = (bets: ColorOrbitBets) =>
        set({
          bets,
          totalStake: round2(Object.values(bets).reduce((sum, v) => sum + v, 0)),
          lastResult: null,
          error: null,
        });

      const settle = () => {
        const bead = pending;
        if (bead === null) return;
        pending = null;
        const stake = inFlight;
        inFlight = null;
        const s = get();
        const color = RING[bead]!;

        let lastResult: ColorOrbitResult | null = null;
        let history = s.history;
        if (stake) {
          const payout = payoutOf(stake.bets, color);
          if (payout > 0) getPlatform().wallet.credit(payout);
          const kind: ColorOrbitResult['kind'] =
            payout > stake.totalStake ? 'win' : payout === stake.totalStake ? 'push' : 'loss';
          lastResult = { kind, bead, color, totalStake: stake.totalStake, payout };

          const round: ColorOrbitRound = {
            id: uid(),
            bets: stake.bets,
            totalStake: stake.totalStake,
            bead,
            color,
            payout,
            timestamp: Date.now(),
            serverSeed: pendingFairSeeds?.serverSeed ?? undefined,
            serverSeedHash: pendingFairSeeds?.serverSeedHash,
            clientSeed: pendingFairSeeds?.clientSeed,
            nonce: pendingFairSeeds?.nonce,
          };
          recordFairRound({
            gameId: COLOR_ORBIT_GAME_ID,
            gameName: COLOR_ORBIT_GAME_NAME,
            id: round.id,
            bet: round.totalStake,
            multiplier: round2(round.payout / round.totalStake),
            payout: round.payout,
            outcome: kind,
            timestamp: round.timestamp,
            result: colorOrbitResultOf(round),
            seeds: pendingFairSeeds,
          });
          history = [round, ...s.history].slice(0, HISTORY_SIZE);
        } else {
          abandonFairRound(COLOR_ORBIT_GAME_ID);
        }
        pendingFairSeeds = null;

        set({
          status: 'idle',
          lastResult,
          road: [color, ...s.road].slice(0, ROAD_SIZE),
          history,
        });
      };

      return {
        bets: EMPTY_BETS,
        totalStake: 0,

        status: 'idle',
        bead: HOME_BEAD,
        spinId: 0,
        lastResult: null,
        road: [],
        history: [],

        error: null,

        setStake: (color, v) => {
          const s = get();
          if (s.status !== 'idle') return;
          editBets({ ...s.bets, [color]: Math.max(0, round2(v)) });
        },

        clearBets: () => {
          const s = get();
          if (s.status !== 'idle' || s.totalStake <= 0) return;
          editBets(EMPTY_BETS);
        },

        bet: () => {
          const s = get();
          if (s.status !== 'idle') return false;
          if (s.totalStake <= 0) {
            fail('Stake at least one color first.');
            return false;
          }
          if (!take(s.totalStake)) return false;

          inFlight = { bets: s.bets, totalStake: s.totalStake };
          const fair = beginFairRound(COLOR_ORBIT_GAME_ID);
          pendingFairSeeds = fair.seeds;
          const bead = drawBead(fair.random);
          pending = bead;
          set({ status: 'spinning', bead, spinId: s.spinId + 1, lastResult: null, error: null });
          timer = window.setTimeout(settle, SPIN_MS);
          return true;
        },

        stop: () => {
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          if (pending !== null) settle();
        },
      };
    },
    {
      name: 'winpeer-color-orbit',
      version: 1,
      partialize: (s) => ({
        bets: s.bets,
        totalStake: s.totalStake,
        bead: s.bead,
        history: s.history.slice(0, HISTORY_SIZE),
        road: s.road,
      }),
    },
  ),
);

// A bet in play came out of the wallet demo mode just switched away from:
// void it rather than pay the round into the other wallet.
onDemoModeChange(() => {
  if (!inFlight) return;
  inFlight = null;
  useColorOrbitStore.setState({ error: 'Demo mode was switched: the bet in play was void.' });
}, COLOR_ORBIT_GAME_ID);
