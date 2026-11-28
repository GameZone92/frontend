import type { GamesPlatform, Unsubscribe } from './types';

let current: GamesPlatform | null = null;
const readyCallbacks: Array<(p: GamesPlatform) => void> = [];

/**
 * Connect the games to the host application. Call once, before the first game
 * renders (game modules may be imported earlier; deferred hooks such as
 * `onDemoModeChange` are attached when this runs).
 */
export function configureGamesPlatform(platform: GamesPlatform): void {
  current = platform;
  readyCallbacks.splice(0).forEach((cb) => cb(platform));
}

/** The configured platform. Throws if `configureGamesPlatform` was not called. */
export function getPlatform(): GamesPlatform {
  if (!current) {
    throw new Error(
      '[games] Platform not configured. Call configureGamesPlatform() before rendering a game.',
    );
  }
  return current;
}

/** Runs `cb` now if the platform is configured, otherwise as soon as it is. */
export function whenPlatformReady(cb: (p: GamesPlatform) => void): void {
  if (current) cb(current);
  else readyCallbacks.push(cb);
}

/** Demo mode is on (signed in or not): bets settle locally against the demo balance. */
export function isDemoSession(): boolean {
  return getPlatform().demo.isEnabled();
}

/** Returns the currently viewed game ID based on URL (e.g. 'hashdice'), or null. */
export function getCurrentGameId(): string | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const parts = pathname.split('/').filter(Boolean);
  if ((parts[0] === 'game' || parts[0] === 'embed') && parts[1]) {
    return parts[1];
  }
  return parts[0] || null;
}

/**
 * Calls `cb` whenever demo mode is switched on or off.
 * If `gameId` is provided, callback only runs when the player is currently viewing this game
 * (preventing background games from all making simultaneous API calls).
 */
export function onDemoModeChange(cb: (enabled: boolean) => void, gameId?: string): void {
  whenPlatformReady((p) => {
    let last = p.demo.isEnabled();
    const unsub: Unsubscribe = p.demo.subscribe(() => {
      const next = p.demo.isEnabled();
      if (next === last) return;
      last = next;
      if (gameId) {
        const active = getCurrentGameId();
        if (active && active !== gameId) {
          return;
        }
      }
      cb(next);
    });
    void unsub;
  });
}

/**
 * Writes a server-confirmed balance into the host account (no-op when signed
 * out). Accepts the raw wallet payload `balance` value.
 */
export function syncUserBalance(balance: number | string | null | undefined): void {
  if (balance == null) return;
  const p = getPlatform();
  if (p.session.getUserBalance() === null) return;
  p.session.setUserBalance(Number(balance));
}

/** Adds `delta` to the signed-in user's balance (optimistic deduct / revert). */
export function adjustUserBalance(delta: number): void {
  const p = getPlatform();
  const balance = p.session.getUserBalance();
  if (balance === null) return;
  p.session.setUserBalance(balance + delta);
}
