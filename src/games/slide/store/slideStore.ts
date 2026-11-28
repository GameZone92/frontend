import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import type { SlideCardData, SlidePlayerBet, SlideResult, SlideRound, SlideStatus } from '../types';
import {
  clampTarget,
  generateMultiplier,
  generateSlideTape,
} from '../utils/slide';
import { generateInitialSlidePlayers, generateSingleSlidePlayer } from '../utils/fakeSlidePlayers';
import { getPlatform, isDemoSession, syncUserBalance } from '../../core/platform';
import { uid } from '../../core/utils/format';
import {
  abandonFairRound,
  beginFairRound,
  beginServerFairRound,
  clearFairRoundsFor,
  recordFairRound,
  serverSeedsOf,
} from '../../core/fair';
import { SLIDE_GAME_ID, SLIDE_GAME_NAME, slideResultOf } from '../fair';

const HISTORY_SIZE = 50;
export const SLIDE_ANIMATION_DURATION_SEC = 5.4;
export const COUNTDOWN_DURATION_MS = 4500;
export const RESOLVED_PAUSE_MS = 3800;
const TARGET_SLOT_INDEX = 42;
const TOTAL_TAPE_CARDS = 65;

const round2 = (n: number) => Math.round(n * 100) / 100;

export const mapBetToSlideRound = (bet: any): SlideRound => ({
  id: String(bet.id || bet._id || ''),
  bet: Number(bet.wager_amount ?? bet.bet ?? 0),
  target: Number(bet.target ?? 2),
  rolled: Number(bet.result_multiplier ?? bet.rolled ?? 0),
  outcome: bet.is_won || bet.outcome === 'win' ? 'win' : 'loss',
  payout: Number(bet.payout_amount ?? bet.payout ?? 0),
  timestamp: new Date(bet.created_at || bet.createdAt || Date.now()).getTime(),
  serverSeed: bet.round?.server_seed || bet.server_seed || bet.serverSeed || null,
  serverSeedHash: bet.round?.server_seed_hash || bet.server_seed_hash || bet.serverSeedHash,
  clientSeed: bet.round?.client_seed || bet.client_seed || bet.clientSeed,
  nonce:
    bet.round?.nonce !== undefined
      ? Number(bet.round.nonce)
      : bet.nonce !== undefined
      ? Number(bet.nonce)
      : undefined,
});

export interface SlideState {
  betInput: number;
  target: number;

  status: SlideStatus;
  rollKey: number;

  cards: SlideCardData[];
  targetCardIndex: number;
  winningMultiplier: number | null;
  lastResult: SlideResult | null;

  // Countdown & Continuous Multiplayer Loop
  countdownEndsAt: number | null;
  countdownSeconds: number;
  resolvedAt: number | null;

  // User Bets for current and queued rounds
  userBetInCurrentRound: { bet: number; target: number } | null;
  userQueuedBet: { bet: number; target: number } | null;

  recentMultipliers: number[];

  history: SlideRound[];
  demoHistory: SlideRound[];
  isRequesting: boolean;
  error: string | null;

  // Live Players & Multi-bets State
  liveBets: SlidePlayerBet[];
  myBets: SlidePlayerBet[];
  onlineCount: number;
  addPlayerBet: (bet?: SlidePlayerBet) => void;
  resetRoundBets: () => void;

  startCountdown: () => void;
  placeUserBet: () => void;
  cancelQueuedBet: () => void;

  // Auto Bet State
  autoBetActive: boolean;
  autoBetRounds: number;
  autoBetCompleted: number;
  onWinAction: 'reset' | 'increase';
  onWinPercent: number;
  onLossAction: 'reset' | 'increase';
  onLossPercent: number;
  stopProfit: number;
  stopLoss: number;
  baseBet: number;

  setBetInput: (v: number) => void;
  setTarget: (v: number) => void;
  startSlide: () => Promise<void>;
  resolveSlide: () => void;
  stopAutoBet: () => void;
  startAutoBet: () => void;
  setAutoRounds: (n: number) => void;
  setOnWinAction: (action: 'reset' | 'increase', pct?: number) => void;
  setOnLossAction: (action: 'reset' | 'increase', pct?: number) => void;
  setStopProfit: (n: number) => void;
  setStopLoss: (n: number) => void;

  clearDemoSession: () => void;
  reset: () => void;
}

const initialCards = generateSlideTape(2.0, TARGET_SLOT_INDEX, TOTAL_TAPE_CARDS);
const initialRecent = [1.25, 3.42, 1.88, 12.5, 2.1, 1.05, 45.0, 1.95, 2.65, 150.2, 1.15, 8.4];

