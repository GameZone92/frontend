import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  TeenPattiBetKey,
  TeenPattiBets,
  TeenPattiCard,
  TeenPattiOutcome,
  TeenPattiPhase,
  TeenPattiResult,
  TeenPattiRound,
  TeenPattiWinner,
} from '../types';
import {
  EMPTY_BETS,
  dealHands,
  freshDeck,
  outcomeOf,
  settleBets,
} from '../utils/teenPatti';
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
import {
  TEEN_PATTI_GAME_ID,
  TEEN_PATTI_GAME_NAME,
  teenPattiResultOf,
  toTeenPattiCards,
} from '../fair';
import { fetchTeenPattiHistory, mapApiToRound, playTeenPattiRound, type TeenPattiPlayData } from '../api';

const HISTORY_SIZE = 50;
/** Winners of the latest rounds, for the road on the stage. */
const ROAD_SIZE = 40;
/** How long the table stays open for bets. */
export const BET_MS = 10_000;
/**
 * Between two cards of the deal (A, B, A, B, A, B). Each lands face down and has
 * turned over 1 s after it sets off (see the stage), so a flip is all but done
 * before the next card flies.
 */
export const DEAL_TICK_MS = 900;
/** After the last card, before the round settles: it turns face up first. */
const POST_DEAL_MS = 1_200;
/** How long the hands and paying zones show before the next round opens. */
export const RESULT_MS = 3_500;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The pending step of the round loop (bets close, next card, settle, next round). */
let timer: number | null = null;
/** True while the stage is mounted and rounds keep coming. */
let running = false;
/** Seeds of the deal in progress, when it carries a stake (its deck is shuffled from them). */
let dealFairSeeds: FairSeedInfo | null = null;
/** The server's verdict on the deal in progress (signed-in play with a stake); null for local deals. */
let dealServer: TeenPattiPlayData | null = null;
/** Bumped when the loop restarts, so a late server answer for an older loop is not dealt. */
let loopEpoch = 0;
let activePage0Promise: Promise<{ items: TeenPattiRound[]; totalPages: number } | null> | null = null;

export interface TeenPattiState {
  amount: number;

  phase: TeenPattiPhase;
  /** When the betting window or the result shown ends (ms epoch); null while dealing. */
  phaseEndsAt: number | null;

  bets: TeenPattiBets;
  totalStake: number;

  handA: TeenPattiCard[];
  handB: TeenPattiCard[];
  /** Cards turned so far, in deal order (A, B, A, B, A, B). */
  dealt: number;
  /** How the round came out; null until it settles. */
  outcome: TeenPattiOutcome | null;
  /** The player's own settlement of the round, when they had a stake. */
  lastResult: TeenPattiResult | null;
  road: { id: string; winner: TeenPattiWinner }[];
  /** Rounds of the signed-in player (this session's, refreshed from the server). */
  history: TeenPattiRound[];
  /** Local demo rounds. */
  demoHistory: TeenPattiRound[];

  error: string | null;

  setAmount: (v: number) => void;
  placeBet: (key: TeenPattiBetKey) => void;
  removeBet: (key: TeenPattiBetKey) => void;
  clearBets: () => void;
  /** Starts the round loop (the stage mounting). */
  start: () => void;
  /** Stops it (the stage unmounting): open bets are refunded, a deal in progress settles. */
  stop: () => void;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: TeenPattiRound[]; totalPages: number } | null>;
  clearDemoSession: () => void;
}

