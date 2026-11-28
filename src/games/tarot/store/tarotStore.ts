import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type {
  MultiplierPill,
  TarotAutoBetConfig,
  TarotCardData,
  TarotDifficulty,
  TarotGameStatus,
  TarotRoundResult,
} from '../types';
import {
  calculateTarotMultiplier,
  drawMajorArcana,
  drawMinorArcana,
  roundMoney,
} from '../utils/tarot';
import {
  getPlatform,
  isDemoSession,
  onDemoModeChange,
  syncUserBalance,
} from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  beginFairRound,
  clearFairRoundsFor,
  recordFairRound,
} from '../../core/fair';
import { tarotSound } from '../hooks/useTarotSound';

export const TAROT_GAME_ID = 'tarot';
export const TAROT_GAME_NAME = 'Tarot';

const DEFAULT_PILLS: MultiplierPill[] = [
  { id: 'p1', label: '1.60x', isWin: true },
  { id: 'p2', label: '2.50x', isWin: true },
  { id: 'p3', label: '0.00x', isWin: false },
  { id: 'p4', label: '0.00x', isWin: false },
  { id: 'p5', label: '2.50x', isWin: true },
  { id: 'p6', label: '2.50x', isWin: true },
];

const DEFAULT_DEMO_ROUNDS: TarotRoundResult[] = [
  {
    id: 'tarot-demo-1',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'cu_2', name: 'Two of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    middleCard: { id: 'temperance', name: 'Temperance', roman: 'XIV', arcana: 'major', multiplier: 1.6, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'pe_2', name: 'Two of Pentacles', suit: 'pentacles', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#10b981' },
    finalMultiplier: 1.6,
    payout: 16,
    outcome: 'win',
    timestamp: Date.now() - 360000,
  },
  {
    id: 'tarot-demo-2',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'cu_3', name: 'Three of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    middleCard: { id: 'emperor', name: 'The Emperor', roman: 'IV', arcana: 'major', multiplier: 2.5, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'pe_3', name: 'Three of Pentacles', suit: 'pentacles', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#10b981' },
    finalMultiplier: 2.5,
    payout: 25,
    outcome: 'win',
    timestamp: Date.now() - 300000,
  },
  {
    id: 'tarot-demo-3',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'sw_10', name: 'Ten of Swords', suit: 'swords', arcana: 'minor', multiplier: 0, isBust: true, themeColor: '#ef4444' },
    middleCard: { id: 'star', name: 'The Star', roman: 'XVII', arcana: 'major', multiplier: 4.0, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'cu_4', name: 'Four of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    finalMultiplier: 0,
    payout: 0,
    outcome: 'loss',
    timestamp: Date.now() - 240000,
  },
  {
    id: 'tarot-demo-4',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'cu_5', name: 'Five of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    middleCard: { id: 'devil', name: 'The Devil', roman: 'XV', arcana: 'major', multiplier: 1.2, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'sw_3', name: 'Three of Swords', suit: 'swords', arcana: 'minor', multiplier: 0, isBust: true, themeColor: '#ef4444' },
    finalMultiplier: 0,
    payout: 0,
    outcome: 'loss',
    timestamp: Date.now() - 180000,
  },
  {
    id: 'tarot-demo-5',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'cu_6', name: 'Six of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    middleCard: { id: 'emperor', name: 'The Emperor', roman: 'IV', arcana: 'major', multiplier: 2.5, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'pe_4', name: 'Four of Pentacles', suit: 'pentacles', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#10b981' },
    finalMultiplier: 2.5,
    payout: 25,
    outcome: 'win',
    timestamp: Date.now() - 120000,
  },
  {
    id: 'tarot-demo-6',
    gameId: TAROT_GAME_ID,
    gameName: TAROT_GAME_NAME,
    bet: 10,
    difficulty: 'easy',
    leftCard: { id: 'cu_7', name: 'Seven of Cups', suit: 'cups', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#06b6d4' },
    middleCard: { id: 'emperor', name: 'The Emperor', roman: 'IV', arcana: 'major', multiplier: 2.5, isBust: false, themeColor: '#fbbf24' },
    rightCard: { id: 'pe_5', name: 'Five of Pentacles', suit: 'pentacles', arcana: 'minor', multiplier: 1.0, isBust: false, themeColor: '#10b981' },
    finalMultiplier: 2.5,
    payout: 25,
    outcome: 'win',
    timestamp: Date.now() - 60000,
  },
];

export interface TarotState {
  betInput: number;
  currentBet: number;
  dealId: number;
  difficulty: TarotDifficulty;
  mode: 'manual' | 'auto';
  status: TarotGameStatus;
  cards: {
    left: TarotCardData | null;
    middle: TarotCardData | null;
    right: TarotCardData | null;
  };
  revealed: {
    left: boolean;
    middle: boolean;
    right: boolean;
  };
  totalMultiplier: number;
  payout: number;
  history: TarotRoundResult[];
  demoHistory: TarotRoundResult[];
  pills: MultiplierPill[];
  lastResult: TarotRoundResult | null;
  error: string | null;
  autoConfig: TarotAutoBetConfig;

