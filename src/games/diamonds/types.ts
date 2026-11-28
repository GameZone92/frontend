export type DiamondColor =
  | 'green'
  | 'purple'
  | 'yellow'
  | 'red'
  | 'cyan'
  | 'pink'
  | 'blue';

export type DiamondCombination =
  | 'five_of_a_kind'
  | 'four_of_a_kind'
  | 'full_house'
  | 'three_of_a_kind'
  | 'two_pair'
  | 'one_pair'
  | 'no_match';

export type DiamondsStatus = 'idle' | 'rolling' | 'settled';

export interface DiamondsResult {
  roundId?: string;
  outcome: 'win' | 'loss';
  amount: number;
  multiplier: number;
  payout: number;
  diamonds: DiamondColor[];
  combination: DiamondCombination;
  combinationName: string;
  matchedIndices: number[];
}

export interface DiamondsRound {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier: number;
  payout: number;
  profit?: number;
  houseEdge?: number;
  outcome: 'win' | 'loss';
  diamonds: DiamondColor[];
  combination: DiamondCombination;
  combinationName: string;
  matchedIndices: number[];
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface DiamondsGameResponse {
  bet: {
    id: string;
    betAmount: number;
    multiplier: number;
    payoutAmount: number;
    profitAmount: number;
    isWon: boolean;
    createdAt: string;
  };
  result: DiamondsResult;
  wallet: {
    balance: number;
  };
  fairness: {
    serverSeed?: string;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
    houseEdge?: number;
  };
}

export interface DiamondsHistoryItem {
  id: string;
  gameId: string;
  gameName: string;
  bet: number;
  multiplier: number;
  payout: number;
  profit?: number;
  houseEdge?: number;
  outcome: 'win' | 'loss';
  diamonds: DiamondColor[];
  combination: DiamondCombination;
  combinationName: string;
  matchedIndices: number[];
  timestamp: number;
  serverSeed?: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}
