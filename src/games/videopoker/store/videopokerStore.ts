import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  HandRank,
  VideopokerCard,
  VideopokerResult,
  VideopokerRound,
  VideopokerStatus,
} from '../types';
import {
  HAND_SIZE,
  PAYOUT,
  evaluateHand,
  freshDeck,
  outcomeFor,
} from '../utils/videopoker';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
  type FairSeedInfo,
} from '../../core/fair';
import { VIDEOPOKER_GAME_ID, VIDEOPOKER_GAME_NAME, videopokerResultOf } from '../fair';

const HISTORY_SIZE = 50;

/** Seeds of the hand in progress: the local pair's (demo) or the ones the server disclosed. */
let handFairSeeds: FairSeedInfo | null = null;

/** A history row is listed only once the hand has been drawn. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isSettledHand = (r: any) =>
  !!r && !!(r.hand_rank || r.handRank) && String(r.status ?? '').toUpperCase() !== 'DEALT';

function recordVideopokerRound(round: VideopokerRound, seeds: FairSeedInfo | null) {
  recordFairRound({
    gameId: VIDEOPOKER_GAME_ID,
    gameName: VIDEOPOKER_GAME_NAME,
    id: round.id,
    bet: round.bet,
    multiplier: round.multiplier,
    payout: round.payout,
    outcome: round.outcome,
    timestamp: round.timestamp,
    result: videopokerResultOf(round),
    seeds,
  });
  handFairSeeds = null;
}
let activePage0Promise: Promise<{ items: VideopokerRound[], totalPages: number } | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

const emptyHand: VideopokerCard[] = [];
const emptyHolds: boolean[] = [false, false, false, false, false];

export interface VideopokerState {
  betInput: number;

  status: VideopokerStatus;
  bet: number;
  hand: VideopokerCard[];
  holds: boolean[];
  deck: VideopokerCard[];
  deckCursor: number;

  activeRoundId: string | null;

  lastResult: VideopokerResult | null;
  history: VideopokerRound[];
  demoHistory: VideopokerRound[];

  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  deal: () => Promise<void>;
  toggleHold: (idx: number) => void;
  draw: () => Promise<void>;
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: VideopokerRound[], totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

const mapBackendRoundToVideopokerRound = (apiRound: any): VideopokerRound => ({
  id: apiRound.id,
  bet: Number(apiRound.wager_amount || apiRound.bet),
  initialHand: apiRound.initial_hand || apiRound.initialHand || [],
  finalHand: apiRound.final_hand || apiRound.finalHand || [],
  holds: apiRound.holds || [false, false, false, false, false],
  handRank: (apiRound.hand_rank || apiRound.handRank) as HandRank,
  multiplier: Number(apiRound.multiplier),
  outcome: apiRound.is_won ? 'win' : (Number(apiRound.multiplier) === 1 ? 'push' : 'loss'),
  payout: Number(apiRound.payout_amount || apiRound.payout || 0),
  timestamp: new Date(apiRound.created_at || apiRound.timestamp || Date.now()).getTime(),
  serverSeed: apiRound.server_seed || apiRound.serverSeed || undefined,
  serverSeedHash: apiRound.server_seed_hash || apiRound.serverSeedHash || undefined,
  clientSeed: apiRound.client_seed || apiRound.clientSeed || undefined,
  nonce: apiRound.nonce !== undefined ? Number(apiRound.nonce) : undefined,
});

export const useVideopokerStore = create<VideopokerState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,

        status: 'idle',
        bet: 0,
        hand: emptyHand,
        holds: emptyHolds,
        deck: emptyHand,
        deckCursor: 0,

        activeRoundId: null,

        lastResult: null,
        history: [],
        demoHistory: [],
        clearDemoSession: () => set({ demoHistory: [] }),

        isRequesting: false,
        error: null,

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

        deal: async () => {
          const { status, betInput, isRequesting } = get();
          if (status !== 'idle' || isRequesting) return;
          if (betInput <= 0) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            const ok = getPlatform().wallet.deduct(betInput);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              return;
            }

            const fair = beginFairRound(VIDEOPOKER_GAME_ID);
            handFairSeeds = fair.seeds;
            const deck = freshDeck(fair.random);
            const hand = deck.slice(0, HAND_SIZE);
            set({
              status: 'choosing',
              bet: betInput,
              hand,
              holds: [false, false, false, false, false],
              deck,
              deckCursor: HAND_SIZE,
              lastResult: null,
              activeRoundId: null,
              error: null,
            });
            return;
          }

          set({ isRequesting: true, error: null });

          // Optimistic deduction
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ isRequesting: false, error: 'Insufficient balance' });
            return;
          }

          try {
            const clientSeed = Array.from(crypto.getRandomValues(new Uint8Array(16)))
              .map(b => b.toString(16).padStart(2, '0')).join('');

            const response = await getPlatform().api.post('/videopoker/deal', {
              betAmount: betInput,
              clientSeed
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Deal request failed.');
            }

            const { round, wallet } = response.data.data;
            beginServerFairRound(VIDEOPOKER_GAME_ID, String(round.id));
            handFairSeeds = serverSeedsOf(round);

            // Reconcile balance
            syncUserBalance(Number(wallet.balance));

            set({
              status: 'choosing',
              bet: betInput,
              hand: round.initialHand || round.initial_hand || [],
              holds: [false, false, false, false, false],
              deck: emptyHand,
              deckCursor: 0,
              lastResult: null,
              activeRoundId: round.id,
              isRequesting: false,
              error: null,
            });
          } catch (err: any) {
            // Revert optimistic deduction
            adjustUserBalance(betInput);

            const errMsg = err.response?.data?.message || err.message || 'Error dealing cards.';
            set({
              status: 'idle',
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        toggleHold: (idx) => {
          const s = get();
          if (s.status !== 'choosing') return;
          if (idx < 0 || idx >= HAND_SIZE) return;
          const next = s.holds.slice();
          next[idx] = !next[idx];
          set({ holds: next });
        },

        draw: async () => {
          const s = get();
          if (s.status !== 'choosing' || s.isRequesting) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            const finalHand = s.hand.slice();
            let cursor = s.deckCursor;
            for (let i = 0; i < HAND_SIZE; i += 1) {
              if (!s.holds[i]) {
                const replacement = s.deck[cursor];
                if (replacement) {
                  finalHand[i] = replacement;
                  cursor += 1;
                }
              }
            }

            const rank: HandRank = evaluateHand(finalHand);
            const multiplier = PAYOUT[rank];
            const payout = round2(s.bet * multiplier);
            if (payout > 0) getPlatform().wallet.credit(payout);
            const outcome = outcomeFor(rank);

            const round: VideopokerRound = {
              id: uid(),
              bet: s.bet,
              initialHand: s.hand,
              finalHand,
              holds: s.holds,
              handRank: rank,
              multiplier,
              outcome,
              payout,
              timestamp: Date.now(),
              serverSeed: handFairSeeds?.serverSeed ?? undefined,
              serverSeedHash: handFairSeeds?.serverSeedHash,
              clientSeed: handFairSeeds?.clientSeed,
              nonce: handFairSeeds?.nonce,
            };
            recordVideopokerRound(round, handFairSeeds);

            set({
              status: 'idle',
              bet: 0,
              hand: finalHand,
              holds: emptyHolds,
              deck: emptyHand,
              deckCursor: 0,
              lastResult: {
                kind: outcome,
                amount:
                  outcome === 'win'
                    ? payout
                    : outcome === 'push'
                      ? payout
                      : s.bet,
                multiplier,
                handRank: rank,
              },
              demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
            });
            return;
          }

          if (!s.activeRoundId) {
            set({ error: 'No active round found.' });
            return;
          }

          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/videopoker/draw', {
              roundId: s.activeRoundId,
              holds: s.holds,
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Draw request failed.');
            }

            const { round: apiRound, wallet, result: apiResult } = response.data.data;

            // Reconcile balance
            syncUserBalance(Number(wallet.balance));

            const round = mapBackendRoundToVideopokerRound(apiRound);
            recordVideopokerRound(round, serverSeedsOf(apiRound) ?? handFairSeeds);

            const result: VideopokerResult = {
              kind: apiResult.kind,
              amount: Number(apiResult.amount),
              multiplier: Number(apiResult.multiplier),
              handRank: apiResult.handRank as HandRank,
            };

            set((state) => ({
              status: 'idle',
              bet: 0,
              hand: round.finalHand,
              holds: emptyHolds,
              deck: emptyHand,
              deckCursor: 0,
              activeRoundId: null,
              isRequesting: false,
              lastResult: result,
              history: [round, ...state.history].slice(0, HISTORY_SIZE),
            }));

          } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || 'Error drawing cards.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const res = await getPlatform().api.get(`/videopoker/history?limit=10&page=${pageIndex + 1}`);
              if (res.data.success && res.data.data?.rounds) {
                return {
                  items: res.data.data.rounds.filter(isSettledHand).map(mapBackendRoundToVideopokerRound),
                  totalPages: res.data.data.totalPages,
                };
              }
              return null;
            } catch (e) {
              console.error('Failed to fetch videopoker history:', e);
              return null;
            } finally {
              if (pageIndex === 0) activePage0Promise = null;
            }
          })();

          if (pageIndex === 0) activePage0Promise = promise;

          const result = await promise;
          if (pageIndex === 0 && result) {
            set({ history: result.items });
          }
          return result;
        },

        hydrate: async () => {
          if (get().isRequesting) return;
          const isDemo = isDemoSession();
          const user = getPlatform().session.hasUser();

          if (isDemo || !user) {
            get().reset();
            return;
          }

          set({ isRequesting: true, error: null });

          try {
            const activeRes = await getPlatform().api.get('/videopoker/status').catch(() => ({ data: null }));

            const active = activeRes.data?.data;
            clearFairRoundsFor(VIDEOPOKER_GAME_ID);
            if (active && active.status === 'DEALT') {
              // A hand still open on the server: keep rotation blocked until it is drawn.
              beginServerFairRound(VIDEOPOKER_GAME_ID, String(active.id));
              handFairSeeds = serverSeedsOf(active);
              set({
                status: 'choosing',
                bet: Number(active.wager_amount || active.bet || 0),
                hand: active.initial_hand || active.initialHand || [],
                holds: [false, false, false, false, false],
                deck: emptyHand,
                deckCursor: 0,
                activeRoundId: active.id,
                lastResult: null,
              });
            } else {
              get().reset();
            }
          } catch (err: any) {
            console.error('Failed to hydrate Video Poker:', err);
          } finally {
            set({ isRequesting: false });
          }
        },

        reset: () =>
          set({
            status: 'idle',
            bet: 0,
            hand: emptyHand,
            holds: emptyHolds,
            deck: emptyHand,
            deckCursor: 0,
            activeRoundId: null,
            lastResult: null,
            error: null,
          }),
      }),
      {
        name: 'winpeer-videopoker-history',
        version: 1,
        partialize: (s) => ({ demoHistory: s.demoHistory.slice(0, 50) }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useVideopokerStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useVideopokerStore.setState({ history: [] });
}, VIDEOPOKER_GAME_ID);
