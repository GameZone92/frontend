import {
  awardFreeSpins,
  consumeFreeSpin,
  recordFreeSpinWin,
  roundMoney,
  startFreeSpins,
  type FreeSpinsState,
} from './freeSpins';
import type { RandomSource } from './rng';
import type { SlotEngine, SpinMode, SpinOutcome } from './slotEngine';
import { GameStateManager, type GameState } from './stateMachine';

/** What the session needs from the balance holder (the platform wallet, or a fake in tests). */
export interface Wallet {
  getBalance(): number;
  /** False when the balance cannot cover `amount`. */
  deduct(amount: number): boolean;
  credit(amount: number): unknown;
}

export type SlotErrorCode = 'INVALID_STATE' | 'BET_OUT_OF_RANGE' | 'INSUFFICIENT_BALANCE';

export class SlotError extends Error {
  readonly code: SlotErrorCode;
  constructor(code: SlotErrorCode, message: string) {
    super(message);
    this.name = 'SlotError';
    this.code = code;
  }
}

/** One spin, paid or free, as settled by the engine. */
export interface SpinRound {
  id: string;
  mode: SpinMode;
  /** The bet the spin was played at. */
  bet: number;
  /** What it cost the balance (the bet in the base game, 0 for a free spin). */
  cost: number;
  outcome: SpinOutcome;
  /** Line win in money (free-spin multiplier included). */
  win: number;
  /** Free spin number (1-based) and spins awarded so far, for a free spin. */
  freeSpin: { index: number; awarded: number } | null;
  /** Free spins this spin added by retriggering. */
  retriggerAdded: number;
  /** The win has been credited to the balance. */
  credited: boolean;
  timestamp: number;
}

/** The result screen at the end of a Free Spins round. */
export interface FreeSpinsSummary {
  kind: 'freeSpins';
  state: FreeSpinsState;
}

export type BonusSummary = FreeSpinsSummary;

/** A Free Spins round won and waiting for the player to start it. */
export interface PendingFeature {
  kind: 'freeSpins';
  bet: number;
}

/** Everything the session holds, as plain (JSON-safe, immutable) data. */
export interface SessionData {
  state: GameState;
  mode: SpinMode;
  /** The spin in progress, or the last one. */
  current: SpinRound | null;
  freeSpins: FreeSpinsState | null;
  /** A Free Spins round won and waiting at its intro. */
  pending: PendingFeature[];
  /** The result screen being shown. */
  result: BonusSummary | null;
  /** The last amount credited (a spin's win). */
  lastWin: number;
  /** Won since the last paid spin, free spins included. */
  sequenceWin: number;
}

export const EMPTY_SESSION: SessionData = {
  state: 'IDLE',
  mode: 'base',
  current: null,
  freeSpins: null,
  pending: [],
  result: null,
  lastWin: 0,
  sequenceWin: 0,
};

export interface SessionOptions {
  engine: SlotEngine;
  wallet: Wallet;
  /** Restores a saved session (see `recover`). */
  data?: SessionData;
  newId?: () => string;
  now?: () => number;
}

