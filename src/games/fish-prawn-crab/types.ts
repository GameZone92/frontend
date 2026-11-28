/**
 * `betting`: the board is open and the countdown runs. `rolling`: bets are in
 * and the three dice tumble. `result`: the dice and paying bets show until the
 * next round opens.
 */
export type FishPrawnCrabPhase = 'betting' | 'rolling' | 'result';

export type FishPrawnCrabSymbol = 'fish' | 'crab' | 'gourd' | 'deer' | 'prawn' | 'rooster';

export type FishPrawnCrabColor = 'red' | 'green' | 'blue';

export type FishPrawnCrabDice = [FishPrawnCrabSymbol, FishPrawnCrabSymbol, FishPrawnCrabSymbol];

/** How many of the three dice a color bet calls for. */
export type FishPrawnCrabColorCount = 1 | 2 | 3;

/** One spot on the board. */
export type FishPrawnCrabBet =
  /** Pays by how many dice show the symbol. */
  | { key: `single-${FishPrawnCrabSymbol}`; kind: 'single'; symbol: FishPrawnCrabSymbol }
  /** At least two dice show the symbol. */
  | { key: `pair-${FishPrawnCrabSymbol}`; kind: 'pair'; symbol: FishPrawnCrabSymbol }
  /** All three dice show the symbol. */
  | { key: `triple-${FishPrawnCrabSymbol}`; kind: 'triple'; symbol: FishPrawnCrabSymbol }
  /** All three dice show the same symbol, whichever it is. */
  | { key: 'any-triple'; kind: 'any-triple' }
  /** Both symbols show. */
  | {
      key: `combo-${FishPrawnCrabSymbol}-${FishPrawnCrabSymbol}`;
      kind: 'combo';
      symbols: [FishPrawnCrabSymbol, FishPrawnCrabSymbol];
    }
  /** Exactly `count` dice show the color. */
  | {
      key: `color-${FishPrawnCrabColor}-${FishPrawnCrabColorCount}`;
      kind: 'color';
      color: FishPrawnCrabColor;
      count: FishPrawnCrabColorCount;
    }
  /** All three dice show the same color, whichever it is. */
  | { key: 'any-color'; kind: 'any-color' };

export type FishPrawnCrabBetKey = FishPrawnCrabBet['key'];

/** Stakes by spot; spots with no stake are left out. */
export type FishPrawnCrabBets = Partial<Record<FishPrawnCrabBetKey, number>>;

export interface FishPrawnCrabPaying {
  key: FishPrawnCrabBetKey;
  stake: number;
  payout: number;
}

export interface FishPrawnCrabRound {
  id: string;
  dice: FishPrawnCrabDice;
  bets: FishPrawnCrabBets;
  totalStake: number;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface FishPrawnCrabResult {
  kind: 'win' | 'push' | 'loss';
  dice: FishPrawnCrabDice;
  totalStake: number;
  payout: number;
  /** Bets that paid. */
  paying: FishPrawnCrabPaying[];
}

/** One roll, for the share strip and the recent rolls. */
export interface FishPrawnCrabRoadEntry {
  id: string;
  dice: FishPrawnCrabDice;
}

/** One bet on the board this round, for the players panel. */
export interface FishPrawnCrabTableBet {
  id: string;
  player: string;
  key: FishPrawnCrabBetKey;
  amount: number;
}
