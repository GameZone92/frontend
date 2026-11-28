export type FairRandom = () => number;

export interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  options?: any;
}

export interface GameParams {
  mines: number;
  plinkoRows: number;
  wheelSegments: number;
  difficulty?: string;
  moleCount?: number;
  selectedIndices?: number[];
  houseEdge?: number;
  spinsCount?: number;
}

export interface VerifierContext {
  random: FairRandom;
  params: GameParams;
  seeds: SeedInput;
}

export type VerifierFunction<T> = (ctx: VerifierContext) => T | Promise<T>;
