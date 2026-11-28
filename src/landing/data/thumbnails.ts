import crash from '../../assets/games/crash.png';
import mines from '../../assets/games/mines.png';
import dice from '../../assets/games/dice.png';
import limbo from '../../assets/games/limbo.png';
import wheel from '../../assets/games/wheel.png';
import hilo from '../../assets/games/hilo.png';
import tower from '../../assets/games/tower.png';
import keno from '../../assets/games/keno.png';
import coin from '../../assets/games/coin-flip.png';
import poker from '../../assets/games/poker.png';
import blackjack from '../../assets/games/blackjack.png';
import baccarat from '../../assets/games/baccarat.png';
import scratch from '../../assets/games/scratch.png';
import double from '../../assets/games/double.png';
import plinko from '../../assets/games/pinko.png';
import hashDice from '../../assets/games/hash-dice-card.png';
import bingo from '../../assets/games/bingo.png';
import snakes from '../../assets/games/snakes.png';
import pump from '../../assets/games/pump.png';
import chicken from '../../assets/games/chicken-cross.png';
import rps from '../../assets/games/rock-paper-scissors.png';
import drill from '../../assets/games/drill.png';
import moles from '../../assets/games/moles.png';
import bullet from '../../assets/games/bullet.png';
import diamonds from '../../assets/games/diamonds.png';
import bars from '../../assets/games/bars.png';
import twist from '../../assets/games/twist.png';
import tarot from '../../assets/games/tarot.png';
import stellarRush from '../../assets/games/stellar-rush.png';
import parity from '../../assets/games/parity.png';
import dragonTower from '../../assets/games/dragon-tower.png';
import jade from '../../assets/games/jade.png';
import teenPatti from '../../assets/games/teen-patti.png';
import colorDice from '../../assets/games/color-dice.png';
import ringOfFortune from '../../assets/games/ring-of-fortune.png';
import fishPrawnCrab from '../../assets/games/fish-prawn-crab.png';
import sicBo from '../../assets/games/sicbo.png';
import bubbleShooter from '../../assets/games/bubble-shooter.png';
import darts from '../../assets/games/darts.png';
import slotsSamurai from '../../assets/games/slots-samurai/images/slots-samurai-cover.png';
import slide from '../../assets/games/slide.png';
import inOut from '../../assets/games/in-out.png';

/**
 * Cover photo per art slug (see `GameArt`). A few games have no matching
 * asset in src/assets/games, so they reuse another thumbnail from that
 * folder rather than falling back to the plain HTML art.
 */
export const THUMBNAILS: Record<string, string> = {
  crash,
  mines,
  dice,
  limbo,
  wheel,
  hilo,
  tower,
  'dragon-tower': dragonTower,
  'Dragon Tower': dragonTower,
  keno,
  coin,
  poker,
  blackjack,
  baccarat,
  scratch,
  double,
  plinko,
  'hashdice': hashDice,
  bingo,
  snakes,
  pump,
  chicken,
  rps,
  drill,
  moles,
  bullet,
  darts,
  'Darts': darts,
  diamonds,
  bars,
  twist,
  'Twist': twist,
  tarot,
  'Tarot': tarot,
  'stellar-rush': stellarRush,
  'Stellar Rush': stellarRush,
  parity,
  'Parity': parity,
  jade,
  'Jade': jade,
  'teen-patti': teenPatti,
  'Teen Patti': teenPatti,
  'color-dice': colorDice,
  'Color Dice': colorDice,
  'color-orbit': ringOfFortune,
  'ring-of-fortune': ringOfFortune,
  'Ring of Fortune': ringOfFortune,
  'fish-prawn-crab': fishPrawnCrab,
  'Fish Prawn Crab': fishPrawnCrab,
  sicbo: sicBo,
  'sic-bo': sicBo,
  'Sic Bo': sicBo,
  'bubble-shooter': bubbleShooter,
  'Bubble Shooter': bubbleShooter,
  'slots-samurai': slotsSamurai,
  'Slots Samurai': slotsSamurai,
  slide,
  'Slide': slide,
  'in-out': inOut,
  'In-Out': inOut,
  'inout': inOut,
};
