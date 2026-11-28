import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { getPlatform, isDemoSession } from '../../core/platform';
import { uid } from '../../core/utils/format';
import { abandonFairRound, beginFairRound, recordFairRound, type FairRoundContext } from '../../core/fair';
import { BUBBLE_SHOOTER_GAME_ID, BUBBLE_SHOOTER_GAME_NAME, bubbleShooterResultOf } from '../fair';
import type { BubbleBet, BubbleDifficulty, BubbleMap, BubblePhase, BubbleThrow } from '../types';
import {
  drawRoll,
  generateMap,
  isMap,
  kindOf,
  offeredMultiplier,
  reachableCells,
  resolveThrow,
  tierOfCell,
} from '../utils/bubbleShooter';
import { ANGRY_MS, AXE_IN_MS, CROC_ENTER_MS, FURY_MS, JACKPOT_MS, paceOf } from '../utils/timing';

const HISTORY_SIZE = 50;

const round2 = (n: number) => Math.round(n * 100) / 100;

const later = (fn: () => void, ms: number) => void window.setTimeout(fn, ms);

/**
 * Misses in a row that make the croc angry for ANGRY_MS: red face, red walls, a fit of fury (jaws
 * wide, fire), then growling and shaking with rage while it chops at the fast pace. Then it calms
 * down and counts its misses from 0 again. The miss before that makes it cross (FRUSTRATED_AFTER_MISSES).
 */
export const ANGRY_AFTER_MISSES = 3;
export const FRUSTRATED_AFTER_MISSES = ANGRY_AFTER_MISSES - 1;

/** Seeds for a throw; a missing local pair falls back to unverifiable randomness. */
function startFairRound(): FairRoundContext | null {
  try {
    return beginFairRound(BUBBLE_SHOOTER_GAME_ID);
  } catch {
    abandonFairRound(BUBBLE_SHOOTER_GAME_ID);
    return null;
  }
}

export interface BubbleShooterState {
  betInput: number;
  difficulty: BubbleDifficulty;

  map: BubbleMap;
  /** The cell the croc stands in (it starts in the map's gap in the bottom row). */
  current: number;
  /** Cells popped on this map, in order. */
  path: number[];

  phase: BubblePhase;
  throw: BubbleThrow | null;
  throwNo: number;
  lastBet: BubbleBet | null;
  /** A line about the map (a new one after the jackpot or a dead end). */
  notice: string | null;
  /** Throws missed in a row (back to 0 on a pop, or once the angry croc has calmed down). */
  missStreak: number;
  /** The croc is angry (ANGRY_AFTER_MISSES misses in a row), for ANGRY_MS: red face, red walls, growling, and it chops at the fast pace. */
  angry: boolean;
  /** Fits of fury so far: bumped each time the croc gets angry (the fire attack and the crazy sound key off it). */
  fury: number;
  /** The fit of fury is playing (FURY_MS): jaws wide open, breathing fire. */
  fuming: boolean;

  /** Throws made with real balance, and in demo mode (kept apart, newest first). */
  history: BubbleBet[];
  demoHistory: BubbleBet[];
  error: string | null;

  setBetInput: (amount: number) => void;
  setDifficulty: (difficulty: BubbleDifficulty) => void;
  /** Deals a new wall, with the croc in its starting gap. */
  changeMap: () => void;
  /** Throws the axe at a bubble the croc can reach; false when it can't. */
  bet: (id: number) => boolean;
  /** Throws at one of the reachable bubbles, picked at random. */
  randomBet: () => boolean;
  clearError: () => void;
}

/** The bubbles the croc can throw at now (none while a throw plays out). */
export const reachableOf = (s: Pick<BubbleShooterState, 'map' | 'current' | 'path'>) =>
  reachableCells(s.current, [s.map.start, ...s.path]);

const freshMap = (difficulty: BubbleDifficulty) => {
  const map = generateMap(difficulty);
  return { map, current: map.start, path: [] as number[] };
};

