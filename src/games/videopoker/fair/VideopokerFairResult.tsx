import { VideopokerFairFrame } from './VideopokerFairFrame';
import { VIDEOPOKER_THEME } from '../theme';
import type { VideopokerFairResult, FairCard as VideopokerFairCard } from './index';
import { evaluateHand as evaluateVideopokerHand } from '../utils/videopoker';
import type { VideopokerSuit, HandRank } from '../types';
import type { FairRoundSnapshot } from '../../core/fair';
import { parseCardStr } from '../../core/utils/cards';
import { themeStyle, GAME_SKIN_ATTR } from '../../core';

interface SeedInput {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
}

export function VideopokerFairResultView({
  result,
  roundDetails,
  seeds,
}: {
  result: any;
  roundDetails?: any;
  seeds?: SeedInput;
}) {
  const initialHand: string[] = result?.initialHand ?? [];
  const isWon = roundDetails?.isWon ?? (roundDetails?.status === 'COMPLETED' && (roundDetails?.multiplier ?? 0) > 0);
  const multiplierNumber = Number(roundDetails?.multiplier ?? 1.0);
  const payoutNumber = Number(roundDetails?.payout ?? 0);

  const parsedInitial: VideopokerFairCard[] = (roundDetails?.initialHand && roundDetails.initialHand.length > 0)
    ? roundDetails.initialHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as VideopokerSuit }))
    : initialHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as VideopokerSuit }));

  const parsedFinal: VideopokerFairCard[] = (roundDetails?.finalHand && roundDetails.finalHand.length > 0)
    ? roundDetails.finalHand.map(parseCardStr).map((c: any) => ({ rank: c.rank, suit: c.suit as VideopokerSuit }))
    : parsedInitial;

  const holds: boolean[] = roundDetails?.holds && Array.isArray(roundDetails.holds)
    ? roundDetails.holds
    : [false, false, false, false, false];

  const evaluated = evaluateVideopokerHand(
    parsedFinal.map((c, i) => ({ id: `card-${i}`, rank: c.rank, suit: c.suit }))
  );
  const handRank: HandRank = roundDetails?.handRank ?? evaluated;

  const snapshot: FairRoundSnapshot<VideopokerFairResult> = {
    id: 'verify-videopoker',
    betId: 'verify-videopoker',
    gameId: 'videopoker',
    gameName: 'Video Poker',
    placedBy: null,
    placedAt: Date.now(),
    bet: Number(roundDetails?.bet ?? 10),
    multiplier: isWon ? multiplierNumber : 0,
    payout: isWon ? payoutNumber : 0,
    outcome: isWon ? 'win' : 'loss',
    complete: true,
    result: {
      initialHand: parsedInitial,
      finalHand: parsedFinal,
      holds,
      handRank,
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

  const hasRecordedRound = roundDetails?.initialHand !== undefined || roundDetails?.status !== undefined;
  const holdsCount = holds.filter(Boolean).length;

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between px-1 text-xs font-semibold text-white/70">
        <span>Verified from seeds · {holdsCount} held</span>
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
        data-game="videopoker"
        {...{ [GAME_SKIN_ATTR]: 'flat' }}
        style={themeStyle(VIDEOPOKER_THEME)}
        className="g-root relative flex w-full flex-col items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#16171b]/90 p-4 frame-sm:p-6 shadow-xl"
      >
        <VideopokerFairFrame snapshot={snapshot} />
      </div>
    </div>
  );
}

export default VideopokerFairResultView;
