/**
 * Slots Samurai game engine: plain TypeScript, no React, no timers, no DOM.
 * Everything that decides money lives here; the store and the components only
 * drive it and draw it.
 */
export * from './symbols';
export * from './rng';
export * from './paylines';
export * from './wild';
export * from './winCalculator';
export * from './reels';
export * from './scatter';
export * from './freeSpins';
export * from './config';
export * from './slotEngine';
export * from './stateMachine';
export * from './session';
export * from './stats';
export * from './rtp';

import { SLOT_CONFIG } from './config';
import { SlotEngine } from './slotEngine';

/** The game's engine, built once from the default config. */
export const slotEngine = new SlotEngine(SLOT_CONFIG);
