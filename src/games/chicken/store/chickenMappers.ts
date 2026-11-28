import type {
  ChickenDifficulty,
  ChickenLane,
  ChickenRound,
} from '../types';
import type { DifficultyPreset } from '../utils/chicken';
import { uid } from '../../core/utils/format';

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export const toNumber = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Normalizes error messages from Axios responses, network errors, or custom errors.
 */
export function extractErrorMessage(error: any, fallback = 'An unexpected error occurred.'): string {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback;
  return String(message);
}

/**
 * Reconstructs the road lanes for a given difficulty preset and server lane results.
 */
export function restoreServerLanes(
  preset: DifficultyPreset,
  laneResults: Array<{
    laneIndex: number;
    multiplier?: number;
    isHazard: boolean;
    carColor?: 'red' | 'yellow' | 'blue' | 'purple';
  }> = [],
  currentLane = -1,
): ChickenLane[] {
  return Array.from({ length: preset.lanes }, (_, i) => {
    const pastResult = laneResults.find((r) => r.laneIndex === i);
    return {
      index: i,
      multiplier: preset.multipliers[i] ?? 1.0,
      winChance: preset.winChances[i] ?? 50,
      isHazard: pastResult?.isHazard ?? false,
      carColor: pastResult?.carColor,
      revealed: i <= currentLane,
    };
  });
}

/**
 * Reveals all lanes upon bust, showing the detonated hazard car on the hit lane.
 */
export function revealAllWithHazard(lanes: ChickenLane[], hazardIndex: number): ChickenLane[] {
  return lanes.map((lane) => ({
    ...lane,
    revealed: true,
    isHazard: lane.index === hazardIndex ? true : lane.isHazard,
  }));
}

/**
 * Reveals all lanes safely upon cashout or finish line jackpot.
 */
export function revealAllSafe(lanes: ChickenLane[]): ChickenLane[] {
  return lanes.map((lane) => ({
    ...lane,
    revealed: true,
  }));
}

export interface BuildServerRoundParams {
  gameId?: string;
  bet: number;
  difficulty: ChickenDifficulty;
  lanesCleared: number;
  totalLanes: number;
  multiplier: number;
  payout: number;
  outcome: 'win' | 'loss';
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

/**
 * Creates a normalized ChickenRound object ready for history and provably fair logging.
 */
export function buildServerRound(params: BuildServerRoundParams): ChickenRound {
  return {
    id: params.gameId || uid(),
    bet: params.bet,
    difficulty: params.difficulty,
    lanesCleared: params.lanesCleared,
    totalLanes: params.totalLanes,
    multiplier: params.multiplier,
    outcome: params.outcome,
    payout: params.payout,
    timestamp: Date.now(),
    serverSeed: params.serverSeed ?? null,
    serverSeedHash: params.serverSeedHash,
    clientSeed: params.clientSeed,
    nonce: params.nonce,
  };
}

export interface HistoryStatsState {
  history: ChickenRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;
}

/**
 * Pure state updater for history and statistics counters upon round conclusion.
 */
export function calculateStatsUpdate(
  current: HistoryStatsState,
  round: ChickenRound,
  historySize = 50,
): HistoryStatsState {
  const isWin = round.outcome === 'win';
  const newCount = current.historyCount + 1;
  const newWinCount = current.historyWinCount + (isWin ? 1 : 0);
  const newWinPct = newCount > 0 ? Math.round((newWinCount / newCount) * 100) : 0;
  const currentBest = Number(current.historyBestScore) || 0;
  const newBest = Math.max(currentBest, round.multiplier).toFixed(2);

  return {
    history: [round, ...current.history.filter((h) => h.id !== round.id)].slice(0, historySize),
    historyCount: newCount,
    historyWinCount: newWinCount,
    historyWinsPercentage: newWinPct,
    historyBestScore: newBest,
  };
}

/**
 * Waits for a passing vehicle to clear the coin barrier window if approaching,
 * providing clean visual anticipation before chicken hops forward.
 */
export async function waitForSafeLaneWindow(laneIndex: number): Promise<void> {
  if (typeof document === 'undefined') return;

  const laneEl = document.querySelector<HTMLElement>(`[data-road-lane="${laneIndex}"]`);
  const vehicleEl = laneEl?.querySelector<HTMLElement>(`[data-vehicle-lane="${laneIndex}"]`);

  if (!laneEl || !vehicleEl) return;

  const laneRect = laneEl.getBoundingClientRect();
  const vehicleRect = vehicleEl.getBoundingClientRect();
  const laneHeight = laneRect.height || 560;
  const currentTop = vehicleRect.top - laneRect.top;
  const vHeight = vehicleRect.height || 132;
  const coinCenter = laneHeight * 0.55;

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
  const isTablet = typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;
  const barrierOffset = isMobile ? 56 : isTablet ? 80 : 94;
  const barrierTop = coinCenter - barrierOffset;
  const contactTop = barrierTop - vHeight - 5;

  if (currentTop > contactTop - 15 && currentTop < coinCenter + 50) {
    const remainingDistance = coinCenter + 70 - currentTop;
    const delayMs = Math.max(180, Math.min(650, Math.round(remainingDistance / 0.52)));
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}
