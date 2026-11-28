import type { SpinMode } from './engine/slotEngine';
import type { SymbolId } from './engine/symbols';

/** One row of the bet history: a paid spin or a free spin. */
export interface SlotRecord {
  id: string;
  kind: 'spin' | 'free';
  timestamp: number;
  /** The bet the row was played at. */
  bet: number;
  /** What it cost the balance (0 for free spins). */
  cost: number;
  win: number;
  /** Win ÷ bet. */
  multiplier: number;
  outcome: 'win' | 'loss' | 'push';
  /** Reel-major symbols of the spin. */
  grid: SymbolId[][] | null;
  stops: number[] | null;
  lines: { line: number; symbol: SymbolId; count: number; pay: number }[];
  scatterTriggered: boolean;
  retriggerAdded: number;
  /** Free spin number and spins awarded at that point. */
  freeSpin: { index: number; awarded: number } | null;
  /** Round whose seeds decided this row. */
  fairId: string;
  mode: SpinMode;
}
