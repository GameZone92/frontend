import { useSyncExternalStore } from 'react';
import { getPlatform } from './platform';

/** Live spendable balance. */
export function useGameBalance(): number {
  const { wallet } = getPlatform();
  return useSyncExternalStore(wallet.subscribe, wallet.getBalance);
}

/** True when the player may place bets (signed in or demo mode). */
export function useGameAuthed(): boolean {
  const { session } = getPlatform();
  return useSyncExternalStore(session.subscribe, session.isAuthed);
}

/** True when a real (server) user is signed in. */
export function useHasUser(): boolean {
  const { session } = getPlatform();
  return useSyncExternalStore(session.subscribe, session.hasUser);
}

export function useDemoEnabled(): boolean {
  const { demo } = getPlatform();
  return useSyncExternalStore(demo.subscribe, demo.isEnabled);
}

/** Reactive `isDemoSession()`: demo mode is on, signed in or not. */
export function useIsDemoSession(): boolean {
  return useDemoEnabled();
}

export function useSoundEnabled(): boolean {
  const { sound } = getPlatform();
  return useSyncExternalStore(sound.subscribe, sound.isEnabled);
}