export const useBubbleShooterStore = create<BubbleShooterState>()(
  subscribeWithSelector(
    persist(
      (set, get) => {
        /**
         * The game resets to a new map: the croc comes down from the top of the game into its starting
         * gap (`entering`, CROC_ENTER_MS), and only then can the next throw go.
         */
        const deal = (patch: Partial<BubbleShooterState>) => {
          set({ ...patch, throw: null, phase: 'entering' });
          const dealt = get().map;
          later(() => {
            const cur = get();
            if (cur.map !== dealt || cur.phase !== 'entering') return;
            set({ phase: 'idle' });
          }, CROC_ENTER_MS);
        };

        /** After a throw has played out: a new map if this one is finished, else ready for the next throw. */
        const settle = (jackpot: boolean) => {
          const s = get();
          if (jackpot) {
            deal({ ...freshMap(s.difficulty), notice: 'Jackpot! Here is a new map.' });
          } else if (reachableOf(s).length === 0) {
            deal({ ...freshMap(s.difficulty), notice: 'No way up from here: here is a new map.' });
          } else {
            set({ phase: 'idle', throw: null });
          }
        };

        return {
          betInput: 10,
          difficulty: 'low',
          ...freshMap('low'),

          phase: 'idle',
          throw: null,
          throwNo: 0,
          lastBet: null,
          notice: null,
          missStreak: 0,
          angry: false,
          fury: 0,
          fuming: false,

          history: [],
          demoHistory: [],
          error: null,

          setBetInput: (amount) => set({ betInput: Number.isFinite(amount) ? Math.max(0, round2(amount)) : 0 }),

          setDifficulty: (difficulty) => {
            const s = get();
            if (s.phase !== 'idle' || difficulty === s.difficulty) return;
            deal({ difficulty, ...freshMap(difficulty), notice: null, lastBet: null });
          },

          changeMap: () => {
            const s = get();
            if (s.phase !== 'idle') return;
            deal({ ...freshMap(s.difficulty), notice: null, lastBet: null });
          },

          bet: (id) => {
            const s = get();
            if (s.phase !== 'idle' || !reachableOf(s).includes(id)) return false;
            if (s.betInput <= 0) {
              set({ error: 'Enter a bet amount.' });
              return false;
            }
            const platform = getPlatform();
            if (!platform.session.isAuthed()) {
              set({ error: 'Sign in or turn on demo play to place a bet.' });
              return false;
            }
            const bet = s.betInput;
            if (!platform.wallet.deduct(bet)) {
              set({ error: 'Insufficient balance' });
              return false;
            }

            const fair = startFairRound();
            const roll = drawRoll(fair?.random ?? Math.random);
            const kind = kindOf(s.map, id);
            const offered = offeredMultiplier(s.map, id);
            const result = resolveThrow(s.difficulty, kind, offered, roll);
            const payout = round2(bet * result.multiplier);
            const no = s.throwNo + 1;
            // An angry croc chops at the fast pace; the whole throw keeps the pace it started with.
            const fast = s.angry;
            const pace = paceOf(fast);
            set({ phase: 'throwing', throw: { no, target: id, kind, fast, result: null }, throwNo: no, notice: null, error: null });

            later(() => {
              if (payout > 0) getPlatform().wallet.credit(payout);
              const record: BubbleBet = {
                id: uid(),
                bet,
                difficulty: s.difficulty,
                kind,
                tier: tierOfCell(id),
                offered,
                popped: result.popped,
                multiplier: result.multiplier,
                payout,
                outcome: payout > bet ? 'win' : payout === bet ? 'push' : 'loss',
                roll,
                timestamp: Date.now(),
              };
              recordFairRound({
                gameId: BUBBLE_SHOOTER_GAME_ID,
                gameName: BUBBLE_SHOOTER_GAME_NAME,
                id: record.id,
                bet: record.bet,
                multiplier: record.multiplier,
                payout: record.payout,
                outcome: record.outcome,
                timestamp: record.timestamp,
                result: bubbleShooterResultOf(record),
                seeds: fair?.seeds ?? null,
              });

              const jackpot = result.popped && kind === 'gift';
              const missStreak = result.popped ? 0 : get().missStreak + 1;
              // The third miss in a row of a croc that isn't angry yet: once it has got over the miss it
              // is angry for exactly ANGRY_MS, opening with its fit of fury. Its new axe flies in as the
              // fit starts, as after any miss, so it can chop (at the fast pace) right through the fire.
              // Misses while it is angry start no new fit, and the count goes back to 0 as it calms down.
              const furious = !result.popped && missStreak >= ANGRY_AFTER_MISSES && !get().angry;
              const angerAt = pace.miss - AXE_IN_MS;
              const rearmMs = result.popped ? undefined : pace.miss;
              set((cur) => ({
                phase: jackpot ? 'jackpot' : 'landing',
                throw: cur.throw && { ...cur.throw, result, rearmMs },
                ...(result.popped ? { current: id, path: [...cur.path, id] } : {}),
                lastBet: record,
                missStreak,
                ...(isDemoSession()
                  ? { demoHistory: [record, ...cur.demoHistory].slice(0, HISTORY_SIZE) }
                  : { history: [record, ...cur.history].slice(0, HISTORY_SIZE) }),
              }));
              if (furious) {
                const fit = get().fury + 1;
                later(() => set({ angry: true, fuming: true, fury: fit }), angerAt);
                later(() => set({ fuming: false }), angerAt + FURY_MS);
                later(() => {
                  if (get().fury === fit) set({ angry: false, missStreak: 0 });
                }, angerAt + ANGRY_MS);
              }
              later(() => settle(jackpot), jackpot ? JACKPOT_MS : result.popped ? pace.land : (rearmMs ?? pace.miss));
            }, pace.impact);
            return true;
          },

          randomBet: () => {
            const options = reachableOf(get());
            if (options.length === 0) return false;
            return get().bet(options[Math.floor(Math.random() * options.length)]!);
          },

          clearError: () => set({ error: null }),
        };
      },
      {
        name: 'winpeer-bubble-shooter',
        version: 2,
        // Version 1 was a cash-out climb with a different shape: start afresh.
        migrate: () => ({}),
        partialize: (s) => ({
          betInput: s.betInput,
          difficulty: s.difficulty,
          map: s.map,
          current: s.current,
          path: s.path,
          history: s.history.slice(0, HISTORY_SIZE),
          demoHistory: s.demoHistory.slice(0, HISTORY_SIZE),
        }),
        // A stored map that doesn't fit this board (or its difficulty) is replaced, with the croc back in its gap.
        // Older saves also kept the Manual / Auto tab and the auto settings, which are gone: they are dropped.
        merge: (persisted, current) => {
          const { mode: _mode, auto: _auto, ...p } = (persisted ?? {}) as Partial<BubbleShooterState> & {
            mode?: unknown;
            auto?: unknown;
          };
          const merged = { ...current, ...p };
          if (!isMap(p.map) || p.map.difficulty !== merged.difficulty || typeof p.current !== 'number') {
            return { ...merged, ...freshMap(merged.difficulty) };
          }
          return merged;
        },
      },
    ),
  ),
);
