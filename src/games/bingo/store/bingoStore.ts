import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  BingoCard,
  BingoCardCount,
  BingoCardResult,
  BingoResult,
  BingoRound,
  BingoStatus,
} from '../types';
import {
  BINGO_DRAW_COUNT,
  drawBingoBalls,
  evaluateCard,
  generateBingoCards,
} from '../utils/bingo';
import { getPlatform, isDemoSession, onDemoModeChange, syncUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { beginFairRound, beginServerFairRound, recordFairRound, serverSeedsOf } from '../../core/fair';
import { BINGO_GAME_ID, BINGO_GAME_NAME, bingoResultOf } from '../fair';

const DEMO_HISTORY_SIZE = 50;
const ANIMATION_BALL_INTERVAL_MS = 200;
const SETTLE_DELAY_MS = 400;

let activePage0Promise: Promise<{ items: BingoRound[]; totalPages: number } | null> | null = null;

const round2 = (n: number) => Math.round(n * 100) / 100;

const syncWalletBalance = (walletData: any) => {
  if (!walletData) return;
  const finalBalance = Number(walletData.balance);
  syncUserBalance(finalBalance);
};

export interface BingoState {
  betPerCard: number;
  cardCount: BingoCardCount;
  cards: BingoCard[];
  activeCardIndex: number;

  status: BingoStatus;
  bet: number;
  turbo: boolean;

  drawn: number[];
  revealCount: number;

  lastResult: BingoResult | null;
  history: BingoRound[];
  demoHistory: BingoRound[];
  clearDemoSession: () => void;
  error: string | null;

  previewModalIndex: number | null;
  openPreviewModal: (idx: number) => void;
  closePreviewModal: () => void;
  nextPreviewModal: () => void;
  prevPreviewModal: () => void;

  setBetPerCard: (v: number) => void;
  setCardCount: (c: BingoCardCount) => void;
  setActiveCardIndex: (idx: number) => void;
  toggleTurbo: () => void;
  shuffleCards: () => void;
  startDraw: () => Promise<void>;
  reset: () => void;
  clearError: () => void;
  fetchHistoryPage: (pageIndex: number) => Promise<{ items: BingoRound[]; totalPages: number } | null>;
}

export const useBingoStore = create<BingoState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        let drawTimer: number | null = null;

        const clearTimer = () => {
          if (drawTimer !== null) {
            window.clearInterval(drawTimer);
            drawTimer = null;
          }
        };

        return {
          betPerCard: 1,
          cardCount: 1,
          cards: generateBingoCards(50),
          activeCardIndex: 0,

          status: 'idle',
          bet: 0,
          turbo: false,

          drawn: [],
          revealCount: 0,

          lastResult: null,
          history: [],
          demoHistory: [],
          clearDemoSession: () => set({ demoHistory: [] }),
          error: null,

          previewModalIndex: null,

          openPreviewModal: (idx) => set({ previewModalIndex: idx }),
          closePreviewModal: () => set({ previewModalIndex: null }),
          nextPreviewModal: () => {
            const current = get().previewModalIndex;
            const count = get().cardCount;
            if (current === null || count <= 1) return;
            set({ previewModalIndex: (current + 1) % count });
          },
          prevPreviewModal: () => {
            const current = get().previewModalIndex;
            const count = get().cardCount;
            if (current === null || count <= 1) return;
            set({ previewModalIndex: (current - 1 + count) % count });
          },

          setBetPerCard: (v) => {
            if (get().status === 'drawing') return;
            set({ betPerCard: Math.max(0.1, round2(v)), error: null });
          },

          setCardCount: (count) => {
            if (get().status === 'drawing') return;
            set({
              cardCount: count,
              activeCardIndex: 0,
              drawn: [],
              revealCount: 0,
              lastResult: null,
              previewModalIndex: null,
              error: null,
            });
          },

          setActiveCardIndex: (idx) => {
            const count = get().cardCount;
            const clamped = Math.max(0, Math.min(count - 1, idx));
            set({ activeCardIndex: clamped });
          },

          toggleTurbo: () => set((s) => ({ turbo: !s.turbo })),

          shuffleCards: () => {
            if (get().status === 'drawing') return;
            set({
              cards: generateBingoCards(50),
              drawn: [],
              revealCount: 0,
              lastResult: null,
              error: null,
            });
          },

          startDraw: async () => {
            const state = get();
            if (state.status === 'drawing') return;

            const totalBet = round2(state.betPerCard * state.cardCount);
            if (totalBet <= 0) return;

            const ok = getPlatform().wallet.deduct(totalBet);
            if (!ok) {
              set({ error: 'Insufficient balance to place bet.' });
              return;
            }

            clearTimer();

            // 1. DEMO MODE (Local simulation, zero server calls, recorded to demoHistory)
            if (isDemoSession()) {
              const fair = beginFairRound(BINGO_GAME_ID);
              const drawn = drawBingoBalls(fair.random);

              const activeCards = state.cards.slice(0, state.cardCount);
              const cardResults: BingoCardResult[] = activeCards.map((card, idx) =>
                evaluateCard(card, drawn, idx, state.betPerCard),
              );

              const totalPayout = round2(cardResults.reduce((sum, cr) => sum + cr.payout, 0));
              const winningCardsCount = cardResults.filter((cr) => cr.linesCount > 0).length;
              const totalLinesCount = cardResults.reduce((sum, cr) => sum + cr.linesCount, 0);
              const bestMultiplier = Math.max(0, ...cardResults.map((cr) => cr.multiplier));
              const totalMultiplier = totalBet > 0 ? round2(totalPayout / totalBet) : 0;
              const outcome = totalPayout > 0 ? 'win' : 'loss';

              const result: BingoResult = {
                drawnNumbers: drawn,
                cardResults,
                totalPayout,
                totalMultiplier,
                winningCardsCount,
                totalLinesCount,
                bestMultiplier,
                netProfit: round2(totalPayout - totalBet),
              };

              const demoRound: BingoRound = {
                id: uid(),
                betPerCard: state.betPerCard,
                cardCount: state.cardCount,
                totalBet,
                drawnNumbers: drawn,
                winningCardsCount,
                totalLinesCount,
                multiplier: totalMultiplier,
                payout: totalPayout,
                outcome,
                timestamp: Date.now(),
                cards: activeCards,
                serverSeed: fair.seeds?.serverSeed || undefined,
                serverSeedHash: fair.seeds?.serverSeedHash,
                clientSeed: fair.seeds?.clientSeed,
                nonce: fair.seeds?.nonce,
                fairSeeds: fair.seeds
                  ? {
                    clientSeed: fair.seeds.clientSeed,
                    serverSeedHash: fair.seeds.serverSeedHash,
                    serverSeed: fair.seeds.serverSeed,
                    nonce: fair.seeds.nonce,
                  }
                  : undefined,
              };

              const settleDemo = () => {
                const current = get();
                if (current.status !== 'drawing') return;

                if (demoRound.outcome === 'win') {
                  void getPlatform().wallet.credit(demoRound.payout);
                }

                recordFairRound({
                  gameId: BINGO_GAME_ID,
                  gameName: BINGO_GAME_NAME,
                  id: demoRound.id,
                  bet: demoRound.totalBet,
                  multiplier: demoRound.multiplier,
                  payout: demoRound.payout,
                  outcome: demoRound.outcome,
                  timestamp: demoRound.timestamp,
                  result: bingoResultOf(demoRound),
                  seeds: fair.seeds,
                });

                set({
                  status: 'settled',
                  lastResult: result,
                  demoHistory: [demoRound, ...current.demoHistory].slice(0, DEMO_HISTORY_SIZE),
                });
              };

              if (state.turbo) {
                set({
                  status: 'drawing',
                  bet: totalBet,
                  drawn,
                  revealCount: BINGO_DRAW_COUNT,
                  error: null,
                });
                settleDemo();
                return;
              }

              set({
                status: 'drawing',
                bet: totalBet,
                drawn,
                revealCount: 0,
                lastResult: null,
                error: null,
              });

              let currentReveal = 0;
              drawTimer = window.setInterval(() => {
                currentReveal += 1;
                if (currentReveal <= BINGO_DRAW_COUNT) {
                  set({ revealCount: currentReveal });
                }
                if (currentReveal >= BINGO_DRAW_COUNT) {
                  clearTimer();
                  window.setTimeout(settleDemo, SETTLE_DELAY_MS);
                }
              }, ANIMATION_BALL_INTERVAL_MS);
              return;
            }

            // 2. REAL MODE (Server API call with database transaction and provably fair seeds)
            try {
              const activeCards = state.cards.slice(0, state.cardCount);
              const clientSeed = uid();

              const res = await getPlatform().api.post('/bingo/play', {
                betPerCard: state.betPerCard,
                cardCount: state.cardCount,
                cards: activeCards,
                clientSeed,
              });

              if (!res.data.success) {
                getPlatform().wallet.credit(totalBet);
                set({ error: res.data.message || 'Failed to start Bingo round', status: 'idle' });
                return;
              }

              const { round: serverRound, result: serverResult, wallet: serverWallet } = res.data.data;
              beginServerFairRound(BINGO_GAME_ID, String(serverRound.id));

              const drawn = serverRound.drawn_numbers;

              const settleReal = () => {
                const cur = get();
                if (cur.status !== 'drawing') return;

                syncWalletBalance(serverWallet);

                const newRoundRecord: BingoRound = {
                  id: serverRound.id,
                  betPerCard: Number(serverRound.bet_per_card),
                  cardCount: Number(serverRound.card_count),
                  totalBet: Number(serverRound.wager_amount),
                  drawnNumbers: serverRound.drawn_numbers,
                  winningCardsCount: Number(serverRound.winning_cards_count),
                  totalLinesCount: Number(serverRound.total_lines_count),
                  multiplier: Number(serverRound.multiplier),
                  payout: Number(serverRound.payout_amount),
                  outcome: serverResult.kind,
                  timestamp: new Date(serverRound.created_at).getTime(),
                  cards: serverRound.cards || activeCards,
                  serverSeed: serverRound.server_seed || undefined,
                  serverSeedHash: serverRound.server_seed_hash || undefined,
                  clientSeed: serverRound.client_seed || undefined,
                  nonce: serverRound.nonce != null ? Number(serverRound.nonce) : undefined,
                  fairSeeds: {
                    clientSeed: serverRound.client_seed,
                    serverSeedHash: serverRound.server_seed_hash,
                    serverSeed: serverRound.server_seed || null,
                    nonce: Number(serverRound.nonce),
                  },
                };

                recordFairRound({
                  gameId: BINGO_GAME_ID,
                  gameName: BINGO_GAME_NAME,
                  id: newRoundRecord.id,
                  bet: newRoundRecord.totalBet,
                  multiplier: newRoundRecord.multiplier,
                  payout: newRoundRecord.payout,
                  outcome: newRoundRecord.outcome,
                  timestamp: newRoundRecord.timestamp,
                  result: bingoResultOf(newRoundRecord),
                  seeds: serverSeedsOf(serverRound),
                });

                set({
                  status: 'settled',
                  lastResult: serverResult,
                  history: [newRoundRecord, ...cur.history].slice(0, DEMO_HISTORY_SIZE),
                });
              };

              if (state.turbo) {
                set({
                  status: 'drawing',
                  bet: totalBet,
                  drawn,
                  revealCount: BINGO_DRAW_COUNT,
                  error: null,
                });
                settleReal();
                return;
              }

              set({
                status: 'drawing',
                bet: totalBet,
                drawn,
                revealCount: 0,
                lastResult: null,
                error: null,
              });

              let currentReveal = 0;
              drawTimer = window.setInterval(() => {
                currentReveal += 1;
                if (currentReveal <= BINGO_DRAW_COUNT) {
                  set({ revealCount: currentReveal });
                }
                if (currentReveal >= BINGO_DRAW_COUNT) {
                  clearTimer();
                  window.setTimeout(settleReal, SETTLE_DELAY_MS);
                }
              }, ANIMATION_BALL_INTERVAL_MS);
            } catch (err: any) {
              getPlatform().wallet.credit(totalBet);
              set({
                error: err.response?.data?.message || err.message || 'Error occurred during Bingo draw.',
                status: 'idle',
              });
            }
          },

          clearError: () => set({ error: null }),

          reset: () => {
            clearTimer();
            set({
              status: 'idle',
              bet: 0,
              drawn: [],
              revealCount: 0,
              lastResult: null,
              error: null,
            });
          },

          fetchHistoryPage: async (pageIndex: number) => {
            if (isDemoSession()) return null;
            if (pageIndex === 0 && activePage0Promise) return activePage0Promise;

            const promise = (async () => {
              try {
                const res = await getPlatform().api.get(`/bingo/history?limit=10&page=${pageIndex + 1}`);
                if (res.data.success && res.data.data?.rounds) {
                  const items: BingoRound[] = res.data.data.rounds.map((serverRound: any) => ({
                    id: serverRound.id,
                    betPerCard: Number(serverRound.bet_per_card),
                    cardCount: Number(serverRound.card_count),
                    totalBet: Number(serverRound.wager_amount),
                    drawnNumbers: serverRound.drawn_numbers || [],
                    winningCardsCount: Number(serverRound.winning_cards_count || 0),
                    totalLinesCount: Number(serverRound.total_lines_count || 0),
                    multiplier: Number(serverRound.multiplier || 0),
                    outcome: serverRound.is_won ? 'win' : 'loss',
                    payout: Number(serverRound.payout_amount || 0),
                    timestamp: new Date(serverRound.created_at).getTime(),
                    cards: serverRound.cards,
                    serverSeed: serverRound.server_seed || undefined,
                    serverSeedHash: serverRound.server_seed_hash || undefined,
                    clientSeed: serverRound.client_seed || undefined,
                    nonce: serverRound.nonce != null ? Number(serverRound.nonce) : undefined,
                    fairSeeds: {
                      clientSeed: serverRound.client_seed,
                      serverSeedHash: serverRound.server_seed_hash,
                      serverSeed: serverRound.server_seed || null,
                      nonce: Number(serverRound.nonce),
                    },
                  }));
                  if (pageIndex === 0 && get().history.length === 0 && items.length > 0) {
                    set({ history: items.slice(0, DEMO_HISTORY_SIZE) });
                  }
                  return {
                    items,
                    totalPages: res.data.data.totalPages,
                  };
                }
                return null;
              } catch (error) {
                console.error('Failed to fetch bingo history page:', error);
                return null;
              } finally {
                if (pageIndex === 0) activePage0Promise = null;
              }
            })();

            if (pageIndex === 0) {
              activePage0Promise = promise;
            }
            return promise;
          },
        };
      },
      {
        name: 'winpeer-bingo-ui',
        version: 2,
        partialize: (state) => ({
          betPerCard: state.betPerCard,
          cardCount: state.cardCount,
          turbo: state.turbo,
          demoHistory: state.demoHistory.slice(0, DEMO_HISTORY_SIZE),
        }),
      },
    ),
  ),
);

onDemoModeChange((enabled) => {
  const store = useBingoStore.getState();
  store.reset();
  if (enabled) {
    store.clearDemoSession();
    useBingoStore.setState({ history: [] });
  } else {
    useBingoStore.setState({ history: [] });
  }
}, BINGO_GAME_ID);
