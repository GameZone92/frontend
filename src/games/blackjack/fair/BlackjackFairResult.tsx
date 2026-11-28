import { BlackjackFairFrame } from './BlackjackFairFrame';
import { BLACKJACK_THEME } from '../theme';
import type { BlackjackFairResult, FairCard as BlackjackFairCard } from './index';
import type { BlackjackOutcome, BlackjackSuit } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { parseCardStr } from '../../core/utils/cards';
import { themeStyle, GAME_SKIN_ATTR, cn } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function BlackjackFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const playerInitial: string[] = result?.playerInitial ?? [];
  const dealerInitial: string[] = result?.dealerInitial ?? [];

  const playerHand: BlackjackFairCard[] = (roundDetails?.finalPlayerHand && roundDetails.finalPlayerHand.length > 0)
    ? roundDetails.finalPlayerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }))
    : (roundDetails?.initialPlayerHand && roundDetails.initialPlayerHand.length > 0)
      ? roundDetails.initialPlayerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }))
      : playerInitial.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }));

  const dealerHand: BlackjackFairCard[] = (roundDetails?.finalDealerHand && roundDetails.finalDealerHand.length > 0)
    ? roundDetails.finalDealerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }))
    : (roundDetails?.initialDealerHand && roundDetails.initialDealerHand.length > 0)
      ? roundDetails.initialDealerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }))
      : dealerInitial.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BlackjackSuit }));

  let outcome: BlackjackOutcome = 'push';
  if (roundDetails?.outcome) {
    const raw = String(roundDetails.outcome).toLowerCase();
    if (raw === 'player-win' || raw === 'win') outcome = 'player-win';
    else if (raw === 'player-blackjack') outcome = 'player-blackjack';
    else if (raw === 'dealer-bust') outcome = 'dealer-bust';
    else if (raw === 'dealer-win' || raw === 'loss') outcome = 'dealer-win';
    else if (raw === 'player-bust') outcome = 'player-bust';
    else outcome = 'push';
  } else {
    const cardVal = (r: number) => (r === 14 ? 11 : r >= 10 ? 10 : r);
    const getHandTotal = (cards: BlackjackFairCard[]) => {
      let sum = 0;
      let aces = 0;
      for (const c of cards) {
        if (c.rank === 14) aces++;
        sum += cardVal(c.rank);
      }
      while (sum > 21 && aces > 0) {
        sum -= 10;
        aces--;
      }
      return sum;
    };
    const pTotal = getHandTotal(playerHand);
    const dTotal = getHandTotal(dealerHand);
    const pBJ = playerHand.length === 2 && pTotal === 21;
    const dBJ = dealerHand.length === 2 && dTotal === 21;
    if (pBJ && dBJ) outcome = 'push';
    else if (pBJ) outcome = 'player-blackjack';
    else if (dBJ) outcome = 'dealer-win';
    else if (pTotal > 21) outcome = 'player-bust';
    else if (dTotal > 21) outcome = 'dealer-bust';
    else if (pTotal > dTotal) outcome = 'player-win';
    else if (dTotal > pTotal) outcome = 'dealer-win';
    else outcome = 'push';
  }

  const betAmount = Number(roundDetails?.bet ?? roundDetails?.wager ?? 10);
  const payoutAmount = Number(roundDetails?.payout ?? 0);
  const isDoubled = Boolean(roundDetails?.doubled);
  const stake = isDoubled ? betAmount * 2 : betAmount;

  const isWon = outcome === 'player-win' || outcome === 'dealer-bust' || outcome === 'player-blackjack' || payoutAmount > stake;
  const isPush = outcome === 'push' || (payoutAmount === stake && payoutAmount > 0);

  let multiplier = 0;
  if (roundDetails?.multiplier != null) {
    multiplier = Number(roundDetails.multiplier);
  } else if (stake > 0 && payoutAmount > 0) {
    multiplier = Math.round((payoutAmount / stake) * 100) / 100;
  } else if (outcome === 'player-blackjack') {
    multiplier = 2.5;
  } else if (isWon) {
    multiplier = 2.0;
  } else if (isPush) {
    multiplier = 1.0;
  } else {
    multiplier = 0.0;
  }

  const snapshot: FairRoundSnapshot<BlackjackFairResult> = {
    id: roundDetails?.id || 'verify-blackjack',
    betId: roundDetails?.id || 'verify-blackjack',
    gameId: 'blackjack',
    gameName: 'Blackjack',
    placedBy: null,
    placedAt: Date.now(),
    bet: betAmount,
    multiplier,
    payout: payoutAmount,
    outcome: isWon ? 'win' : isPush ? 'push' : 'loss',
    complete: true,
    result: {
      playerHand,
      dealerHand,
      doubled: isDoubled,
      outcome,
    },
    seeds: seeds
      ? {
          serverSeed: seeds.serverSeed,
          clientSeed: seeds.clientSeed,
          nonce: seeds.nonce,
          serverSeedHash: '',
          source: 'server',
        }
      : null,
  };

  const hasRecordedRound = roundDetails?.status !== undefined || roundDetails?.initialPlayerHand !== undefined;

  const seedsPlayerInitial = playerInitial.map(parseCardStr);
  const recordedPlayerInitial = (roundDetails?.initialPlayerHand ?? []).map(parseCardStr);
  const seedsDealerInitial = dealerInitial.map(parseCardStr);
  const recordedDealerInitial = (roundDetails?.initialDealerHand ?? []).map(parseCardStr);

  const cardsMatch = (a: { rank: number; suit: string }, b: { rank: number; suit: string }) =>
    Boolean(a && b && a.rank === b.rank && a.suit.toLowerCase() === b.suit.toLowerCase());

  const matchesRound = hasRecordedRound &&
    (recordedPlayerInitial.length < 2 || seedsPlayerInitial.length < 2 ||
      (cardsMatch(seedsPlayerInitial[0], recordedPlayerInitial[0]) &&
       cardsMatch(seedsPlayerInitial[1], recordedPlayerInitial[1]) &&
       cardsMatch(seedsDealerInitial[0], recordedDealerInitial[0]) &&
       (recordedDealerInitial.length < 2 || seedsDealerInitial.length < 2 || cardsMatch(seedsDealerInitial[1], recordedDealerInitial[1]))));

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · {playerHand.length} player cards vs {dealerHand.length} dealer cards{isDoubled ? ' (Doubled)' : ''}</span>
        {hasRecordedRound ? (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold shadow-sm',
              matchesRound
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
            )}
          >
            {matchesRound ? 'Matches the round' : 'Does not match the round'}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      <div
        data-game="blackjack"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(BLACKJACK_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <BlackjackFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default BlackjackFairResultView;
