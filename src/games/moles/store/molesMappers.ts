import type { MolesRound, MolesStep } from '../types';

export const round2 = (val: number): number => Math.round(val * 100) / 100;

export const toNumber = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export function extractErrorMessage(error: any, fallback = 'An unexpected error occurred.'): string {
  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback;
  return String(message);
}

export interface BuildMolesRoundParams {
  id: string;
  bet: number;
  multiplier: number;
  outcome: 'win' | 'loss';
  payout: number;
  moleCount: number;
  pickedHole: number;
  moleHoles: number[];
  streak: number;
  steps: MolesStep[];
  serverSeed?: string | null;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export function buildMolesRound(params: BuildMolesRoundParams): MolesRound {
  const initialMoleHoles =
    params.steps && params.steps.length > 0 && params.steps[0].moleHoles
      ? params.steps[0].moleHoles
      : params.moleHoles;

  return {
    id: params.id,
    gameId: 'moles',
    gameName: 'Moles',
    bet: params.bet,
    multiplier: params.multiplier,
    outcome: params.outcome,
    payout: params.payout,
    timestamp: Date.now(),
    moleCount: params.moleCount,
    pickedHole: params.pickedHole,
    moleHoles: initialMoleHoles,
    streak: params.streak,
    steps: params.steps,
    serverSeed: params.serverSeed || undefined,
    serverSeedHash: params.serverSeedHash,
    clientSeed: params.clientSeed,
    nonce: params.nonce,
  };
}

export interface MolesStatsState {
  history: MolesRound[];
  historyCount: number;
  historyWinCount: number;
  historyWinsPercentage: number;
  historyBestScore: string;
}

export function calculateMolesStatsUpdate(
  current: MolesStatsState,
  round: MolesRound,
  historySize = 50,
): MolesStatsState {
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
