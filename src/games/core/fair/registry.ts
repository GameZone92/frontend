import { useSyncExternalStore } from 'react';

import type { FairGameDefinition } from './types';

const registry = new Map<string, FairGameDefinition>();
const listeners = new Set<() => void>();
let version = 0;
let cached: FairGameDefinition[] = [];

/** Adds a game to the verifier. Called from `<game>/fair/index.ts`. */
export function registerFairGame<R>(def: FairGameDefinition<R>): FairGameDefinition<R> {
  registry.set(def.id, def as FairGameDefinition);
  version += 1;
  cached = Array.from(registry.values());
  listeners.forEach((l) => l());
  return def;
}

export function getFairGame(id: string): FairGameDefinition | undefined {
  return registry.get(id);
}

export function listFairGames(): FairGameDefinition[] {
  return cached;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Every registered game, in registration order. Re-renders when one registers late. */
export function useFairGames(): FairGameDefinition[] {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
  return cached;
}
