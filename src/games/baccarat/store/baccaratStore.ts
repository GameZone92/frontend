import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  BaccaratBetKey,
  BaccaratCard,
  BaccaratResult,
  BaccaratRound,
  BaccaratStatus,
} from '../types';
import { freshDeck, handValue, playRound, settleBets } from '../utils/baccarat';
import { getPlatform, isDemoSession, onDemoModeChange, adjustUserBalance, syncUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, recordFairRound, serverSeedsOf, type FairSeedInfo } from '../../core/fair';
import { BACCARAT_GAME_ID, BACCARAT_GAME_NAME, baccaratResultOf } from '../fair';

const HISTORY_SIZE = 50;

/** Seeds of the local deal in progress (its deck is shuffled from them). */
let dealFairSeeds: FairSeedInfo | null = null;
/** Server id of the deal in progress (server rounds), so the snapshot matches the history row. */
let dealServerRoundId: string | null = null;
const CARD_TICK_MS = 320;
const POST_INITIAL_PAUSE_MS = 450;
const POST_DEAL_PAUSE_MS = 550;

const round2 = (n: number) => Math.round(n * 100) / 100;

const emptyHand: BaccaratCard[] = [];
const emptyBets: Record<BaccaratBetKey, number> = {
  player: 0,
  banker: 0,
  tie: 0,
};

export interface BaccaratState {
  chipValue: number;

  bets: Record<BaccaratBetKey, number>;
  totalStake: number;

  status: BaccaratStatus;
  roundStake: number;
  fullPlayerHand: BaccaratCard[];
  fullBankerHand: BaccaratCard[];
  visiblePlayerHand: BaccaratCard[];
  visibleBankerHand: BaccaratCard[];

  lastResult: BaccaratResult | null;
  history: BaccaratRound[];
  demoHistory: BaccaratRound[];

  isRequesting: boolean;
  error: string | null;
  pendingBalance: number | null;

  setChipValue: (v: number) => void;
  placeBet: (key: BaccaratBetKey) => void;
  removeBet: (key: BaccaratBetKey) => void;
  clearBets: () => void;
  deal: () => Promise<void>;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: BaccaratRound[], totalPages: number } | null>;
  clearDemoSession: () => void;
  reset: () => void;
}

let activePage0Promise: Promise<any> | null = null;

const mapApiToRound = (data: any): BaccaratRound => ({
  id: data.id,
  bets: typeof data.bets === 'string' ? JSON.parse(data.bets) : data.bets,
  totalStake: Number(data.totalStake ?? data.total_wager_amount ?? 0),
  playerHand: typeof (data.playerHand || data.player_hand) === 'string' ? JSON.parse(data.playerHand || data.player_hand) : (data.playerHand || data.player_hand),
  bankerHand: typeof (data.bankerHand || data.banker_hand) === 'string' ? JSON.parse(data.bankerHand || data.banker_hand) : (data.bankerHand || data.banker_hand),
  playerTotal: data.playerTotal ?? data.player_total,
  bankerTotal: data.bankerTotal ?? data.banker_total,
  outcome: data.outcome,
  payout: Number(data.payout ?? data.payout_amount ?? 0),
  timestamp: new Date(data.timestamp || data.created_at || data.createdAt).getTime(),
  serverSeed: data.server_seed || data.serverSeed,
  serverSeedHash: data.server_seed_hash || data.serverSeedHash,
  clientSeed: data.client_seed || data.clientSeed,
  nonce: data.nonce,
});

