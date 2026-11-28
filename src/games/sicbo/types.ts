/**
 * `betting`: the board is open and the countdown runs. `rolling`: bets are in
 * and the shaker rattles the three dice. `result`: the dice and the paying
 * spots show until the next round opens.
 */
export type SicBoPhase = 'betting' | 'rolling' | 'result';

export type SicBoFace = 1 | 2 | 3 | 4 | 5 | 6;

export type SicBoDice = [SicBoFace, SicBoFace, SicBoFace];

/** The totals with a spot of their own (3 and 18 are triples, so they only pay on the triple bets). */
export type SicBoTotal = 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17;

/** One spot on the board. */
export type SicBoBet =
  /** Total 4–10, not a triple. */
  | { key: 'small'; kind: 'small' }
  /** Total 11–17, not a triple. */
  | { key: 'big'; kind: 'big' }
  /** Odd total, not a triple. */
  | { key: 'odd'; kind: 'odd' }
  /** Even total, not a triple. */
  | { key: 'even'; kind: 'even' }
  /** All three dice match, whichever face. */
  | { key: 'any-triple'; kind: 'any-triple' }
  /** All three dice show the face. */
  | { key: `triple-${SicBoFace}`; kind: 'triple'; face: SicBoFace }
  /** At least two dice show the face. */
  | { key: `double-${SicBoFace}`; kind: 'double'; face: SicBoFace }
  /** The dice add up to the total. */
  | { key: `total-${SicBoTotal}`; kind: 'total'; total: SicBoTotal }
  /** Both faces show. */
  | { key: `combo-${SicBoFace}-${SicBoFace}`; kind: 'combo'; faces: [SicBoFace, SicBoFace] }
  /** Pays by how many dice show the face. */
  | { key: `single-${SicBoFace}`; kind: 'single'; face: SicBoFace };

export type SicBoBetKey = SicBoBet['key'];

/** Stakes by spot; spots with no stake are left out. */
export type SicBoBets = Partial<Record<SicBoBetKey, number>>;

export interface SicBoPaying {
  key: SicBoBetKey;
  stake: number;
  payout: number;
}

export interface SicBoRound {
  id: string;
  dice: SicBoDice;
  bets: SicBoBets;
  totalStake: number;
  payout: number;
  timestamp: number;
  serverSeed?: string;
  serverSeedHash?: string;
  clientSeed?: string;
  nonce?: number;
}

export interface SicBoResult {
  kind: 'win' | 'push' | 'loss';
  dice: SicBoDice;
  totalStake: number;
  payout: number;
  /** Bets that paid. */
  paying: SicBoPaying[];
}

/** One roll, for the recent results and the roll list. */
export interface SicBoRoadEntry {
  id: string;
  dice: SicBoDice;
}

/** One player at the table this round: their stakes and, once it settles, what they were paid. */
export interface SicBoTablePlayer {
  id: string;
  name: string;
  /** The signed-in (or demo) player. */
  isYou: boolean;
  bets: SicBoBets;
  totalStake: number;
  /** Set once the round settles (0 when nothing paid). */
  payout: number | null;
}

/** The round's biggest winner, for the header of the players panel. */
export interface SicBoTopWinner {
  name: string;
  isYou: boolean;
  /** Net win: payout less stake. */
  profit: number;
}
