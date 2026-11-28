import type { VerifierContext } from './types';
import { RISK_OPTIONS, riskFromServer, throwDart } from '@/games/darts/utils/darts';
import type { DartsRisk } from '@/games/darts/types';

export interface DartsFairResult {
  game: 'darts';
  risk: DartsRisk;
  /** Landing point on the unit board. */
  x: number;
  y: number;
  ring: number;
  multiplier: number;
}

/** Accepts the UI names (low…expert) and the server names (EASY…EXPERT). */
function resolveRisk(raw: unknown): DartsRisk {
  const value = String(raw ?? '').toLowerCase();
  if (value === 'easy') return 'low';
  const known = RISK_OPTIONS.find((r) => r === value);
  return known ?? riskFromServer(String(raw ?? ''));
}

export function verifyDarts({ random, params, seeds }: VerifierContext): DartsFairResult {
  const risk = resolveRisk(seeds.options?.risk ?? seeds.options?.difficulty ?? params.difficulty);
  return { game: 'darts', risk, ...throwDart(risk, random) };
}