  // Actions
  setBetInput: (bet: number) => void;
  setDifficulty: (diff: TarotDifficulty) => void;
  setMode: (mode: 'manual' | 'auto') => void;
  setAutoConfig: (config: Partial<TarotAutoBetConfig>) => void;
  startAutoBet: () => void;
  stopAutoBet: () => void;
  clearError: () => void;
  reset: () => void;
  placeBet: () => Promise<void>;
}

export const useTarotStore = create<TarotState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        betInput: 10,
        currentBet: 10,
        dealId: 0,
        difficulty: 'medium',
        mode: 'manual',
        status: 'idle',
        cards: {
          left: null,
          middle: null,
          right: null,
        },
        revealed: {
          left: false,
          middle: false,
          right: false,
        },
        totalMultiplier: 0,
        payout: 0,
        history: [],
        demoHistory: [...DEFAULT_DEMO_ROUNDS],
        pills: DEFAULT_PILLS,
        lastResult: null,
        error: null,
        autoConfig: {
          enabled: false,
          totalBets: 0,
          betsRemaining: 0,
          onWinAction: 'reset',
          onWinPercent: 0,
          onLossAction: 'reset',
          onLossPercent: 0,
          stopOnProfit: 0,
          stopOnLoss: 0,
          startingBalance: 0,
        },

        setBetInput: (bet) => {
          const validBet = Math.max(0, bet);
          const s = get();
          if (
            s.status === 'settled' ||
            (s.status === 'idle' && (s.lastResult !== null || s.cards.middle !== null || s.revealed.middle))
          ) {
            set({
              betInput: validBet,
              status: 'idle',
              cards: { left: null, middle: null, right: null },
              revealed: { left: false, middle: false, right: false },
              totalMultiplier: 0,
              payout: 0,
              lastResult: null,
              error: null,
            });
          } else {
            set({ betInput: validBet });
          }
        },
        setDifficulty: (difficulty) => {
          if (get().status !== 'idle' && get().status !== 'settled') return;
          set({
            difficulty,
            status: 'idle',
            cards: { left: null, middle: null, right: null },
            revealed: { left: false, middle: false, right: false },
            totalMultiplier: 0,
            payout: 0,
            lastResult: null,
            error: null,
          });
        },
        setMode: (mode) => set({ mode }),
        setAutoConfig: (cfg) =>
          set((state) => ({ autoConfig: { ...state.autoConfig, ...cfg } })),

        startAutoBet: () => {
          const s = get();
          const platform = getPlatform();
          const balance = platform.wallet.getBalance();
          set({
            autoConfig: {
              ...s.autoConfig,
              enabled: true,
              betsRemaining: s.autoConfig.totalBets,
              startingBalance: balance,
            },
          });
          get().placeBet();
        },

        stopAutoBet: () => {
          set((state) => ({
            autoConfig: {
              ...state.autoConfig,
              enabled: false,
              betsRemaining: 0,
            },
          }));
        },

        clearError: () => set({ error: null }),

        reset: () =>
          set({
            status: 'idle',
            dealId: 0,
            cards: { left: null, middle: null, right: null },
            revealed: { left: false, middle: false, right: false },
            totalMultiplier: 0,
            payout: 0,
            lastResult: null,
            error: null,
          }),

        placeBet: async () => {
          const s = get();
          if (s.status !== 'idle' && s.status !== 'settled') return;

          const bet = s.betInput;
          const platform = getPlatform();
          const isDemoBet = bet === 0;
          const activeBet = isDemoBet ? 10 : bet;

          if (!isDemoBet) {
            const ok = platform.wallet.deduct(activeBet);
            if (!ok) {
              set({ error: 'Insufficient balance' });
              get().stopAutoBet();
              return;
            }
            syncUserBalance(undefined);
          }

          const fair = beginFairRound(TAROT_GAME_ID);

          // Draw cards using fair RNG
          const middleCard = drawMajorArcana(s.difficulty, fair.random());
          const leftCard = drawMinorArcana(s.difficulty, fair.random());
          const rightCard = drawMinorArcana(s.difficulty, fair.random());

          const finalMultiplier = calculateTarotMultiplier(
            leftCard,
            middleCard,
            rightCard,
            s.difficulty,
          );
          const payout = roundMoney(activeBet * finalMultiplier);
          const isWin = finalMultiplier > 0 && payout > 0;

          // Sound: Deal whoosh
          tarotSound.playCardDeal();

          set((prev) => ({
            currentBet: activeBet,
            dealId: prev.dealId + 1,
            status: 'dealing',
            cards: { left: leftCard, middle: middleCard, right: rightCard },
            revealed: { left: false, middle: false, right: false },
            totalMultiplier: 0,
            payout: 0,
            error: null,
          }));

          // Animation Sequence (Matching Stake Tarot: 3 cards deal in face-down, then flip in order)
          // 1. Reveal Middle (Major Arcana) - starts after cards slide up into place
          setTimeout(() => {
            tarotSound.playCardFlip('major');
            set((prev) => ({
              status: 'flipping_middle',
              revealed: { ...prev.revealed, middle: true },
            }));
          }, 600);

          // 2. Reveal Left (Minor Arcana)
          setTimeout(() => {
            tarotSound.playCardFlip(leftCard.isBust ? 'bust' : 'minor');
            set((prev) => ({
              status: 'flipping_left',
              revealed: { ...prev.revealed, left: true },
            }));
          }, 1200);

          // 3. Reveal Right (Minor Arcana)
          setTimeout(() => {
            tarotSound.playCardFlip(rightCard.isBust ? 'bust' : 'minor');
            set((prev) => ({
              status: 'flipping_right',
              revealed: { ...prev.revealed, right: true },
            }));
          }, 1800);

          // 4. Settle Round
          setTimeout(() => {
            if (isWin && !isDemoBet) {
              platform.wallet.credit(payout);
              syncUserBalance(undefined);
            }

            if (isWin) {
              tarotSound.playWin(finalMultiplier);
            }

            const result: TarotRoundResult = {
              id: uid(),
              gameId: TAROT_GAME_ID,
              gameName: TAROT_GAME_NAME,
              bet: activeBet,
              difficulty: s.difficulty,
              leftCard,
              middleCard,
              rightCard,
              finalMultiplier,
              payout,
              outcome: isWin ? 'win' : 'loss',
              timestamp: Date.now(),
              serverSeed: fair.seeds.serverSeed ?? undefined,
              serverSeedHash: fair.seeds.serverSeedHash,
              clientSeed: fair.seeds.clientSeed,
              nonce: fair.seeds.nonce,
            };

            const isDemo = isDemoSession() || isDemoBet;
            recordFairRound({
              id: result.id,
              gameId: TAROT_GAME_ID,
              gameName: TAROT_GAME_NAME,
              bet: activeBet,
              multiplier: finalMultiplier,
              payout,
              outcome: isWin ? 'win' : 'loss',
              timestamp: result.timestamp,
              result: {
                finalMultiplier,
                leftCard: leftCard.name,
                middleCard: middleCard.name,
                rightCard: rightCard.name,
                leftMultiplier: leftCard.multiplier,
                middleMultiplier: middleCard.multiplier,
                rightMultiplier: rightCard.multiplier,
                leftIsBust: leftCard.isBust,
                rightIsBust: rightCard.isBust,
              },
              seeds: fair.seeds,
            });

            const pill: MultiplierPill = {
              id: uid(),
              label: `${finalMultiplier.toFixed(2)}x`,
              isWin,
            };

            set((prev) => ({
              status: 'settled',
              totalMultiplier: finalMultiplier,
              payout,
              lastResult: result,
              pills: [pill, ...prev.pills.slice(0, 11)],
              history: isDemo ? prev.history : [result, ...prev.history.slice(0, 49)],
              demoHistory: isDemo ? [result, ...prev.demoHistory.slice(0, 49)] : prev.demoHistory,
            }));

            // Auto-bet logic
            const currentAuto = get().autoConfig;
            if (currentAuto.enabled) {
              const currentBalance = platform.wallet.getBalance();
              const profitSoFar = currentBalance - currentAuto.startingBalance;

              if (
                currentAuto.stopOnProfit > 0 &&
                profitSoFar >= currentAuto.stopOnProfit
              ) {
                get().stopAutoBet();
                return;
              }
              if (
                currentAuto.stopOnLoss > 0 &&
                profitSoFar <= -currentAuto.stopOnLoss
              ) {
                get().stopAutoBet();
                return;
              }

              const nextBetsRemaining = currentAuto.betsRemaining - 1;
              if (currentAuto.totalBets > 0 && nextBetsRemaining <= 0) {
                get().stopAutoBet();
                return;
              }

              // Adjust bet on win/loss
              let nextBet = bet;
              if (isWin) {
                if (currentAuto.onWinAction === 'reset') {
                  nextBet = s.betInput;
                } else if (currentAuto.onWinPercent > 0) {
                  nextBet = roundMoney(bet * (1 + currentAuto.onWinPercent / 100));
                }
              } else {
                if (currentAuto.onLossAction === 'reset') {
                  nextBet = s.betInput;
                } else if (currentAuto.onLossPercent > 0) {
                  nextBet = roundMoney(bet * (1 + currentAuto.onLossPercent / 100));
                }
              }

              set((prev) => ({
                betInput: nextBet,
                autoConfig: {
                  ...prev.autoConfig,
                  betsRemaining: nextBetsRemaining,
                },
              }));

              setTimeout(() => {
                if (get().autoConfig.enabled) {
                  get().placeBet();
                }
              }, 300);
            }
          }, 2450);
        },
      }),
      {
        name: 'winpeer_tarot_store',
        partialize: (s) => ({
          betInput: s.betInput,
          difficulty: s.difficulty,
          history: s.history,
          demoHistory: s.demoHistory,
        }),
      },
    ),
  ),
);

// Clear on demo mode switch
onDemoModeChange(() => {
  clearFairRoundsFor(TAROT_GAME_ID);
  useTarotStore.getState().reset();
});