export const useBaccaratStore = create<BaccaratState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        chipValue: 5,

        bets: emptyBets,
        totalStake: 0,

        status: 'idle',
        roundStake: 0,
        fullPlayerHand: emptyHand,
        fullBankerHand: emptyHand,
        visiblePlayerHand: emptyHand,
        visibleBankerHand: emptyHand,

        lastResult: null,
        history: [],
        demoHistory: [],
        clearDemoSession: () => set({ demoHistory: [] }),

        isRequesting: false,
        error: null,
        pendingBalance: null as number | null,

        setChipValue: (v) => set({ chipValue: Math.max(0, round2(v)) }),

        placeBet: (key) => {
          const s = get();
          if (s.status !== 'idle' || s.isRequesting) return;
          const amount = s.chipValue;
          if (amount <= 0) return;
          if (isDemoSession()) {
            const ok = getPlatform().wallet.deduct(amount);
            if (!ok) return;
          } else {
            // Optimistic local deduct; `deal` reconciles with the server balance.
            const balance = getPlatform().session.getUserBalance();
            if (balance === null || balance < amount) return;
            adjustUserBalance(-amount);
          }
          const prev = s.bets[key] ?? 0;
          set({
            bets: { ...s.bets, [key]: round2(prev + amount) },
            totalStake: round2(s.totalStake + amount),
            lastResult: null,
          });
        },

        removeBet: (key) => {
          const s = get();
          if (s.status !== 'idle' || s.isRequesting) return;
          const stake = s.bets[key];
          if (!stake || stake <= 0) return;
          if (isDemoSession()) getPlatform().wallet.credit(stake);
          else adjustUserBalance(stake);
          set({
            bets: { ...s.bets, [key]: 0 },
            totalStake: round2(s.totalStake - stake),
          });
        },

        clearBets: () => {
          const s = get();
          if (s.status !== 'idle' || s.isRequesting) return;
          if (s.totalStake > 0) {
            if (isDemoSession()) getPlatform().wallet.credit(s.totalStake);
            else adjustUserBalance(s.totalStake);
          }
          set({
            bets: emptyBets,
            totalStake: 0,
            lastResult: null,
          });
        },

        deal: async () => {
          const s = get();
          if (s.status !== 'idle' || s.isRequesting) return;
          if (s.totalStake <= 0) return;

          set({ isRequesting: true, error: null });

          const isDemo = isDemoSession();

          let resolvedPlayerHand: BaccaratCard[] = [];
          let resolvedBankerHand: BaccaratCard[] = [];

          if (isDemo) {
            const fair = beginFairRound(BACCARAT_GAME_ID);
            dealFairSeeds = fair.seeds;
            const deck = freshDeck(fair.random);
            const resolved = playRound(deck);
            resolvedPlayerHand = resolved.playerHand;
            resolvedBankerHand = resolved.bankerHand;
          } else {
            try {
              const clientSeed = crypto.getRandomValues(new Uint32Array(4)).join('-');
              const response = await getPlatform().api.post('/baccarat/play', {
                bets: s.bets,
                clientSeed,
              });

              if (!response.data.success) {
                throw new Error(response.data.message || 'Deal request failed.');
              }

              const { round, wallet } = response.data.data;
              dealFairSeeds = serverSeedsOf(round);
              dealServerRoundId = round.id != null ? String(round.id) : null;
              beginServerFairRound(BACCARAT_GAME_ID, dealServerRoundId);

              if (getPlatform().session.hasUser()) {
                set({ pendingBalance: Number(wallet.balance) });
              }

              const rawPlayer = round.playerHand || round.player_hand;
              const rawBanker = round.bankerHand || round.banker_hand;

              resolvedPlayerHand = typeof rawPlayer === 'string' ? JSON.parse(rawPlayer) : rawPlayer;
              resolvedBankerHand = typeof rawBanker === 'string' ? JSON.parse(rawBanker) : rawBanker;

            } catch (err: any) {
              // Stakes stay on the felt (still deducted), so the player can retry or clear the bets to be refunded.
              set({ isRequesting: false, error: err.response?.data?.message || err.message, status: 'idle' });
              return;
            }
          }

          set({
            status: 'dealing',
            isRequesting: false,
            roundStake: s.totalStake,
            fullPlayerHand: resolvedPlayerHand,
            fullBankerHand: resolvedBankerHand,
            visiblePlayerHand: emptyHand,
            visibleBankerHand: emptyHand,
            lastResult: null,
          });

          revealSequentially(
            get,
            set,
            resolvedPlayerHand,
            resolvedBankerHand,
          );
        },

        reset: () =>
          set({
            status: 'idle',
            bets: emptyBets,
            totalStake: 0,
            roundStake: 0,
            fullPlayerHand: emptyHand,
            fullBankerHand: emptyHand,
            visiblePlayerHand: emptyHand,
            visibleBankerHand: emptyHand,
            lastResult: null,
            error: null,
          }),

        fetchHistoryPage: async (pageIndex: number) => {
          if (isDemoSession()) return null;
          if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

          const promise = (async () => {
            try {
              const response = await getPlatform().api.get(`/baccarat/history?limit=10&page=${pageIndex + 1}`);
              if (response.data.success && response.data.data?.rounds) {
                return {
                  items: response.data.data.rounds.map(mapApiToRound),
                  totalPages: response.data.data.totalPages,
                };
              }
              return null;
            } catch (error) {
              console.error("Failed to fetch history:", error);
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
      }),
      {
        name: 'winpeer-baccarat-history',
        version: 1,
        partialize: (s) => ({
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
          chipValue: s.chipValue,
        }),
      },
    ),
  ),
);

