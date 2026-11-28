import type { FreeSpinsConfig } from './freeSpins';
import { PAYLINES, type Payline } from './paylines';
import type { ReelSpec } from './reels';
import type { ScatterConfig } from './scatter';
import type { Paytable } from './winCalculator';

/**
 * Everything that defines the maths of Slots Samurai. The engine reads only
 * this object, so a different RTP, bet range or feature tuning is a change
 * here (the test suite recomputes the theoretical RTP from it, exactly, and
 * fails if it drifts from `targetRtp`; see README "Retuning the RTP").
 */
export interface SlotConfig {
  id: string;
  name: string;
  reels: number;
  rows: number;
  paylines: readonly Payline[];
  /** Theoretical return to player the reels, paytable and features are tuned to. */
  targetRtp: number;
  volatility: 'low' | 'medium' | 'high';
  bet: {
    min: number;
    max: number;
    default: number;
  };
  /** Pays in multiples of the line bet (total bet ÷ paylines). */
  paytable: Paytable;
  /** Seed the strips are laid out with (same strips on every load). */
  stripSeed: number;
  reelSets: {
    base: readonly ReelSpec[];
    free: readonly ReelSpec[];
  };
  scatter: ScatterConfig;
  freeSpins: FreeSpinsConfig;
  /** Win presentation tiers, in multiples of the total bet. */
  winTiers: { big: number; mega: number; epic: number };
}

/** The symbols every reel carries (Wilds and Scatters are added per reel). */
const ROYALS_AND_HIGHS = { RED_SAMURAI: 4, BLUE_SAMURAI: 5, KATANA: 6, DRAGON: 7, MASK: 8, A: 14, K: 15, Q: 16, J: 17, TEN: 18 } as const;

export const SLOT_CONFIG: SlotConfig = {
  id: 'slots-samurai',
  name: 'Slots Samurai',
  reels: 5,
  rows: 3,
  paylines: PAYLINES,
  targetRtp: 0.967,
  volatility: 'high',
  bet: {
    min: 0.4,
    max: 200,
    default: 2,
  },
  paytable: {
    WILD: { 3: 50, 4: 250, 5: 2500 },
    RED_SAMURAI: { 3: 50, 4: 250, 5: 1000 },
    BLUE_SAMURAI: { 3: 30, 4: 150, 5: 600 },
    KATANA: { 3: 25, 4: 100, 5: 400 },
    DRAGON: { 3: 20, 4: 75, 5: 300 },
    MASK: { 3: 15, 4: 50, 5: 200 },
    A: { 3: 10, 4: 30, 5: 125 },
    K: { 3: 8, 4: 25, 5: 100 },
    Q: { 3: 6, 4: 20, 5: 75 },
    J: { 3: 5, 4: 15, 5: 60 },
    TEN: { 3: 5, 4: 15, 5: 50 },
  },
  stripSeed: 1868,
  /*
   * Reels 2–4 carry the Scatters (one on each triggers Free Spins). The free set
   * swaps in extra Wilds on every reel. Tuned so the whole game returns
   * targetRtp: base game ≈ 60.6%, Free Spins ≈ 36.4% (the extra Kings on free
   * reel 4 are the fine adjustment).
   */
  reelSets: {
    base: [
      { counts: { ...ROYALS_AND_HIGHS, WILD: 5 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 9, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 9, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 9, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 5 } },
    ],
    free: [
      { counts: { ...ROYALS_AND_HIGHS, WILD: 10 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 20, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 20, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, K: 18, WILD: 20, SCATTER: 9 } },
      { counts: { ...ROYALS_AND_HIGHS, WILD: 10 } },
    ],
  },
  scatter: { reels: [1, 2, 3], required: 3 },
  freeSpins: { award: 10, retrigger: 10, max: 180, winMultiplier: 2 },
  winTiers: { big: 10, mega: 25, epic: 50 },
};
