import { baccaratGame } from './baccarat';
import { blackjackGame } from './blackjack';
import { coinflipGame } from './coinflip';
import { crashGame } from './crash';
import { diceGame } from './dice';
import { doubleGame } from './double';
import { hashDiceGame } from './hashdice';
import { hiloGame } from './hilo';
import { kenoGame } from './keno';
import { limboGame } from './limbo';
import { minesGame } from './mines';
import { plinkoGame } from './plinko';
import { scratchGame } from './scratch';
import { towerGame } from './tower';
import { dragonTowerGame } from './dragon-tower';
import { videopokerGame } from './videopoker';
import { wheelGame } from './wheel';
import { bingoGame } from './bingo';
import { snakesGame } from './snakes';
import { pumpGame } from './pump';
import { chickenGame } from './chicken';
import { rpsGame } from './rps';
import { molesGame } from './moles';
import { drillGame } from './drill';
import { diamondsGame } from './diamonds';
import { russianRouletteGame } from './russian-roulette';
import { dartsGame } from './darts';
import { jadeGame } from './jade';
import { barsGame } from './bars';
import { teenPattiGame } from './teen-patti';
import { colorDiceGame } from './color-dice';
import { colorOrbitGame } from './color-orbit';
import { fishPrawnCrabGame } from './fish-prawn-crab';
import { twistGame } from './twist';
import { tarotGame } from './tarot';
import { sicBoGame } from './sicbo';
import { stellarRushGame } from './stellar-rush';
import { bubbleShooterGame } from './bubble-shooter';
import { parityGame } from './parity';
import { slotsSamuraiGame } from './slots-samurai';
import { slideGame } from './slide';
import { inOutGame } from './in-out';
import type { GameDefinition } from './types';

export const games: GameDefinition[] = [
  crashGame,
  stellarRushGame,
  parityGame,
  minesGame,
  barsGame,
  twistGame,
  tarotGame,
  diamondsGame,
  diceGame,
  hashDiceGame,
  limboGame,
  slideGame,
  wheelGame,
  hiloGame,
  towerGame,
  dragonTowerGame,
  kenoGame,
  coinflipGame,
  videopokerGame,
  blackjackGame,
  baccaratGame,
  scratchGame,
  doubleGame,
  plinkoGame,
  bingoGame,
  snakesGame,
  pumpGame,
  chickenGame,
  rpsGame,
  molesGame,
  drillGame,
  russianRouletteGame,
  dartsGame,
  jadeGame,
  teenPattiGame,
  colorDiceGame,
  colorOrbitGame,
  fishPrawnCrabGame,
  sicBoGame,
  bubbleShooterGame,
  slotsSamuraiGame,
  inOutGame,
];

export const gameMap: Map<string, GameDefinition> = new Map(
  games.map((g) => [g.id, g]),
);

export const DEFAULT_GAME_ID = games[0]?.id ?? null;

export type { GameDefinition } from './types';
