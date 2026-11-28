/**
 * GameStateManager: the states a round moves through and the only moves
 * allowed between them. Anything else is refused, so a double click, a stray
 * timer or a replayed request cannot start a second spin or skip a feature.
 */
export const GAME_STATES = [
  'IDLE',
  'SPINNING',
  'STOPPING',
  'WIN_PRESENTATION',
  'FREE_SPINS_INTRO',
  'FREE_SPINS',
  'BONUS_RESULT',
] as const;

export type GameState = (typeof GAME_STATES)[number];

/** Where a spin can go once its reels have stopped (or its win has been shown). */
const AFTER_SPIN: readonly GameState[] = ['IDLE', 'FREE_SPINS', 'FREE_SPINS_INTRO', 'BONUS_RESULT'];

export const TRANSITIONS: Readonly<Record<GameState, readonly GameState[]>> = {
  IDLE: ['SPINNING'],
  FREE_SPINS: ['SPINNING'],
  SPINNING: ['STOPPING'],
  STOPPING: ['WIN_PRESENTATION', ...AFTER_SPIN],
  WIN_PRESENTATION: AFTER_SPIN,
  FREE_SPINS_INTRO: ['FREE_SPINS'],
  // The Free Spins summary goes back to the base game (or straight into a Free Spins round already won).
  BONUS_RESULT: ['IDLE', 'FREE_SPINS', 'FREE_SPINS_INTRO'],
};

export class InvalidTransitionError extends Error {
  readonly from: GameState;
  readonly to: GameState;
  constructor(from: GameState, to: GameState) {
    super(`Invalid state transition ${from} → ${to}`);
    this.name = 'InvalidTransitionError';
    this.from = from;
    this.to = to;
  }
}

export type StateListener = (next: GameState, prev: GameState) => void;

export class GameStateManager {
  private current: GameState;
  private readonly listeners = new Set<StateListener>();

  constructor(initial: GameState = 'IDLE') {
    this.current = initial;
  }

  get state(): GameState {
    return this.current;
  }

  is(...states: GameState[]): boolean {
    return states.includes(this.current);
  }

  canTransition(to: GameState): boolean {
    return TRANSITIONS[this.current].includes(to);
  }

  /** Moves to `to`, or throws `InvalidTransitionError`. */
  transition(to: GameState): void {
    if (!this.canTransition(to)) throw new InvalidTransitionError(this.current, to);
    const prev = this.current;
    this.current = to;
    this.listeners.forEach((l) => l(to, prev));
  }

  /** Puts the machine in `state` without checks (restoring a saved session only). */
  restore(state: GameState): void {
    this.current = state;
  }

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const isGameState = (v: unknown): v is GameState =>
  typeof v === 'string' && (GAME_STATES as readonly string[]).includes(v);