type Get = () => BaccaratState;
type Set = (
  partial:
    | Partial<BaccaratState>
    | ((s: BaccaratState) => Partial<BaccaratState>),
) => void;

function revealSequentially(
  get: Get,
  set: Set,
  playerFull: BaccaratCard[],
  bankerFull: BaccaratCard[],
): void {
  const sequence: { side: 'player' | 'banker'; card: BaccaratCard }[] = [
    { side: 'player', card: playerFull[0]! },
    { side: 'banker', card: bankerFull[0]! },
    { side: 'player', card: playerFull[1]! },
    { side: 'banker', card: bankerFull[1]! },
  ];
  if (playerFull.length > 2) {
    sequence.push({ side: 'player', card: playerFull[2]! });
  }
  if (bankerFull.length > 2) {
    sequence.push({ side: 'banker', card: bankerFull[2]! });
  }

  let stepIdx = 0;

  const tick = () => {
    if (get().status !== 'dealing') return;
    if (stepIdx >= sequence.length) {
      window.setTimeout(() => settleNow(get, set), POST_DEAL_PAUSE_MS);
      return;
    }

    const { side, card } = sequence[stepIdx]!;
    stepIdx += 1;

    set((cur) => ({
      visiblePlayerHand:
        side === 'player'
          ? [...cur.visiblePlayerHand, card]
          : cur.visiblePlayerHand,
      visibleBankerHand:
        side === 'banker'
          ? [...cur.visibleBankerHand, card]
          : cur.visibleBankerHand,
    }));

    const isJustFinishedInitial = stepIdx === 4 && sequence.length > 4;
    const delay = isJustFinishedInitial ? POST_INITIAL_PAUSE_MS : CARD_TICK_MS;
    window.setTimeout(tick, delay);
  };

  window.setTimeout(tick, CARD_TICK_MS);
}

function settleNow(get: Get, set: Set): void {
  const s = get();
  if (s.status !== 'dealing') return;

  const playerTotal = handValue(s.fullPlayerHand);
  const bankerTotal = handValue(s.fullBankerHand);
  const outcome =
    playerTotal === bankerTotal
      ? 'tie'
      : playerTotal > bankerTotal
        ? 'player'
        : 'banker';

  const { totalPayout, winners } = settleBets(s.bets, outcome);
  const isDemo = isDemoSession();
  if (isDemo && totalPayout > 0) {
    getPlatform().wallet.credit(totalPayout);
  } else if (!isDemo && s.pendingBalance !== null) {
    syncUserBalance(s.pendingBalance);
  }

  const kind: BaccaratResult['kind'] =
    totalPayout > s.roundStake
      ? 'win'
      : totalPayout === s.roundStake
        ? 'push'
        : 'loss';

  const round: BaccaratRound = {
    id: dealServerRoundId ?? uid(),
    bets: s.bets,
    totalStake: s.roundStake,
    playerHand: s.fullPlayerHand,
    bankerHand: s.fullBankerHand,
    playerTotal,
    bankerTotal,
    outcome,
    payout: totalPayout,
    timestamp: Date.now(),
    serverSeed: dealFairSeeds?.serverSeed ?? undefined,
    serverSeedHash: dealFairSeeds?.serverSeedHash,
    clientSeed: dealFairSeeds?.clientSeed,
    nonce: dealFairSeeds?.nonce,
  };

  recordFairRound({
    gameId: BACCARAT_GAME_ID,
    gameName: BACCARAT_GAME_NAME,
    id: round.id,
    bet: round.totalStake,
    multiplier: round.totalStake > 0 ? Math.round((round.payout / round.totalStake) * 100) / 100 : 0,
    payout: round.payout,
    outcome: kind,
    timestamp: round.timestamp,
    result: baccaratResultOf(round),
    // Local pair (demo) or the seeds the server disclosed (none yet for baccarat).
    seeds: dealFairSeeds,
  });
  dealFairSeeds = null;
  dealServerRoundId = null;

  set({
    status: 'idle',
    bets: emptyBets,
    totalStake: 0,
    roundStake: 0,
    lastResult: {
      kind,
      totalStake: s.roundStake,
      payout: totalPayout,
      outcome,
      playerTotal,
      bankerTotal,
      winningBets: winners,
    },
    ...(isDemo
      ? { demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE) }
      : { history: [round, ...s.history].slice(0, HISTORY_SIZE) }),
    pendingBalance: null,
  });
}

export const BACCARAT_CARD_TICK_MS = CARD_TICK_MS;

onDemoModeChange((enabled) => {
  const store = useBaccaratStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
  }
  useBaccaratStore.setState({ history: [] });
}, BACCARAT_GAME_ID);
