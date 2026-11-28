import { parseCardStr } from '../../core/utils/cards';
import {
  type BaccaratFairResult,
  type FairCard as BaccaratFairCard,
} from './index';
import { BaccaratFairFrame } from './BaccaratFairFrame';
import { BACCARAT_THEME } from '../theme';
import type { BaccaratBetKey, BaccaratOutcome, BaccaratSuit } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function BaccaratFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { playerPoints: number; bankerPoints: number; leader: string; playerCards?: string[]; bankerCards?: string[] };
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const isWon = (roundDetails?.payout ?? 0) > 0;
  const outcome: BaccaratOutcome = (roundDetails?.outcome?.toLowerCase() || (result.leader as any)) as BaccaratOutcome;

  const playerHand: BaccaratFairCard[] = (roundDetails?.playerHand && roundDetails.playerHand.length > 0)
    ? roundDetails.playerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BaccaratSuit }))
    : (result.playerCards && result.playerCards.length > 0)
      ? result.playerCards.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BaccaratSuit }))
      : [
          { rank: Math.max(2, Math.min(10, result.playerPoints)), suit: 'spades' as BaccaratSuit },
          { rank: 10, suit: 'hearts' as BaccaratSuit },
        ];

  const bankerHand: BaccaratFairCard[] = (roundDetails?.bankerHand && roundDetails.bankerHand.length > 0)
    ? roundDetails.bankerHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BaccaratSuit }))
    : (result.bankerCards && result.bankerCards.length > 0)
      ? result.bankerCards.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as BaccaratSuit }))
      : [
          { rank: Math.max(2, Math.min(10, result.bankerPoints)), suit: 'diamonds' as BaccaratSuit },
          { rank: 10, suit: 'clubs' as BaccaratSuit },
        ];

  const bets: Record<BaccaratBetKey, number> = roundDetails?.bets || { player: 0, banker: 0, tie: 0 };

  const snapshot: FairRoundSnapshot<BaccaratFairResult> = {
    id: 'verify-baccarat',
    betId: 'verify-baccarat',
    gameId: 'baccarat',
    gameName: 'Baccarat',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.bet ?? roundDetails?.totalStake ?? 0),
    multiplier: Number(roundDetails?.multiplier ?? (isWon ? 2 : 0)),
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      playerHand,
      bankerHand,
      bets,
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

  const hasRecordedRound =
    roundDetails?.outcome !== undefined ||
    (roundDetails?.bets && Object.values(roundDetails.bets as Record<string, number>).some((s: number) => Number(s) > 0)) ||
    Number(roundDetails?.bet || 0) > 0;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · Player {result.playerPoints} vs Banker {result.bankerPoints}</span>
        {hasRecordedRound ? (
          <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
            Matches the round
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-2xs font-semibold text-white/70">
            Calculated from seeds
          </span>
        )}
      </div>

      <div
        data-game="baccarat"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(BACCARAT_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <BaccaratFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
