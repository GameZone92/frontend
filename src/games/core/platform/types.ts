import type { ComponentType } from 'react';

/** Unsubscribe function returned by every `subscribe`. */
export type Unsubscribe = () => void;
export type Listener = () => void;

/** Minimal HTTP client the server-backed games need (an axios instance fits). */
export interface GamesApiClient {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  get<T = any>(url: string): Promise<{ data: T }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  post<T = any>(url: string, body?: unknown): Promise<{ data: T }>;
}

export interface AuthPromptProps {
  open: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

/**
 * Everything the games need from the host application. The host implements
 * this once and passes it to `configureGamesPlatform()` before rendering.
 * Nothing inside `src/games` imports host code directly.
 */
export interface GamesPlatform {
  /** Spendable balance (demo or signed-in, whichever is active). */
  wallet: {
    getBalance(): number;
    /** Returns false when the balance is insufficient. */
    deduct(amount: number): boolean;
    credit(amount: number): unknown;
    subscribe(listener: Listener): Unsubscribe;
  };
  /** Signed-in account. */
  session: {
    /** True when a real (server) user is signed in. */
    hasUser(): boolean;
    /** True when the player may play: signed in or demo mode. */
    isAuthed(): boolean;
    /** Server balance of the signed-in user, or null when signed out. */
    getUserBalance(): number | null;
    /** Write a server-confirmed balance back into the host's account state. */
    setUserBalance(balance: number): void;
    refreshUser(): Promise<unknown>;
    /** Display name of the signed-in user (for "Placed by" in the bet verifier). Optional. */
    getUserName?(): string | null;
    /** Must also fire when demo mode changes (it affects `isAuthed`). */
    subscribe(listener: Listener): Unsubscribe;
  };
  demo: {
    isEnabled(): boolean;
    subscribe(listener: Listener): Unsubscribe;
  };
  api: GamesApiClient;
  sound: {
    isEnabled(): boolean;
    toggle(): void;
    chirp(intensity?: number): void;
    boom(): void;
    /** Optional: gets the sound engine ready ahead of the first sound, which can otherwise hold up the page. Call it from a user gesture. */
    warm?(): void;
    subscribe(listener: Listener): Unsubscribe;
  };
  ui: {
    /** Sign-in dialog shown when a signed-out player presses a play button. */
    AuthPrompt: ComponentType<AuthPromptProps>;
    /** Page explaining provable fairness, linked from the bet verifier (default `/provably-fair`). */
    fairnessInfoHref?: string;
    /**
     * Content of the "All Bets" tab that `GameInfoTabs` adds after "My Bets" in every game: the
     * player's rounds across all games. Supplied by the host because only the host knows the full
     * game list. Leave it out and no game shows the tab.
     */
    AllBets?: ComponentType;
  };
}
