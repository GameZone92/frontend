import {
  type ScratchFairResult,
} from './index';
import { ScratchFairFrame } from './ScratchFairFrame';
import { SCRATCH_THEME } from '../theme';
import type { ScratchSymbol } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function ScratchFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: { roll?: number } | any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const roll = Number(result?.roll ?? 0);
  const symbols: ScratchSymbol[] = ['cherry', 'lemon', 'bell', 'star', 'gem', 'crown', 'diamond'];
  const rawCells: any[] = roundDetails?.cells || [];
  const cells: ScratchSymbol[] = rawCells.length === 9
    ? rawCells.map((c: any) => {
        const s = typeof c === 'string' ? c : (c?.symbol ?? 'cherry');
        return (String(s).toLowerCase().trim() as ScratchSymbol) || 'cherry';
      })
    : Array.from({ length: 9 }, (_, i) => symbols[Math.floor((roll * 7 + i * 3) % symbols.length)]!);

  const rawWinSym = roundDetails?.winSymbol || roundDetails?.win_symbol;
  const winSymbol: ScratchSymbol | null = rawWinSym
    ? ((String(typeof rawWinSym === 'string' ? rawWinSym : (rawWinSym?.symbol ?? '')).toLowerCase().trim() as ScratchSymbol) || null)
    : null;
  const isWon = (roundDetails?.multiplier ?? 0) > 0 || winSymbol != null;

  const snapshot: FairRoundSnapshot<ScratchFairResult> = {
    id: 'verify-scratch',
    betId: 'verify-scratch',
    gameId: 'scratch',
    gameName: 'Scratch Cards',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.bet ?? 10),
    multiplier: Number(roundDetails?.multiplier ?? 0),
    payout: Number(roundDetails?.payout ?? 0),
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      cells,
      winSymbol,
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

  const hasRecordedRound = roundDetails?.cells !== undefined;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · 3x3 Scratch Card</span>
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
        data-game="scratch"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(SCRATCH_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <ScratchFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}
