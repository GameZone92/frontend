export type BingoStatus = 'idle' | 'drawing' | 'settled';

export type BingoCardCount = 1 | 10 | 25 | 50;

/** 5x5 grid of numbers (1-50). Center cell (index 12, row 2 col 2) is 0 for free star space. */
export type BingoCard = number[];

export interface BingoLinePattern {
  type: 'row' | 'col' | 'diag';
  index: number;
  indices: number[];
}

export interface BingoCardResult {
  cardIndex: number;
  linesCount: number;
  lines: BingoLinePattern[];
  multiplier: number;
  payout: number;
}

export interface BingoResult {
  drawnNumbers: number[];
  cardResults: BingoCardResult[];
  totalPayout: number;
  totalMultiplier: number;
  winningCardsCount: number;
  totalLinesCount: number;
  bestMultiplier: number;
  netProfit: number;
}

export interface BingoRound {
  id: string;
  betPerCard: number;
  cardCount: number;
  totalBet: number;
  drawnNumbers: number[];
  winningCardsCount: number;
  totalLinesCount: number;
  multiplier: number;
  payout: number;
  outcome: 'win' | 'loss';
  timestamp: number;
  cards?: BingoCard[];
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
  fairSeeds?: {
    clientSeed: string;
    serverSeedHash: string;
    serverSeed: string | null;
    nonce: number;
  };
}

export interface BingoFairResult {
  drawnNumbers: number[];
  cardCount: number;
  totalLinesCount: number;
  cards?: BingoCard[];
}
