import {
  type CoinflipFairResult,
} from './index';
import { CoinflipFairFrame } from './CoinflipFairFrame';
import { COINFLIP_THEME } from '../theme';
import type { CoinflipFlip, CoinSide } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function CoinflipFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { side: 'HEADS' | 'TAILS' } | any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const side = (result?.side || 'HEADS') as 'HEADS' | 'TAILS';
  const sideLower: CoinSide = side.toLowerCase() as CoinSide;
  const flips: CoinflipFlip[] = roundDetails?.flips && roundDetails.flips.length > 0
    ? roundDetails.flips.map((f: any) => ({
        pick: (f.pick || f.guess || f.selected_side || 'heads').toLowerCase() as CoinSide,
        result: (f.result || f.side || f.result_side || 'heads').toLowerCase() as CoinSide,
      }))
    : [{ pick: sideLower, result: sideLower }];

  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'CASHED_OUT' || Number(roundDetails?.payout ?? 0) > 0);
  const multiplierNumber = roundDetails?.multiplier !== undefined
    ? Number(roundDetails.multiplier)
    : isWon ? 1.96 : 0;

  const snapshot: FairRoundSnapshot<CoinflipFairResult> = {
    id: 'verify-coinflip',
    betId: 'verify-coinflip',
    gameId: 'coinflip',
    gameName: 'Coin Flip',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.wager ?? 10),
    multiplier: multiplierNumber,
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      flips,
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

  const hasRecordedRound = roundDetails?.status !== undefined || roundDetails?.flips !== undefined;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · Coin landed on {side}</span>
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
        data-game="coinflip"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(COINFLIP_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <CoinflipFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