export const useTeenPattiStore = create<TeenPattiState>()(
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
        if (isDemoSession()) {
          if (amount > platform.wallet.getBalance() || !platform.wallet.deduct(amount)) {
            fail('Insufficient balance');
            return false;
          }
          return true;
        }
        // Signed in: deduct optimistically. The server charges the stake when the round is
        // dealt and its balance replaces this one.
        const balance = platform.session.getUserBalance();
        if (balance === null || balance < amount) {
          fail('Insufficient balance');
          return false;
        }
        adjustUserBalance(-amount);
        return true;
      };

      const refund = (amount: number) => {
        if (amount <= 0) return;
        if (isDemoSession()) getPlatform().wallet.credit(amount);
        else adjustUserBalance(amount);
      };

      const openBetting = () => {
        set({
          phase: 'betting',
          phaseEndsAt: Date.now() + BET_MS,
          bets: EMPTY_BETS,
          totalStake: 0,
          handA: [],
          handB: [],
          dealt: 0,
          outcome: null,
          lastResult: null,
        });
        schedule(deal, BET_MS);
      };

      const startDealing = (handA: TeenPattiCard[], handB: TeenPattiCard[]) => {
        set({ phase: 'dealing', phaseEndsAt: null, handA, handB, dealt: 0 });
        schedule(turnCard, DEAL_TICK_MS);
      };

      const dealLocal = (staked: boolean) => {
        let random: () => number = Math.random;
        if (staked) {
          const fair = beginFairRound(TEEN_PATTI_GAME_ID);
          dealFairSeeds = fair.seeds;
          random = fair.random;
        }
        const { handA, handB } = dealHands(freshDeck(random));
        startDealing(handA, handB);
      };

      const deal = () => {
        const { totalStake, bets } = get();
        dealServer = null;
        dealFairSeeds = null;
        // Demo play and empty tables are resolved locally; signed-in stakes go to the server.
        if (totalStake <= 0 || isDemoSession()) {
          dealLocal(totalStake > 0);
          return;
        }

        // Hold the table (no timers) while the server deals.
        const epoch = loopEpoch;
        set({ phase: 'dealing', phaseEndsAt: null, handA: [], handB: [], dealt: 0 });
        if (timer !== null) window.clearTimeout(timer);
        timer = null;
        const clientSeed = crypto.getRandomValues(new Uint32Array(4)).join('-');
        playTeenPattiRound({ bets, clientSeed })
          .then((res) => {
            if (!res.success || !res.data) throw new Error(res.message || 'Deal request failed.');
            const { round, wallet } = res.data;
            if (epoch !== loopEpoch) {
              // The stage was left and reopened meanwhile: the round was played and charged,
              // so only the balance is reconciled.
              syncUserBalance(wallet?.balance);
              return;
            }
            dealServer = res.data;
            dealFairSeeds = serverSeedsOf(round);
            beginServerFairRound(TEEN_PATTI_GAME_ID, round.id != null ? String(round.id) : null);
            startDealing(toTeenPattiCards(round.handA), toTeenPattiCards(round.handB));
            // The stage was left while the server dealt: settle straight away.
            if (!running) {
              set({ dealt: 6 });
              settle();
            }
          })
          .catch((err: { response?: { data?: { message?: string } }; message?: string }) => {
            // Refused or unreachable: nothing was charged, so the stakes go back.
            if (epoch !== loopEpoch) return;
            refund(get().totalStake);
            const error = err?.response?.data?.message || err?.message || 'Could not place the bet.';
            set({ bets: EMPTY_BETS, totalStake: 0, error });
            if (running) dealLocal(false);
            else set({ phase: 'result', phaseEndsAt: null });
          });
      };

      const turnCard = () => {
        const dealt = get().dealt + 1;
        set({ dealt });
        if (dealt < 6) schedule(turnCard, DEAL_TICK_MS);
        else schedule(settle, POST_DEAL_MS);
      };

      const settle = () => {
        const s = get();
        if (s.phase !== 'dealing' || s.handA.length === 0) return;
        const outcome = outcomeOf(s.handA, s.handB);
        const roadEntry = { id: uid(), winner: outcome.winner };

        let lastResult: TeenPattiResult | null = null;
        let history = s.history;
        let demoHistory = s.demoHistory;

        if (s.totalStake > 0) {
          const server = dealServer;
          const local = settleBets(s.bets, outcome);
          // The server's payout is the real one; the local settlement is the demo's.
          const totalPayout = server ? server.round.payout : local.totalPayout;
          const paying = server ? server.result.paying : local.paying;
          if (server) syncUserBalance(server.wallet?.balance);
          else refund(totalPayout);

          const kind: TeenPattiResult['kind'] =
            totalPayout > s.totalStake ? 'win' : totalPayout === s.totalStake ? 'push' : 'loss';
          lastResult = { ...outcome, kind, totalStake: s.totalStake, payout: totalPayout, paying };

          const round: TeenPattiRound = {
            ...outcome,
            id: server?.round.id != null ? String(server.round.id) : uid(),
            bets: s.bets,
            totalStake: s.totalStake,
            handA: s.handA,
            handB: s.handB,
            payout: totalPayout,
            timestamp: Date.now(),
            serverSeed: dealFairSeeds?.serverSeed ?? undefined,
            serverSeedHash: dealFairSeeds?.serverSeedHash,
            clientSeed: dealFairSeeds?.clientSeed,
            nonce: dealFairSeeds?.nonce,
          };
          recordFairRound({
            gameId: TEEN_PATTI_GAME_ID,
            gameName: TEEN_PATTI_GAME_NAME,
            id: round.id,
            bet: round.totalStake,
            multiplier: round2(round.payout / round.totalStake),
            payout: round.payout,
            outcome: kind,
            timestamp: round.timestamp,
            result: teenPattiResultOf(round),
            seeds: dealFairSeeds,
          });
          dealFairSeeds = null;
          dealServer = null;
          if (server) history = [round, ...s.history].slice(0, HISTORY_SIZE);
          else if (isDemoSession()) demoHistory = [round, ...s.demoHistory].slice(0, HISTORY_SIZE);
        }

        set({
          phase: 'result',
          phaseEndsAt: Date.now() + RESULT_MS,
          dealt: 6,
          outcome,
          lastResult,
          road: [roadEntry, ...s.road].slice(0, ROAD_SIZE),
          history,
          demoHistory,
        });
        if (running) schedule(openBetting, RESULT_MS);
      };

      return {
        amount: 10,

        phase: 'betting',
        phaseEndsAt: null,

        bets: EMPTY_BETS,
        totalStake: 0,

        handA: [],
        handB: [],
        dealt: 0,
        outcome: null,
        lastResult: null,
        road: [],
        history: [],
        demoHistory: [],

        error: null,

        clearDemoSession: () => set({ demoHistory: [] }),

        fetchHistoryPage: async (pageIndex) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;
          const promise = (async () => {
            try {
              const res = await fetchTeenPattiHistory(pageIndex + 1, 10);
              if (res.success && res.data?.rounds) {
                return { items: res.data.rounds.map(mapApiToRound), totalPages: res.data.totalPages };
              }
              return null;
            } catch (error) {
              console.error('Failed to fetch history:', error);
              return null;
            } finally {
              if (pageIndex === 0) activePage0Promise = null;
            }
          })();
          if (pageIndex === 0) activePage0Promise = promise;
          const result = await promise;
          if (pageIndex === 0 && result) set({ history: result.items });
          return result;
        },

        setAmount: (v) => set({ amount: Math.max(0, round2(v)), error: null }),

        placeBet: (key) => {
          const s = get();
          if (s.phase !== 'betting') {
            fail('Bets are closed — wait for the next round.');
            return;
          }
          if (s.amount <= 0 || !take(s.amount)) return;
          set({
            bets: { ...s.bets, [key]: round2(s.bets[key] + s.amount) },
            totalStake: round2(s.totalStake + s.amount),
            error: null,
          });
        },

        removeBet: (key) => {
          const s = get();
          const stake = s.bets[key];
          if (s.phase !== 'betting' || stake <= 0) return;
          refund(stake);
          set({
            bets: { ...s.bets, [key]: 0 },
            totalStake: round2(s.totalStake - stake),
          });
        },

        clearBets: () => {
          const s = get();
          if (s.phase !== 'betting' || s.totalStake <= 0) return;
          refund(s.totalStake);
          set({ bets: EMPTY_BETS, totalStake: 0, error: null });
        },

        start: () => {
          if (running) return;
          running = true;
          loopEpoch += 1;
          openBetting();
        },

        stop: () => {
          running = false;
          if (timer !== null) window.clearTimeout(timer);
          timer = null;
          const s = get();
          if (s.phase === 'betting') {
            refund(s.totalStake);
            set({ bets: EMPTY_BETS, totalStake: 0, phaseEndsAt: null });
          } else if (s.phase === 'dealing' && s.handA.length > 0) {
            set({ dealt: 6 });
            settle();
          }
          // Dealing with no hands yet: the server's answer is pending, and settles on arrival.
        },
      };
    },
    {
      name: 'winpeer-teen-patti',
      version: 2,
      // v1 kept every round in `history`; real rounds now come from the server.
      migrate: (persisted) => {
        const p = (persisted ?? {}) as { amount?: number; road?: unknown };
        return { amount: p.amount, road: p.road, demoHistory: [] } as never;
      },
      partialize: (s) => ({
        amount: s.amount,
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        road: s.road,
      }),
    },
  ),
);

// Stakes still on the table were taken from the wallet demo mode just switched
// away from: void them rather than pay the round into the other wallet.
onDemoModeChange((enabled) => {
  const s = useTeenPattiStore.getState();
  if (s.phase === 'result' || s.totalStake <= 0) {
    useTeenPattiStore.setState(enabled ? { demoHistory: [] } : { history: [] });
    return;
  }
  abandonFairRound(TEEN_PATTI_GAME_ID);
  dealFairSeeds = null;
  dealServer = null;
  // Stakes optimistically taken from the signed-in balance go back to it.
  if (enabled && s.phase === 'betting') adjustUserBalance(s.totalStake);
  useTeenPattiStore.setState({
    bets: EMPTY_BETS,
    totalStake: 0,
    error: 'Demo mode was switched: the bets on the table were void.',
    ...(enabled ? { demoHistory: [] } : { history: [] }),
  });
}, TEEN_PATTI_GAME_ID);
