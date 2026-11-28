/**
 * Provably-fair kit: seeded engine, commit-reveal seed authority, round
 * snapshots, the per-game registry and the bet details dialog. See README.md.
 */
export * from './types';
export * from './engine';
export { sha256Hex, hmacSha256Hex } from './hash';
export * from './betId';
export {
  useFairSeedStore,
  activeLocalServerSeedFor,
  activeRoundsMessage,
  type FairSeedPair,
  type FairSeedState,
  type RotateResult,
} from './seedStore';
export {
  serverSeedsOf,
  rotateServerSeedPair,
  fetchRevealedServerSeed,
  FAIR_SEEDS_ENDPOINT,
  type RevealedServerPair,
  type RotateServerSeedOptions,
} from './remoteSeeds';
export {
  useActiveFairGameIds,
  usePendingRoundIds,
  activeFairGameIds,
  markFairRoundActive,
  finishFairRound,
  clearFairRoundsFor,
} from './activeRounds';
export * from './roundStore';
export * from './registry';
export * from './record';
export * from './components/CopyIconButton';
export * from './components/FairResultFrame';
export * from './components/FairSeedPanel';
export * from './components/FairSeedsTab';
export * from './components/FairVerifyTab';
export * from './components/ProvablyFairModal';
export * from './components/VerifyBetCell';
export * from './components/fairColumn';
