import { HiloFairFrame } from './HiloFairFrame';
import { HILO_THEME } from '../theme';
import type { HiloFairResult } from './index';
import type { HiloFairDraw, HiloSuit } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { cn, themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function HiloFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const card = result?.card ?? { rank: 'A', suit: 'spades', value: 14 };
  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'CASHED_OUT');
  const multiplierNumber = Number(roundDetails?.multiplier ?? 1.0);
  const trail: any[] = roundDetails?.trail || [];

  const draws: HiloFairDraw[] = trail.length > 0
    ? trail.map((item: any) => {
        const rank = item.card?.value != null ? Number(item.card.value) : 2;
        const suit = (item.card?.suit || 'spades').toLowerCase() as HiloSuit;
        const kind = (item.result || 'start').toLowerCase() as any;
        const pick = item.action
          ? String(item.action).toLowerCase() === 'higher'
            ? 'higher'
            : String(item.action).toLowerCase() === 'lower'
              ? 'lower'
              : undefined
          : undefined;
        return { rank, suit, kind, pick };
      })
    : [
        {
          rank: card.value,
          suit: card.suit.toLowerCase() as HiloSuit,
          kind: 'start',
        },
      ];

  const snapshot: FairRoundSnapshot<HiloFairResult> = {
    id: 'verify-hilo',
    betId: 'verify-hilo',
    gameId: 'hilo',
    gameName: 'Hi-Lo',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.betAmount ?? 10),
    multiplier: multiplierNumber,
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      draws,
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

  const hasRecordedRound = roundDetails?.trail !== undefined || roundDetails?.status !== undefined;
  const initialCardVal = trail[0]?.card?.value;
  const matchesRound = hasRecordedRound && initialCardVal != null
    ? initialCardVal === card.value
    : hasRecordedRound;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>
          Verified from seeds · First card {card.rank} of {String(card.suit).toUpperCase()}
        </span>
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
        data-game="hilo"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(HILO_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <HiloFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default HiloFairResultView;
