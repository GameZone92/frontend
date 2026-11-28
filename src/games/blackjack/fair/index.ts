import { lazy } from 'react';

import { registerFairGame, snapshotForRow, type FairOutcome, type FairRoundSnapshot } from '../../core/fair';
import { BLACKJACK_THEME } from '../theme';
import type { BlackjackCard, BlackjackOutcome, BlackjackRound, BlackjackSuit } from '../types';
import { DEALER_STAND, freshDeck, handValue, isBlackjack, settleHands } from '../utils/blackjack';
import { parseCardStr } from '../../core/utils/cards';

export interface FairCard {
  rank: number;
  suit: BlackjackSuit;
}

/** What the blackjack frame needs to redraw a hand. */
export interface BlackjackFairResult {
  playerHand: FairCard[];
  dealerHand: FairCard[];
  doubled: boolean;
  outcome: BlackjackOutcome;
}

export const BLACKJACK_GAME_ID = 'blackjack';
export const BLACKJACK_GAME_NAME = 'Blackjack';

const strip = (c: any): FairCard => {
  const p = parseCardStr(c);
  return { rank: p.rank, suit: p.suit as BlackjackSuit };
};
const withId = (c: FairCard, i: number): BlackjackCard => ({ id: `${c.suit}-${c.rank}-${i}`, ...c });

export const blackjackFair = registerFairGame<BlackjackFairResult>({
  id: BLACKJACK_GAME_ID,
  name: BLACKJACK_GAME_NAME,
  theme: BLACKJACK_THEME,
  Frame: lazy(() => import('./BlackjackFairFrame').then((m) => ({ default: m.BlackjackFairFrame }))),
  // Shuffle the deck from the seeds and replay the hand: the player takes as
  // many cards as in the original hand, then the dealer draws to 17.
  verify: (random, base) => {
    const deck = freshDeck(random);
    const playerHand = [deck[0]!, deck[2]!];
    const dealerHand = [deck[1]!, deck[3]!];
    let cursor = 4;
    const doubled = base?.doubled ?? false;
    const playerDraws = Math.max(0, (base?.playerHand?.length ?? 2) - 2);

    if (!isBlackjack(playerHand) && !isBlackjack(dealerHand)) {
      for (let i = 0; i < playerDraws && cursor < deck.length; i += 1) {
        playerHand.push(deck[cursor++]!);
      }
      if (handValue(playerHand).total <= 21) {
        while (handValue(dealerHand).total < DEALER_STAND && cursor < deck.length) {
          dealerHand.push(deck[cursor++]!);
        }
      }
    }
    const { outcome } = settleHands(playerHand, dealerHand, 1, doubled);
    return { playerHand: playerHand.map(strip), dealerHand: dealerHand.map(strip), doubled, outcome };
  },
  fingerprint: (r) =>
    r
      ? [...(r.playerHand ?? []), ...(r.dealerHand ?? [])]
          .map((c) => {
            const p = parseCardStr(c);
            return `${p.rank}${p.suit[0]}`;
          })
          .join(',')
      : '',
  describe: (r) => `${r.playerHand.length} player card${r.playerHand.length === 1 ? '' : 's'}${r.doubled ? ' · doubled' : ''}`,
});

export const blackjackResultOf = (r: BlackjackRound): BlackjackFairResult => ({
  playerHand: r.playerHand.map(strip),
  dealerHand: r.dealerHand.map(strip),
  doubled: r.doubled,
  outcome: r.outcome,
});

export const toBlackjackCards = (cards: FairCard[]): BlackjackCard[] => cards.map(withId);

export function blackjackOutcomeKind(r: BlackjackRound): FairOutcome {
  const stake = r.doubled ? r.bet * 2 : r.bet;
  return r.payout > stake ? 'win' : r.payout === stake ? 'push' : 'loss';
}

export function blackjackRoundSnapshot(r: BlackjackRound): FairRoundSnapshot<BlackjackFairResult> {
  const stake = r.doubled ? r.bet * 2 : r.bet;
  const seeds =
    r.serverSeedHash && r.clientSeed
      ? {
          serverSeedHash: r.serverSeedHash,
          serverSeed: r.serverSeed ?? null,
          clientSeed: r.clientSeed,
          nonce: r.nonce ?? 0,
          source: (r.serverSeed ? 'local' : 'server') as 'local' | 'server',
        }
      : null;

  return snapshotForRow(r.id, () => ({
    id: r.id,
    gameId: BLACKJACK_GAME_ID,
    gameName: BLACKJACK_GAME_NAME,
    placedAt: r.timestamp,
    bet: r.bet,
    multiplier: stake > 0 ? Math.round((r.payout / stake) * 100) / 100 : 0,
    payout: r.payout,
    outcome: blackjackOutcomeKind(r),
    result: blackjackResultOf(r),
    seeds,
  }));
}
