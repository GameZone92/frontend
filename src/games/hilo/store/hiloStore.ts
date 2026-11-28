import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  HiloCard,
  HiloDraw,
  HiloDrawKind,
  HiloFairDraw,
  HiloOption,
  HiloPick,
  HiloResult,
  HiloRound,
  HiloStatus,
  HiloSuit,
} from '../types';
import { drawCard, isWinningPick, stepMultiplier } from '../utils/hilo';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance, adjustUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
  type FairRoundContext,
  type FairSeedInfo,
} from '../../core/fair';
import { HILO_GAME_ID, HILO_GAME_NAME } from '../fair';

const HISTORY_SIZE = 50;
const RUN_TRAIL_SIZE = 14;

/**
 * The round in progress: its seeds / float source (local rounds draw every
 * card from it) and the cards drawn so far with the side called on each.
 */
let roundFair: FairRoundContext | null = null;
let roundFairDraws: HiloFairDraw[] = [];

const fairDraw = (card: HiloCard, kind: HiloDrawKind, pick?: HiloPick): HiloFairDraw => ({
  rank: card.rank,
  suit: card.suit,
  kind,
  ...(pick ? { pick } : {}),
});

/** Settles the round; `seeds` are the local pair's (demo) or the ones the server disclosed. */
function recordHiloRound(round: HiloRound, seeds: FairSeedInfo | null) {
  recordFairRound({
    gameId: HILO_GAME_ID,
    gameName: HILO_GAME_NAME,
    id: round.id,
    bet: round.bet,
    multiplier: round.multiplier,
    payout: round.payout,
    outcome: round.outcome,
    timestamp: round.timestamp,
    result: { draws: round.draws ?? [] },
    seeds,
  });
  roundFair = null;
  roundFairDraws = [];
  clearFairRoundsFor(HILO_GAME_ID);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const mapBackendCard = (card: any): HiloCard => ({
  id: uid(),
  rank: Number(card.value),
  suit: card.suit as HiloSuit,
});

const mapTrailItemToDraw = (item: any): HiloDraw => ({
  id: uid(),
  card: {
    id: uid(),
    rank: Number(item.card.value),
    suit: item.card.suit as HiloSuit,
  },
  kind: item.result.toLowerCase() as HiloDrawKind,
});

const mapGameToHiloRound = (game: any): HiloRound | null => {
  if (game.status === 'ACTIVE') return null;
  return {
    id: game.id,
    bet: Number(game.bet_amount),
    steps: Number(game.wins),
    multiplier: game.status === 'CASHED_OUT' ? Number(game.multiplier) : 0,
    outcome: game.status === 'CASHED_OUT' ? 'win' : 'loss',
    payout: Number(game.payout_amount),
    timestamp: new Date(game.created_at || game.createdAt).getTime(),
    serverSeed: game.server_seed ?? null,
    serverSeedHash: game.server_seed_hash ?? undefined,
    clientSeed: game.client_seed ?? undefined,
    nonce: game.nonce != null ? Number(game.nonce) : undefined,
  };
};

const syncWalletBalance = (walletData: any) => {
  if (!walletData) return;
  const finalBalance = Number(walletData.balance);
  syncUserBalance(finalBalance);
};

const getOptionsForCard = (card: HiloCard): HiloOption[] => {
  const higherChanceVal = (15 - card.rank) / 13;
  const lowerChanceVal = (card.rank - 1) / 13;
  const houseEdge = 0.04;
  const higherMult = higherChanceVal > 0 ? Math.round(((1 - houseEdge) / higherChanceVal) * 100) / 100 : 0;
  const lowerMult = lowerChanceVal > 0 ? Math.round(((1 - houseEdge) / lowerChanceVal) * 100) / 100 : 0;

  return [
    {
      action: 'HIGHER',
      label: `Higher or Equal`,
      winChance: Math.round(higherChanceVal * 10000) / 100,
      multiplier: higherMult,
      isAvailable: higherMult >= 1,
    },
    {
      action: 'LOWER',
      label: `Lower or Equal`,
      winChance: Math.round(lowerChanceVal * 10000) / 100,
      multiplier: lowerMult,
      isAvailable: lowerMult >= 1,
    },
  ];
};

const pushTrail = (trail: HiloDraw[], entry: HiloDraw): HiloDraw[] => {
  const next = [...trail, entry];
  return next.length > RUN_TRAIL_SIZE ? next.slice(-RUN_TRAIL_SIZE) : next;
};

export interface HiloState {
  betInput: number;

  gameId: string | null;
  status: HiloStatus;
  bet: number;
  currentCard: HiloCard;
  multiplier: number;
  steps: number;
  options: HiloOption[];

  lastDraw: {
    from: HiloCard;
    to: HiloCard;
    pick: HiloPick;
    won: boolean;
  } | null;

  roundDraws: HiloDraw[];

  lastResult: HiloResult | null;

  history: HiloRound[];
  demoHistory: HiloRound[];
  isRequesting: boolean;
  isHydrating: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  startGame: () => Promise<void>;
  pick: (side: HiloPick) => Promise<void>;
  skip: () => Promise<void>;
  cashOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  clearDemoSession: () => void;
  reset: () => void;
}

export const useHiloStore = create<HiloState>()(
  persist(
    subscribeWithSelector(
      (set, get) => ({
        betInput: 10,

        gameId: null,
        status: 'idle',
        bet: 0,
        currentCard: drawCard(),
        multiplier: 1,
        steps: 0,
        options: [],

        lastDraw: null,
        roundDraws: [],
        lastResult: null,

        history: [],
        demoHistory: [],
        isRequesting: false,
        isHydrating: false,
        error: null,

        clearDemoSession: () => set({ demoHistory: [] }),

        setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),

        startGame: async () => {
          const { status, isRequesting, betInput } = get();
          if (status !== 'idle' || isRequesting) return;
          if (betInput <= 0) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            const ok = getPlatform().wallet.deduct(betInput);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              return;
            }

            roundFair = beginFairRound(HILO_GAME_ID);
            const startCard = drawCard(roundFair.random);
            roundFairDraws = [fairDraw(startCard, 'start')];
            set({
              status: 'playing',
              gameId: 'demo-game',
              bet: betInput,
              currentCard: startCard,
              multiplier: 1,
              steps: 0,
              lastDraw: null,
              roundDraws: [{ id: uid(), card: startCard, kind: 'start' }],
              options: getOptionsForCard(startCard),
              lastResult: null,
              isRequesting: false,
            });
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
            const response = await getPlatform().api.post('/hilo/start', {
              betAmount: betInput,
              clientSeed: 'optional',
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Game request failed.');
            }

            const data = response.data.data;
            syncWalletBalance(data.wallet);

            const startCard = mapBackendCard(data.game.current_card);
            beginServerFairRound(HILO_GAME_ID, String(data.game.id));
            roundFair = null;
            roundFairDraws = [fairDraw(startCard, 'start')];

            set({
              status: 'playing',
              gameId: data.game.id,
              bet: betInput,
              currentCard: startCard,
              multiplier: 1,
              steps: 0,
              lastDraw: null,
              roundDraws: data.result.trail.map(mapTrailItemToDraw),
              options: data.result.options,
              lastResult: null,
              isRequesting: false,
            });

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

        pick: async (side: HiloPick) => {
          const { status, gameId, isRequesting } = get();
          if (status !== 'playing' || !gameId || isRequesting) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            const next = drawCard(roundFair?.random ?? Math.random);
            const won = isWinningPick(get().currentCard.rank, next.rank, side);
            const draw = { from: get().currentCard, to: next, pick: side, won };
            roundFairDraws = [...roundFairDraws, fairDraw(next, won ? 'win' : 'loss', side)];

            if (!won) {
              const round: HiloRound = {
                id: uid(),
                bet: get().bet,
                steps: get().steps,
                multiplier: 0,
                outcome: 'loss',
                payout: 0,
                timestamp: Date.now(),
                draws: roundFairDraws,
              };
              recordHiloRound(round, roundFair?.seeds ?? null);
              set((cur) => ({
                status: 'idle',
                gameId: null,
                currentCard: next,
                multiplier: 1,
                steps: 0,
                bet: 0,
                history: cur.history,
                demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
                lastDraw: draw,
                roundDraws: pushTrail(cur.roundDraws, {
                  id: uid(),
                  card: next,
                  kind: 'loss',
                }),
                options: [],
                lastResult: {
                  kind: 'loss',
                  amount: cur.bet,
                  multiplier: 0,
                  steps: cur.steps,
                },
              }));
              return;
            }

            const step = stepMultiplier(get().currentCard.rank, side);
            const nextMult = round2(get().multiplier * step);
            set({
              currentCard: next,
              multiplier: nextMult,
              steps: get().steps + 1,
              lastDraw: draw,
              roundDraws: pushTrail(get().roundDraws, {
                id: uid(),
                card: next,
                kind: 'win',
              }),
              options: getOptionsForCard(next),
            });
            return;
          }

          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/hilo/play', {
              gameId,
              action: side.toUpperCase() as 'HIGHER' | 'LOWER',
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Action failed.');
            }

            const data = response.data.data;
            const nextCard = mapBackendCard(data.game.current_card);
            const won = data.game.status !== 'BUSTED';

            const fromCard = get().currentCard;
            const draw = { from: fromCard, to: nextCard, pick: side, won };
            roundFairDraws = [...roundFairDraws, fairDraw(nextCard, won ? 'win' : 'loss', side)];

            if (!won) {
              const round = mapGameToHiloRound(data.game);
              syncWalletBalance(data.wallet);
              if (round) {
                round.draws = roundFairDraws;
                // Seeds as disclosed by the server (none yet for hi-lo).
                recordHiloRound(round, serverSeedsOf(data.game));
              }

              set((s) => ({
                status: 'idle',
                gameId: null,
                currentCard: nextCard,
                multiplier: 1,
                steps: 0,
                bet: 0,
                lastDraw: draw,
                roundDraws: data.result.trail.map(mapTrailItemToDraw),
                options: [],
                lastResult: {
                  kind: 'loss',
                  amount: s.bet,
                  multiplier: 0,
                  steps: s.steps,
                },
                history: round ? [round, ...s.history].slice(0, HISTORY_SIZE) : s.history,
                isRequesting: false,
              }));
              return;
            }

            set({
              currentCard: nextCard,
              multiplier: Number(data.game.multiplier),
              steps: Number(data.game.wins),
              lastDraw: draw,
              roundDraws: data.result.trail.map(mapTrailItemToDraw),
              options: data.result.options,
              isRequesting: false,
            });

          } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || 'An error occurred during guess.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        skip: async () => {
          const { status, gameId, isRequesting } = get();
          if (status !== 'playing' || !gameId || isRequesting) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            const next = drawCard(roundFair?.random ?? Math.random);
            roundFairDraws = [...roundFairDraws, fairDraw(next, 'skip')];
            set({
              currentCard: next,
              lastDraw: null,
              roundDraws: pushTrail(get().roundDraws, {
                id: uid(),
                card: next,
                kind: 'skip',
              }),
              options: getOptionsForCard(next),
            });
            return;
          }

          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/hilo/play', {
              gameId,
              action: 'SKIP',
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Skip failed.');
            }

            const data = response.data.data;
            const nextCard = mapBackendCard(data.game.current_card);
            roundFairDraws = [...roundFairDraws, fairDraw(nextCard, 'skip')];

            set({
              currentCard: nextCard,
              lastDraw: null,
              roundDraws: data.result.trail.map(mapTrailItemToDraw),
              options: data.result.options,
              isRequesting: false,
            });

          } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || 'An error occurred during skip.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        cashOut: async () => {
          const { status, gameId, isRequesting } = get();
          if (status !== 'playing' || !gameId || isRequesting) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            const payout = round2(get().bet * get().multiplier);
            getPlatform().wallet.credit(payout);

            const round: HiloRound = {
              id: uid(),
              bet: get().bet,
              steps: get().steps,
              multiplier: get().multiplier,
              outcome: 'win',
              payout,
              timestamp: Date.now(),
              draws: roundFairDraws,
            };
            recordHiloRound(round, roundFair?.seeds ?? null);

            set((cur) => ({
              status: 'idle',
              gameId: null,
              bet: 0,
              multiplier: 1,
              steps: 0,
              history: cur.history,
              demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE),
              lastDraw: null,
              options: [],
              lastResult: {
                kind: 'win',
                amount: payout,
                multiplier: cur.multiplier,
                steps: cur.steps,
              },
            }));
            return;
          }

          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/hilo/cashout', {
              gameId,
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Cash out failed.');
            }

            const data = response.data.data;
            syncWalletBalance(data.wallet);

            const round = mapGameToHiloRound(data.game);
            if (round) {
              round.draws = roundFairDraws;
              recordHiloRound(round, serverSeedsOf(data.game));
            }

            set((s) => ({
              status: 'idle',
              gameId: null,
              bet: 0,
              multiplier: 1,
              steps: 0,
              lastDraw: null,
              options: [],
              lastResult: {
                kind: 'win',
                amount: Number(data.game.payout_amount),
                multiplier: Number(data.game.multiplier),
                steps: Number(data.game.wins),
              },
              history: round ? [round, ...s.history].slice(0, HISTORY_SIZE) : s.history,
              isRequesting: false,
            }));

          } catch (err: any) {
            const errMsg = err.response?.data?.message || err.message || 'An error occurred during cash out.';
            set({
              isRequesting: false,
              error: errMsg,
            });
          }
        },

        hydrate: async () => {
          if (get().isHydrating) return;

          const isDemo = isDemoSession();
          if (isDemo) {
            set({
              status: 'idle',
              gameId: null,
              bet: 0,
              multiplier: 1,
              steps: 0,
              lastDraw: null,
              options: [],
              lastResult: null,
            });
            return;
          }

          set({ isHydrating: true, error: null });

          try {
            const activeRes = await getPlatform().api.get('/hilo/active').catch(() => ({ data: { data: null } }));
            const activeData = activeRes.data?.data;

            clearFairRoundsFor(HILO_GAME_ID);
            if (activeData && activeData.game) {
              // A round still running on the server: keep rotation blocked until it ends.
              beginServerFairRound(HILO_GAME_ID, String(activeData.game.id));
              const currentCard = mapBackendCard(activeData.game.current_card);
              set({
                status: 'playing',
                gameId: activeData.game.id,
                bet: Number(activeData.game.bet_amount),
                currentCard,
                multiplier: Number(activeData.game.multiplier),
                steps: Number(activeData.game.wins),
                lastDraw: null,
                roundDraws: activeData.result.trail.map(mapTrailItemToDraw),
                options: activeData.result.options,
                lastResult: null,
              });
            } else {
              set({
                status: 'idle',
                gameId: null,
                bet: 0,
                multiplier: 1,
                steps: 0,
                lastDraw: null,
                options: [],
                lastResult: null,
              });
            }

          } catch (err) {
            console.error('Failed to hydrate Hi-Lo store:', err);
          } finally {
            set({ isHydrating: false });
          }
        },

        fetchHistory: async () => {
          if (isDemoSession()) return;
          try {
            const response = await getPlatform().api.get('/hilo/history?page=1&limit=50');
            const data = response.data.data;
            if (data && Array.isArray(data.items)) {
              const mappedHistory = data.items
                .map(mapGameToHiloRound)
                .filter((r: any): r is HiloRound => r !== null);
              set({ history: mappedHistory });
            }
          } catch (err) {
            console.error('Failed to fetch Hi-Lo history:', err);
          }
        },

        reset: () =>
          set({
            status: 'idle',
            gameId: null,
            bet: 0,
            multiplier: 1,
            steps: 0,
            lastDraw: null,
            roundDraws: [],
            lastResult: null,
            options: [],
            error: null,
          }),
      }),
    ),
    {
      name: 'winpeer-hilo-history',
      version: 2,
      partialize: (s) => ({
        demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        betInput: s.betInput,
      }),
    },
  ),
);

onDemoModeChange((enabled) => {
  const store = useHiloStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useHiloStore.setState({ history: [] });
  if (!enabled && getPlatform().session.hasUser()) {
    void store.hydrate();
  }
}, HILO_GAME_ID);