let idCounter = 0;
const defaultId = () => `${Date.now().toString(36)}${(idCounter++).toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/**
 * GameSession: one player's slot, from bet to payout. It owns the state
 * machine and the Free Spins round, settles every spin with the SlotEngine and
 * moves money through the injected wallet:
 *
 *   spin()                IDLE | FREE_SPINS → SPINNING     bet deducted (base game), outcome final
 *   beginStopping()       SPINNING → STOPPING
 *   settleReels()         STOPPING → WIN_PRESENTATION | next   win credited
 *   finishPresentation()  WIN_PRESENTATION → next
 *   startFreeSpins()      FREE_SPINS_INTRO → FREE_SPINS
 *   closeResult()         BONUS_RESULT → next
 *
 * "next" is the Free Spins intro (when a round was won), the next free spin,
 * the Free Spins summary or IDLE. No timers and no React: the store drives the
 * calls in time with the animation, and tests drive them directly.
 */
export class SlotSession {
  readonly engine: SlotEngine;
  private readonly wallet: Wallet;
  private readonly machine: GameStateManager;
  private readonly newId: () => string;
  private readonly now: () => number;
  private data: SessionData;

  constructor({ engine, wallet, data, newId = defaultId, now = Date.now }: SessionOptions) {
    this.engine = engine;
    this.wallet = wallet;
    this.newId = newId;
    this.now = now;
    this.data = data ? { ...EMPTY_SESSION, ...data } : EMPTY_SESSION;
    this.machine = new GameStateManager(this.data.state);
  }

  get state(): GameState {
    return this.machine.state;
  }

  /** The session as immutable data (unchanged parts keep their identity). */
  snapshot(): SessionData {
    return this.data;
  }

  private patch(next: Partial<SessionData>) {
    this.data = { ...this.data, ...next, state: this.machine.state };
  }

  private go(state: GameState, next: Partial<SessionData> = {}) {
    this.machine.transition(state);
    this.patch(next);
  }

  private config() {
    return this.engine.config;
  }

  /** Throws unless `bet` is within the configured limits. */
  validateBet(bet: number): void {
    const { min, max } = this.config().bet;
    if (!Number.isFinite(bet) || bet < min || bet > max) {
      throw new SlotError('BET_OUT_OF_RANGE', `Bet must be between ${min.toFixed(2)} and ${max.toFixed(2)}`);
    }
  }

  canSpin(): boolean {
    return this.machine.is('IDLE', 'FREE_SPINS');
  }

  /**
   * Starts a spin and settles it at once: the outcome and the win are final
   * before any reel moves. In the base game the bet is deducted; during Free
   * Spins the round's bet is used and nothing is deducted (`bet` is ignored).
   */
  spin(bet: number, random: RandomSource): SpinRound {
    const free = this.machine.is('FREE_SPINS');
    if (!free && !this.machine.is('IDLE')) {
      throw new SlotError('INVALID_STATE', `Cannot spin while ${this.machine.state}`);
    }

    let stake: number;
    let freeSpins = this.data.freeSpins;
    if (free) {
      if (!freeSpins) throw new SlotError('INVALID_STATE', 'Free spins state is missing');
      stake = freeSpins.bet;
      freeSpins = consumeFreeSpin(freeSpins);
    } else {
      this.validateBet(bet);
      if (this.wallet.getBalance() < bet || !this.wallet.deduct(bet)) {
        throw new SlotError('INSUFFICIENT_BALANCE', 'Insufficient balance');
      }
      stake = bet;
    }

    const mode: SpinMode = free ? 'free' : 'base';
    const outcome = this.engine.spin(mode, random);
    const pending = [...this.data.pending];
    let retriggerAdded = 0;

    if (outcome.scatter.triggered) {
      if (free && freeSpins) {
        const awarded = awardFreeSpins(freeSpins, this.config().freeSpins.retrigger, this.config().freeSpins);
        freeSpins = awarded.state;
        retriggerAdded = awarded.added;
      } else {
        pending.push({ kind: 'freeSpins', bet: stake });
      }
    }

    const round: SpinRound = {
      id: this.newId(),
      mode,
      bet: stake,
      cost: free ? 0 : stake,
      outcome,
      win: this.engine.winAmount(stake, outcome),
      freeSpin: free && freeSpins ? { index: freeSpins.played, awarded: freeSpins.awarded } : null,
      retriggerAdded,
      credited: false,
      timestamp: this.now(),
    };

    this.go('SPINNING', {
      current: round,
      freeSpins,
      pending,
      ...(free ? {} : { sequenceWin: 0, lastWin: 0 }),
    });
    return round;
  }

  /** The reels start slowing down. */
  beginStopping(): void {
    this.go('STOPPING');
  }

  /** Every reel has stopped: the win is credited and shown (or the session moves on). */
  settleReels(): SpinRound {
    if (!this.machine.is('STOPPING')) throw new SlotError('INVALID_STATE', `Cannot settle reels while ${this.machine.state}`);
    const round = this.data.current;
    if (!round) throw new SlotError('INVALID_STATE', 'No spin to settle');

    let settled = round;
    if (!round.credited) {
      if (round.win > 0) this.wallet.credit(round.win);
      settled = { ...round, credited: true };
    }
    const freeSpins = this.data.freeSpins && round.mode === 'free' ? recordFreeSpinWin(this.data.freeSpins, round.win) : this.data.freeSpins;
    this.patch({
      current: settled,
      freeSpins,
      lastWin: round.win,
      sequenceWin: roundMoney(this.data.sequenceWin + round.win),
    });
    if (round.win > 0) this.go('WIN_PRESENTATION');
    else this.advance();
    return settled;
  }

  /** The win has been shown. */
  finishPresentation(): void {
    if (!this.machine.is('WIN_PRESENTATION')) {
      throw new SlotError('INVALID_STATE', `No win is being presented (${this.machine.state})`);
    }
    this.advance();
  }

  /** Moves on after a spin or a result: the Free Spins intro, the next free spin, the summary or IDLE. */
  private advance(): void {
    if (this.data.pending.length > 0) {
      this.go('FREE_SPINS_INTRO');
      return;
    }
    if (this.data.mode === 'free' && this.data.freeSpins) {
      if (this.data.freeSpins.remaining > 0) this.go('FREE_SPINS');
      else this.go('BONUS_RESULT', { result: { kind: 'freeSpins', state: this.data.freeSpins } });
      return;
    }
    this.go('IDLE');
  }

  /** Starts the Free Spins round waiting at its intro. */
  startFreeSpins(): FreeSpinsState {
    const [next, ...rest] = this.data.pending;
    if (!this.machine.is('FREE_SPINS_INTRO') || next?.kind !== 'freeSpins') {
      throw new SlotError('INVALID_STATE', 'No Free Spins round to start');
    }
    const freeSpins = startFreeSpins(next.bet, this.config().freeSpins);
    this.go('FREE_SPINS', { pending: rest, mode: 'free', freeSpins });
    return freeSpins;
  }

  /** Closes the Free Spins summary. Returns the summary that was closed. */
  closeResult(): BonusSummary {
    const result = this.data.result;
    if (!this.machine.is('BONUS_RESULT') || !result) throw new SlotError('INVALID_STATE', 'No result to close');
    this.patch({ result: null, mode: 'base', freeSpins: null });
    this.advance();
    return result;
  }

  /**
   * After a reload mid-spin: finishes the interrupted spin (crediting its win
   * if it had not been) and moves to the next state that waits for the player
   * or the free-spins loop. Returns the spin it credited now, if any.
   */
  recover(): SpinRound | null {
    const alreadyCredited = this.data.current?.credited ?? true;
    let settled: SpinRound | null = null;
    if (this.machine.is('SPINNING')) this.beginStopping();
    if (this.machine.is('STOPPING')) settled = this.settleReels();
    if (this.machine.is('WIN_PRESENTATION')) this.finishPresentation();
    return settled && !alreadyCredited ? settled : null;
  }
}