export const useSlideStore = create<SlideState>()(
  persist(
    subscribeWithSelector((set, get) => ({
      betInput: 10,
      target: 2,

      status: 'countdown',
      rollKey: 0,

      cards: initialCards,
      targetCardIndex: TARGET_SLOT_INDEX,
      winningMultiplier: 2.0,
      lastResult: null,

      // Countdown & Continuous Cycle
      countdownEndsAt: Date.now() + COUNTDOWN_DURATION_MS,
      countdownSeconds: 4.5,
      resolvedAt: null,

      userBetInCurrentRound: null,
      userQueuedBet: null,

      recentMultipliers: initialRecent,

      history: [],
      demoHistory: [],
      isRequesting: false,
      error: null,

      // Live Players & Multi-bets State
      liveBets: generateInitialSlidePlayers(32),
      myBets: [],
      onlineCount: 55,
      addPlayerBet: (bet) => {
        if (get().status !== 'countdown') return;
        set((s) => ({
          liveBets: [bet ?? generateSingleSlidePlayer(), ...s.liveBets].slice(0, 100),
          onlineCount: Math.min(88, s.onlineCount + (Math.random() < 0.3 ? 1 : 0)),
        }));
      },
      resetRoundBets: () =>
        set({
          liveBets: generateInitialSlidePlayers(28),
          myBets: [],
        }),

      startCountdown: () => {
        const { status, userQueuedBet } = get();
        if (status === 'sliding') return;

        const endsAt = Date.now() + COUNTDOWN_DURATION_MS;
        const freshPlayers = generateInitialSlidePlayers(26);

        let activeBet: { bet: number; target: number } | null = null;
        let myBetsList: SlidePlayerBet[] = [];

        if (userQueuedBet && userQueuedBet.bet > 0) {
          const balance = getPlatform().wallet.getBalance();
          if (balance >= userQueuedBet.bet) {
            const ok = getPlatform().wallet.deduct(userQueuedBet.bet);
            if (ok) {
              activeBet = userQueuedBet;
              const userEntry: SlidePlayerBet = {
                id: uid(),
                name: 'You',
                isUser: true,
                currency: 'USDT',
                currencySymbol: '$',
                bet: userQueuedBet.bet,
                target: userQueuedBet.target,
              };
              freshPlayers.unshift(userEntry);
              myBetsList = [userEntry];
            }
          }
        }

        set({
          status: 'countdown',
          countdownEndsAt: endsAt,
          countdownSeconds: 4.5,
          resolvedAt: null,
          lastResult: null,
          userBetInCurrentRound: activeBet,
          userQueuedBet: null,
          liveBets: freshPlayers,
          myBets: myBetsList,
          error: null,
        });
      },

      placeUserBet: () => {
        const { status, betInput, target, userBetInCurrentRound } = get();
        if (betInput <= 0) {
          set({ error: 'Please enter a valid bet amount' });
          return;
        }

        const balance = getPlatform().wallet.getBalance();
        if (betInput > balance) {
          set({ error: 'Insufficient balance' });
          return;
        }

        if (status === 'countdown' && !userBetInCurrentRound) {
          const ok = getPlatform().wallet.deduct(betInput);
          if (!ok) {
            set({ error: 'Insufficient balance' });
            return;
          }

          const userEntry: SlidePlayerBet = {
            id: uid(),
            name: 'You',
            isUser: true,
            currency: 'USDT',
            currencySymbol: '$',
            bet: betInput,
            target,
          };

          set((s) => ({
            userBetInCurrentRound: { bet: betInput, target },
            error: null,
            liveBets: [userEntry, ...s.liveBets.filter((b) => !b.isUser)],
            myBets: [userEntry, ...s.myBets],
          }));
          return;
        }

        // Queue for upcoming round
        set({
          userQueuedBet: { bet: betInput, target },
          error: null,
        });
      },

      cancelQueuedBet: () => set({ userQueuedBet: null }),

      autoBetActive: false,
      autoBetRounds: 0,
      autoBetCompleted: 0,
      onWinAction: 'reset',
      onWinPercent: 0,
      onLossAction: 'reset',
      onLossPercent: 0,
      stopProfit: 0,
      stopLoss: 0,
      baseBet: 10,

      setBetInput: (v) => set({ betInput: Math.max(0, round2(v)) }),
      setTarget: (v) => set({ target: clampTarget(v) }),

      clearDemoSession: () => set({ demoHistory: [] }),

      reset: () =>
        set({
          status: 'idle',
          lastResult: null,
          autoBetActive: false,
          error: null,
        }),

      setAutoRounds: (n) => set({ autoBetRounds: Math.max(0, n) }),
      setOnWinAction: (action, pct = 0) =>
        set({ onWinAction: action, onWinPercent: pct }),
      setOnLossAction: (action, pct = 0) =>
        set({ onLossAction: action, onLossPercent: pct }),
      setStopProfit: (n) => set({ stopProfit: Math.max(0, n) }),
      setStopLoss: (n) => set({ stopLoss: Math.max(0, n) }),
      stopAutoBet: () => set({ autoBetActive: false }),

      startAutoBet: () => {
        const { betInput, autoBetActive } = get();
        if (autoBetActive || betInput <= 0) return;
        set({
          autoBetActive: true,
          autoBetCompleted: 0,
          baseBet: betInput,
        });
        void get().startSlide();
      },

      startSlide: async () => {
        const { status, isRequesting, userBetInCurrentRound, target: defaultTarget } = get();
        if (status === 'sliding' || isRequesting) return;

        const isDemo = isDemoSession();
        const hasUserBet = userBetInCurrentRound !== null && userBetInCurrentRound.bet > 0;
        const userBet = hasUserBet ? userBetInCurrentRound.bet : 0;
        const userTarget = hasUserBet ? userBetInCurrentRound.target : defaultTarget;

        // If user placed a bet in LIVE server mode:
        if (!isDemo && hasUserBet) {
          set({ isRequesting: true, error: null });
          try {
            const response = await getPlatform().api.post('/slide/bets', {
              betAmount: userBet,
              target: userTarget,
            });

            if (!response.data.success) {
              throw new Error(response.data.message || 'Game request failed.');
            }

            const {
              bet: betData,
              result: apiResult,
              wallet: walletData,
              fairness: fairnessData,
            } = response.data.data;
            beginServerFairRound(SLIDE_GAME_ID, String(betData.id));

            const rolled = Number(apiResult.multiplier);
            const won = rolled >= userTarget;
            const payout = won ? round2(userBet * userTarget) : 0;
            const profit = won ? round2(payout - userBet) : -userBet;

            const newCards = generateSlideTape(rolled, TARGET_SLOT_INDEX, TOTAL_TAPE_CARDS);

            const round = mapBetToSlideRound({
              ...betData,
              server_seed: fairnessData?.serverSeed,
              server_seed_hash: fairnessData?.serverSeedHash,
              client_seed: fairnessData?.clientSeed,
              nonce: fairnessData?.nonce,
            });

            const result: SlideResult = {
              kind: won ? 'win' : 'loss',
              target: userTarget,
              rolled,
              payout,
              profit,
            };

            set((s) => ({
              status: 'sliding',
              isRequesting: false,
              rollKey: s.rollKey + 1,
              cards: newCards,
              winningMultiplier: rolled,
              targetCardIndex: TARGET_SLOT_INDEX,
              countdownEndsAt: null,
              lastResult: null,
            }));

            (get() as any)._pendingRound = round;
            (get() as any)._pendingResult = result;
            (get() as any)._pendingWallet = walletData;
            (get() as any)._pendingFairness = fairnessData;
            (get() as any)._pendingBetData = betData;
            (get() as any)._pendingApiResult = apiResult;
            return;
          } catch (err: any) {
            getPlatform().wallet.credit(userBet);
            set({
              userBetInCurrentRound: null,
              isRequesting: false,
              error: err.message || 'Error communicating with game server',
            });
            // Fall through to run live ambient spin so room never stalls
          }
        }

        // Demo Mode OR Spectating Mode (No User Bet)
        const fair = beginFairRound(SLIDE_GAME_ID);
        if (!hasUserBet) {
          abandonFairRound(SLIDE_GAME_ID);
        }

        const rolled = generateMultiplier(fair.random);
        const won = hasUserBet && rolled >= userTarget;
        const payout = won ? round2(userBet * userTarget) : 0;
        const profit = won ? round2(payout - userBet) : -userBet;

        const newCards = generateSlideTape(rolled, TARGET_SLOT_INDEX, TOTAL_TAPE_CARDS);

        const round: SlideRound | null = hasUserBet
          ? {
              id: uid(),
              bet: userBet,
              target: userTarget,
              rolled,
              outcome: won ? 'win' : 'loss',
              payout,
              timestamp: Date.now(),
              serverSeed: fair.seeds.serverSeed,
              serverSeedHash: fair.seeds.serverSeedHash,
              clientSeed: fair.seeds.clientSeed,
              nonce: fair.seeds.nonce,
            }
          : null;

        const result: SlideResult | null = hasUserBet
          ? {
              kind: won ? 'win' : 'loss',
              target: userTarget,
              rolled,
              payout,
              profit,
            }
          : null;

        set((s) => ({
          status: 'sliding',
          rollKey: s.rollKey + 1,
          cards: newCards,
          winningMultiplier: rolled,
          targetCardIndex: TARGET_SLOT_INDEX,
          countdownEndsAt: null,
          lastResult: null,
          error: null,
        }));

        (get() as any)._pendingRound = round;
        (get() as any)._pendingResult = result;
        (get() as any)._pendingFair = hasUserBet ? fair : null;
      },

      resolveSlide: () => {
        const { status, autoBetActive, autoBetRounds, autoBetCompleted, baseBet } = get();
        if (status !== 'sliding') return;

        const round = (get() as any)._pendingRound as SlideRound | undefined;
        const result = (get() as any)._pendingResult as SlideResult | undefined;
        const isDemo = isDemoSession();

        const rolled = result ? result.rolled : (get().winningMultiplier ?? 2.0);
        const mapWinner = (b: SlidePlayerBet): SlidePlayerBet => {
          const won = rolled >= b.target;
          return {
            ...b,
            won,
            payout: won ? round2(b.bet * b.target) : 0,
          };
        };
        const updatedLive = (get().liveBets || []).map(mapWinner);
        const updatedMy = (get().myBets || []).map(mapWinner);

        if (round && result) {
          if (isDemo) {
            if (result.kind === 'win') {
              getPlatform().wallet.credit(result.payout);
            }
            const fair = (get() as any)._pendingFair;
            if (fair) {
              recordFairRound({
                gameId: SLIDE_GAME_ID,
                gameName: SLIDE_GAME_NAME,
                id: round.id,
                bet: round.bet,
                multiplier: result.kind === 'win' ? round.target : 0,
                payout: round.payout,
                outcome: round.outcome,
                timestamp: round.timestamp,
                result: slideResultOf(round),
                seeds: fair.seeds,
              });
              clearFairRoundsFor(SLIDE_GAME_ID);
            }

            set((s) => ({
              status: 'resolved',
              resolvedAt: Date.now(),
              lastResult: result,
              demoHistory: [round, ...s.demoHistory].slice(0, HISTORY_SIZE),
              recentMultipliers: [result.rolled, ...s.recentMultipliers].slice(0, 24),
              liveBets: updatedLive,
              myBets: updatedMy,
              userBetInCurrentRound: null,
            }));
          } else {
            const walletData = (get() as any)._pendingWallet;
            const fairnessData = (get() as any)._pendingFairness;
            const betData = (get() as any)._pendingBetData;
            const apiResult = (get() as any)._pendingApiResult;

            if (walletData?.balance !== undefined) {
              syncUserBalance(Number(walletData.balance));
            }

            recordFairRound({
              gameId: SLIDE_GAME_ID,
              gameName: SLIDE_GAME_NAME,
              id: round.id,
              bet: round.bet,
              multiplier: round.outcome === 'win' ? round.target : 0,
              payout: round.payout,
              outcome: round.outcome,
              timestamp: round.timestamp,
              result: slideResultOf(round),
              seeds: serverSeedsOf(fairnessData, betData, apiResult, round),
            });
            clearFairRoundsFor(SLIDE_GAME_ID);

            set((s) => ({
              status: 'resolved',
              resolvedAt: Date.now(),
              lastResult: result,
              history: [round, ...s.history].slice(0, HISTORY_SIZE),
              recentMultipliers: [result.rolled, ...s.recentMultipliers].slice(0, 24),
              liveBets: updatedLive,
              myBets: updatedMy,
              userBetInCurrentRound: null,
            }));
          }
        } else {
          set((s) => ({
            status: 'resolved',
            resolvedAt: Date.now(),
            lastResult: null,
            recentMultipliers: [rolled, ...s.recentMultipliers].slice(0, 24),
            liveBets: updatedLive,
            myBets: updatedMy,
            userBetInCurrentRound: null,
          }));
        }

        // Auto bet progression
        if (autoBetActive && result) {
          const nextCompleted = autoBetCompleted + 1;
          const shouldStopRounds = autoBetRounds > 0 && nextCompleted >= autoBetRounds;

          let nextBet = get().betInput;
          if (result.kind === 'win') {
            if (get().onWinAction === 'reset') {
              nextBet = baseBet;
            } else if (get().onWinPercent > 0) {
              nextBet = round2(nextBet * (1 + get().onWinPercent / 100));
            }
          } else {
            if (get().onLossAction === 'reset') {
              nextBet = baseBet;
            } else if (get().onLossPercent > 0) {
              nextBet = round2(nextBet * (1 + get().onLossPercent / 100));
            }
          }

          set({
            autoBetCompleted: nextCompleted,
            betInput: Math.max(0.01, nextBet),
          });

          if (shouldStopRounds) {
            set({ autoBetActive: false });
            return;
          }

          // Delay for next auto spin
          window.setTimeout(() => {
            if (get().autoBetActive) {
              void get().startSlide();
            }
          }, 1200);
        }
      },
    })),
    {
      name: 'winpeer-slide-store',
      partialize: (s) => ({
        betInput: s.betInput,
        target: s.target,
        recentMultipliers: s.recentMultipliers,
      }),
    },
  ),
);
