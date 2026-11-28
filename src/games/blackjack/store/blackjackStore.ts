import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  BlackjackCard,
  BlackjackResult,
  BlackjackRound,
  BlackjackStatus,
} from '../types';
import {
  DEALER_STAND,
  freshDeck,
  handValue,
  isBlackjack,
  settleHands,
} from '../utils/blackjack';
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
  type FairSeedInfo,
} from '../../core/fair';
import { BLACKJACK_GAME_ID, BLACKJACK_GAME_NAME, blackjackResultOf } from '../fair';

const HISTORY_SIZE = 50;

/**
 * Seeds of the hand in progress: the local pair's (demo, its deck is shuffled
 * from them) or the ones the server disclosed for a server hand.
 */
let handFairSeeds: FairSeedInfo | null = null;

/** Notes a server hand payload: its disclosed seeds (kept across hit / stand / double). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function noteServerHand(round: any, opening = false) {
  const seeds = serverSeedsOf(round);
  handFairSeeds = seeds ?? (opening ? null : handFairSeeds);
  if (opening) beginServerFairRound(BLACKJACK_GAME_ID, String(round.id));
}

/** A history row is listed only once the hand has settled. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const isSettledHand = (r: any) =>
  !!r && !!r.outcome && !['PLAYER_TURN', 'DEALER_TURN', 'ACTIVE'].includes(String(r.status ?? '').toUpperCase());

function recordBlackjackRound(round: BlackjackRound, kind: BlackjackResult['kind']) {
  const stake = round.doubled ? round.bet * 2 : round.bet;
  recordFairRound({
    gameId: BLACKJACK_GAME_ID,
    gameName: BLACKJACK_GAME_NAME,
    id: round.id,
    bet: round.bet,
    multiplier: stake > 0 ? Math.round((round.payout / stake) * 100) / 100 : 0,
    payout: round.payout,
    outcome: kind,
    timestamp: round.timestamp,
    result: blackjackResultOf(round),
    seeds: handFairSeeds,
  });
  handFairSeeds = null;
}

let activePage0Promise: Promise<any> | null = null;
const DEALER_TICK_MS = 650;
const HOLE_REVEAL_DELAY_MS = 450;

const round2 = (n: number) => Math.round(n * 100) / 100;
const emptyHand: BlackjackCard[] = [];

export interface BlackjackState {
  betInput: number;

  status: BlackjackStatus;
  bet: number;
  doubled: boolean;
  playerHand: BlackjackCard[];
  dealerHand: BlackjackCard[];
  dealerHoleHidden: boolean;
  deck: BlackjackCard[];
  
  activeRoundId: string | null;

  lastResult: BlackjackResult | null;
  history: BlackjackRound[];
  demoHistory: BlackjackRound[];

  isRequesting: boolean;
  error: string | null;

  setBetInput: (v: number) => void;
  deal: () => Promise<void>;
  hit: () => Promise<void>;
  stand: () => Promise<void>;
  double: () => Promise<void>;
  
  hydrate: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: BlackjackRound[], totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

const mapBackendRoundToBlackjackRound = (apiRound: any): BlackjackRound => ({
  id: apiRound.id,
  bet: Number(apiRound.wager_amount || apiRound.bet),
  doubled: apiRound.doubled || false,
  playerHand: apiRound.final_player_hand || apiRound.initial_player_hand || [],
  dealerHand: apiRound.final_dealer_hand || apiRound.initial_dealer_hand || [],
  playerTotal: handValue(apiRound.final_player_hand || apiRound.initial_player_hand || []).total,
  dealerTotal: handValue(apiRound.final_dealer_hand || apiRound.initial_dealer_hand || []).total,
  outcome: apiRound.outcome as any,
  payout: Number(apiRound.payout_amount || apiRound.payout || 0),
  timestamp: new Date(apiRound.created_at || apiRound.timestamp || Date.now()).getTime(),
  serverSeed: apiRound.server_seed || apiRound.serverSeed || undefined,
  serverSeedHash: apiRound.server_seed_hash || apiRound.serverSeedHash || undefined,
  clientSeed: apiRound.client_seed || apiRound.clientSeed || undefined,
  nonce: apiRound.nonce !== undefined ? Number(apiRound.nonce) : undefined,
});

type Get = () => BlackjackState;
type Set = (partial: Partial<BlackjackState> | ((s: BlackjackState) => Partial<BlackjackState>)) => void;

function animateBackendDealerTurn(
  get: Get,
  set: Set,
  finalDealerHand: BlackjackCard[],
  result: BlackjackResult,
  round: BlackjackRound
) {
  set({ status: 'dealer-turn' });
  
  window.setTimeout(() => {
    set({ dealerHoleHidden: false });
    
    let currentLen = get().dealerHand.length; 
    
    const step = () => {
      if (currentLen < finalDealerHand.length) {
        set({ dealerHand: finalDealerHand.slice(0, currentLen + 1) });
        currentLen++;
        window.setTimeout(step, DEALER_TICK_MS);
      } else {
        recordBlackjackRound(round, result.kind);
        const isDemo = isDemoSession();
        set((cur) => ({
          status: 'idle', bet: 0, doubled: false, dealerHoleHidden: false, deck: [],
          lastResult: result, activeRoundId: null, isRequesting: false,
          ...(isDemo
            ? { demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE) }
            : { history: [round, ...cur.history].slice(0, HISTORY_SIZE) }),
        }));
      }
    };
    
    window.setTimeout(step, DEALER_TICK_MS);
  }, HOLE_REVEAL_DELAY_MS);
}

export const useBlackjackStore = create<BlackjackState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,

        status: 'idle',
        bet: 0,
        doubled: false,
        playerHand: emptyHand,
        dealerHand: emptyHand,
        dealerHoleHidden: false,
        deck: emptyHand,
        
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

            const fair = beginFairRound(BLACKJACK_GAME_ID);
            handFairSeeds = fair.seeds;
            const deck = freshDeck(fair.random);
            const playerHand: BlackjackCard[] = [deck[0]!, deck[2]!];
            const dealerHand: BlackjackCard[] = [deck[1]!, deck[3]!];
            const remaining = deck.slice(4);

            const playerBJ = isBlackjack(playerHand);
            const dealerBJ = isBlackjack(dealerHand);

            if (playerBJ || dealerBJ) {
              const { outcome, payout } = settleHands(playerHand, dealerHand, betInput, false);
              const finalPayout = round2(payout);
              if (finalPayout > 0) getPlatform().wallet.credit(finalPayout);
              
              const kind: BlackjackResult['kind'] = finalPayout > betInput ? 'win' : finalPayout === betInput ? 'push' : 'loss';
              const round: BlackjackRound = {
                id: uid(), bet: betInput, doubled: false, playerHand, dealerHand,
                playerTotal: handValue(playerHand).total, dealerTotal: handValue(dealerHand).total,
                outcome, payout: finalPayout, timestamp: Date.now(),
              };
              
              set({
                status: 'player-turn', bet: betInput, doubled: false, playerHand, dealerHand, dealerHoleHidden: true, deck: remaining, lastResult: null,
              });
              animateBackendDealerTurn(get, set, dealerHand, { kind, amount: kind === 'win' ? finalPayout : betInput, stake: betInput, outcome, playerTotal: round.playerTotal, dealerTotal: round.dealerTotal }, round);
              return;
            }

            set({
              status: 'player-turn', bet: betInput, doubled: false, playerHand, dealerHand, dealerHoleHidden: true, deck: remaining, lastResult: null,
            });
            return;
          }

          set({ isRequesting: true, error: null });

          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ isRequesting: false, error: 'Insufficient balance' });
            return;
          }

          try {
            const clientSeed = Array.from(crypto.getRandomValues(new Uint8Array(16)))
              .map(b => b.toString(16).padStart(2, '0')).join('');

            const response = await getPlatform().api.post('/blackjack/deal', { 
              betAmount: betInput,
              clientSeed
            });
            if (!response.data.success) throw new Error(response.data.message || 'Deal request failed.');
            
            const { round, wallet, result } = response.data.data;
            syncUserBalance(Number(wallet.balance));
            noteServerHand(round, true);

            const bjRound = mapBackendRoundToBlackjackRound(round);

            if (result) {
              set({
                status: 'player-turn', bet: betInput, doubled: false, playerHand: round.initial_player_hand, dealerHand: round.initial_dealer_hand,
                dealerHoleHidden: true, deck: [], activeRoundId: round.id, isRequesting: false, lastResult: null,
              });
              animateBackendDealerTurn(get, set, bjRound.dealerHand, result, bjRound);
            } else {
              set({
                status: 'player-turn', bet: betInput, doubled: false, playerHand: round.initial_player_hand, dealerHand: round.initial_dealer_hand,
                dealerHoleHidden: true, deck: [], activeRoundId: round.id, isRequesting: false, lastResult: null,
              });
            }
          } catch (err: any) {
            adjustUserBalance(betInput);
            set({ status: 'idle', isRequesting: false, error: err.response?.data?.message || err.message || 'Error dealing.' });
          }
        },

        hit: async () => {
          const s = get();
          if (s.status !== 'player-turn' || s.isRequesting) return;

          const isDemo = isDemoSession();

          if (isDemo) {
            const next = s.deck[0];
            if (!next) return;
            const newHand = [...s.playerHand, next];
            const newDeck = s.deck.slice(1);
            const v = handValue(newHand);
            set({ playerHand: newHand, deck: newDeck });
            if (v.total > 21) { settleNow(get, set); return; }
            if (v.total === 21) { window.setTimeout(() => { if (get().status === 'player-turn') beginDealerTurn(get, set); }, 380); }
            return;
          }

          if (!s.activeRoundId) return;
          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/blackjack/hit', { roundId: s.activeRoundId });
            const { round, wallet, result } = response.data.data;
            syncUserBalance(Number(wallet.balance));
            noteServerHand(round);
            
            const bjRound = mapBackendRoundToBlackjackRound(round);

            if (result) {
              set({ playerHand: bjRound.playerHand });
              animateBackendDealerTurn(get, set, bjRound.dealerHand, result, bjRound);
            } else {
              set({ playerHand: bjRound.playerHand, isRequesting: false });
            }
          } catch (err: any) {
            set({ isRequesting: false, error: err.response?.data?.message || err.message });
          }
        },

        stand: async () => {
          const s = get();
          if (s.status !== 'player-turn' || s.isRequesting) return;
          
          const isDemo = isDemoSession();
          if (isDemo) { beginDealerTurn(get, set); return; }

          if (!s.activeRoundId) return;
          set({ isRequesting: true, error: null });

          try {
            const response = await getPlatform().api.post('/blackjack/stand', { roundId: s.activeRoundId });
            const { round, wallet, result } = response.data.data;
            syncUserBalance(Number(wallet.balance));
            noteServerHand(round);
            
            const bjRound = mapBackendRoundToBlackjackRound(round);
            animateBackendDealerTurn(get, set, bjRound.dealerHand, result, bjRound);
          } catch (err: any) {
            set({ isRequesting: false, error: err.response?.data?.message || err.message });
          }
        },

        double: async () => {
          const s = get();
          if (s.status !== 'player-turn' || s.playerHand.length !== 2 || s.doubled || s.isRequesting) return;
          
          const isDemo = isDemoSession();
          if (isDemo) {
            const ok = getPlatform().wallet.deduct(s.bet);
            if (!ok) return;
            const next = s.deck[0];
            if (!next) return;
            const newHand = [...s.playerHand, next];
            set({ playerHand: newHand, deck: s.deck.slice(1), doubled: true });
            if (handValue(newHand).total > 21) { settleNow(get, set); return; }
            beginDealerTurn(get, set);
            return;
          }

          if (!s.activeRoundId) return;
          set({ isRequesting: true, error: null });
          const ok = getPlatform().wallet.deduct(s.bet);
          if (!ok) { set({ isRequesting: false, error: 'Insufficient balance' }); return; }

          try {
            const response = await getPlatform().api.post('/blackjack/double', { roundId: s.activeRoundId });
            const { round, wallet, result } = response.data.data;
            syncUserBalance(Number(wallet.balance));
            noteServerHand(round);
            
            const bjRound = mapBackendRoundToBlackjackRound(round);
            set({ playerHand: bjRound.playerHand, doubled: true });
            animateBackendDealerTurn(get, set, bjRound.dealerHand, result, bjRound);
          } catch (err: any) {
             adjustUserBalance(s.bet);
            set({ isRequesting: false, error: err.response?.data?.message || err.message });
          }
        },

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const res = await getPlatform().api.get(`/blackjack/history?limit=10&page=${pageIndex + 1}`);
              if (res.data.success && res.data.data?.rounds) {
                return {
                  items: res.data.data.rounds.filter(isSettledHand).map(mapBackendRoundToBlackjackRound),
                  totalPages: res.data.data.totalPages,
                };
              }
              return null;
            } catch (e) {
              console.error(e);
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
          if (isDemo || !getPlatform().session.hasUser()) { get().reset(); return; }

          set({ isRequesting: true, error: null });
          try {
            const activeRes = await getPlatform().api.get('/blackjack/status').catch(() => ({ data: null }));

            const active = activeRes.data?.data;
            clearFairRoundsFor(BLACKJACK_GAME_ID);
            if (active && active.status === 'PLAYER_TURN') {
              noteServerHand(active, true);
              set({
                status: 'player-turn', bet: Number(active.wager_amount), doubled: active.doubled, playerHand: active.initial_player_hand,
                dealerHand: active.initial_dealer_hand, dealerHoleHidden: true, activeRoundId: active.id, lastResult: null,
              });
            } else {
              get().reset();
            }
          } catch (e) {
            console.error(e);
          } finally {
            set({ isRequesting: false });
          }
        },

        reset: () => set({
          status: 'idle', bet: 0, doubled: false, playerHand: emptyHand, dealerHand: emptyHand, dealerHoleHidden: false, deck: [], activeRoundId: null, lastResult: null, error: null,
        }),
      }),
      {
        name: 'winpeer-blackjack-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          betInput: s.betInput,
        }),
      }
    )
  )
);

function beginDealerTurn(get: Get, set: Set): void {
  set({ status: 'dealer-turn' });
  window.setTimeout(() => {
    set({ dealerHoleHidden: false });
    window.setTimeout(() => dealerStep(get, set), DEALER_TICK_MS);
  }, HOLE_REVEAL_DELAY_MS);
}

function dealerStep(get: Get, set: Set): void {
  const s = get();
  if (s.status !== 'dealer-turn') return;
  const total = handValue(s.dealerHand).total;
  if (total >= DEALER_STAND) { settleNow(get, set); return; }
  const next = s.deck[0];
  if (!next) { settleNow(get, set); return; }
  set({ dealerHand: [...s.dealerHand, next], deck: s.deck.slice(1) });
  window.setTimeout(() => dealerStep(get, set), DEALER_TICK_MS);
}

function settleNow(get: Get, set: Set): void {
  const s = get();
  const stake = s.doubled ? s.bet * 2 : s.bet;
  const { outcome, payout } = settleHands(s.playerHand, s.dealerHand, stake, s.doubled);
  const finalPayout = round2(payout);
  if (finalPayout > 0) getPlatform().wallet.credit(finalPayout);

  const kind: BlackjackResult['kind'] = finalPayout > stake ? 'win' : finalPayout === stake ? 'push' : 'loss';
  const round: BlackjackRound = {
    id: uid(), bet: s.bet, doubled: s.doubled, playerHand: s.playerHand, dealerHand: s.dealerHand,
    playerTotal: handValue(s.playerHand).total, dealerTotal: handValue(s.dealerHand).total,
    outcome, payout: finalPayout, timestamp: Date.now(),
    serverSeed: handFairSeeds?.serverSeed ?? undefined,
    serverSeedHash: handFairSeeds?.serverSeedHash,
    clientSeed: handFairSeeds?.clientSeed,
    nonce: handFairSeeds?.nonce,
  };
  recordBlackjackRound(round, kind);

  const isDemo = isDemoSession();
  set((cur) => ({
    status: 'idle', bet: 0, doubled: false, dealerHoleHidden: false, deck: [],
    lastResult: { kind, amount: kind === 'win' ? finalPayout : stake, stake, outcome, playerTotal: round.playerTotal, dealerTotal: round.dealerTotal },
    ...(isDemo
      ? { demoHistory: [round, ...cur.demoHistory].slice(0, HISTORY_SIZE) }
      : { history: [round, ...cur.history].slice(0, HISTORY_SIZE) }),
  }));
}

export const BLACKJACK_DEALER_TICK_MS = DEALER_TICK_MS;

onDemoModeChange((enabled) => {
  const store = useBlackjackStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useBlackjackStore.setState({ history: [] });
}, BLACKJACK_GAME_ID);
