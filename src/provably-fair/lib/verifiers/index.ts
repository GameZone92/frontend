import type { VerifierContext, VerifierFunction } from './types';
export type { VerifierContext, VerifierFunction };

import { verifyDice, type DiceFairResult } from './dice.verifier';
import { verifyLimbo, type LimboFairResult } from './limbo.verifier';
import { verifyMines, type MinesFairResult, MINES_TILES } from './mines.verifier';
import { verifyKeno, type KenoFairResult, KENO_POOL, KENO_DRAWS } from './keno.verifier';
import { verifyWheel, type WheelFairResult, WHEEL_SEGMENTS } from './wheel.verifier';
import { verifyCoinflip, type CoinflipFairResult } from './coinflip.verifier';
import { verifyDouble, type DoubleFairResult } from './double.verifier';
import { verifyScratch, type ScratchFairResult } from './scratch.verifier';
import { verifyTower, type TowerFairResult } from './tower.verifier';
import { verifyVideopoker, type VideopokerFairResult } from './videopoker.verifier';
import { verifyBlackjack, type BlackjackFairResult } from './blackjack.verifier';
import { verifyBaccarat, type BaccaratFairResult } from './baccarat.verifier';
import { verifyHilo, type HiloFairResult } from './hilo.verifier';
import { verifyPlinko, type PlinkoFairResult, PLINKO_ROWS } from './plinko.verifier';
import { verifyCrash, type CrashFairResult } from './crash.verifier';
import { verifyHashdice, type HashdiceFairResult } from './hashdice.verifier';
import { verifyBingo, type BingoFairResult } from './bingo.verifier';
import { verifySnakes, type SnakesFairResult } from './snakes.verifier';
import { verifyPump, type PumpFairResult } from './pump.verifier';
import { verifyChicken, type ChickenFairResult } from './chicken.verifier';
import { verifyRps, type RpsFairResult } from './rps.verifier';
import { verifyDarts, type DartsFairResult } from './darts.verifier';
import { verifyBullet, type BulletFairResult } from './bullet.verifier';
import { verifyMoles, type MolesFairResult } from './moles.verifier';
import { verifyBars, type BarsFairResult } from './bars.verifier';
import { verifyTwist, type TwistFairResult } from './twist.verifier';
import { verifyColorDice, type ColorDiceFairResult } from './color-dice.verifier';
import { verifyDiamonds, type DiamondsFairResult } from './diamonds.verifier';
import { verifySlide, type SlideFairResult } from './slide.verifier';
import { verifyInOut, type InOutFairResult } from './in-out.verifier';

export type FairResult =
  | DiceFairResult
  | LimboFairResult
  | MinesFairResult
  | KenoFairResult
  | WheelFairResult
  | CoinflipFairResult
  | DoubleFairResult
  | ScratchFairResult
  | TowerFairResult
  | VideopokerFairResult
  | BlackjackFairResult
  | BaccaratFairResult
  | HiloFairResult
  | PlinkoFairResult
  | CrashFairResult
  | HashdiceFairResult
  | BingoFairResult
  | SnakesFairResult
  | PumpFairResult
  | ChickenFairResult
  | RpsFairResult
  | DartsFairResult
  | BulletFairResult
  | MolesFairResult
  | BarsFairResult
  | TwistFairResult
  | ColorDiceFairResult
  | DiamondsFairResult
  | SlideFairResult
  | InOutFairResult;

export {
  MINES_TILES,
  KENO_POOL,
  KENO_DRAWS,
  PLINKO_ROWS,
  WHEEL_SEGMENTS,
  verifyDice,
  verifyLimbo,
  verifyMines,
  verifyKeno,
  verifyWheel,
  verifyCoinflip,
  verifyDouble,
  verifyScratch,
  verifyTower,
  verifyVideopoker,
  verifyBlackjack,
  verifyBaccarat,
  verifyHilo,
  verifyPlinko,
  verifyCrash,
  verifyHashdice,
  verifyBingo,
  verifySnakes,
  verifyPump,
  verifyChicken,
  verifyRps,
  verifyDarts,
  verifyBullet,
  verifyMoles,
  verifyBars,
  verifyTwist,
  verifyColorDice,
  verifyDiamonds,
  verifySlide,
  verifyInOut,
};

const VERIFIERS: Record<string, VerifierFunction<FairResult>> = {
  dice: verifyDice,
  limbo: verifyLimbo,
  mines: verifyMines,
  keno: verifyKeno,
  wheel: verifyWheel,
  coinflip: verifyCoinflip,
  double: verifyDouble,
  scratch: verifyScratch,
  tower: verifyTower,
  videopoker: verifyVideopoker,
  blackjack: verifyBlackjack,
  baccarat: verifyBaccarat,
  hilo: verifyHilo,
  plinko: verifyPlinko,
  crash: verifyCrash,
  hashdice: verifyHashdice,
  bingo: verifyBingo,
  snakes: verifySnakes,
  pump: verifyPump,
  chicken: verifyChicken,
  rps: verifyRps,
  darts: verifyDarts,
  bullet: verifyBullet,
  moles: verifyMoles,
  bars: verifyBars,
  twist: verifyTwist,
  'color-dice': verifyColorDice,
  diamonds: verifyDiamonds,
  slide: verifySlide,
  'in-out': verifyInOut,
};

export function getGameVerifier(gameId: string): VerifierFunction<FairResult> | undefined {
  return VERIFIERS[gameId];
}
