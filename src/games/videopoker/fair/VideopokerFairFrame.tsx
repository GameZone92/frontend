import { GameParagraph, PlayingCardFace, Tile3D, cn, type DepthTone, type FairFrameProps } from '../../core';
import { HAND_LABEL, PAYOUT, handTone, rankLabel } from '../utils/videopoker';
import { toVideopokerCards, type VideopokerFairResult } from './index';

const BANNER_TONE: Record<ReturnType<typeof handTone>, DepthTone> = {
  low: 'neutral',
  mid: 'info',
  high: 'success',
  mega: 'gold',
};

/** Static picture of a video poker hand: the final five cards, held ones marked, and the hand rank. */
export function VideopokerFairFrame({ snapshot }: FairFrameProps<VideopokerFairResult>) {
  const { finalHand, initialHand, holds, handRank } = snapshot.result;
  const tone = BANNER_TONE[handTone(handRank)];
  const text = tone === 'neutral' ? 'text-(--g-fg)' : 'text-(--g-gold-fg)';

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
      <Tile3D as="div" tone={tone} lift={5} radius={12} className={cn('flex min-w-[200px] flex-col items-center px-6 py-1.5', text)}>
        <span className="relative font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold uppercase leading-none tracking-wide">
          {HAND_LABEL[handRank]}
        </span>
        <span className="relative text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] opacity-75">
          {PAYOUT[handRank] > 0 ? `pays ${PAYOUT[handRank]}x` : 'no payout'}
        </span>
      </Tile3D>

      {/* Five equal columns: the cards shrink to fit a phone-width modal (up to 80px wide).
          The gap leaves clear space between the 3px gold rings of two held cards. */}
      <div className="grid w-full max-w-[448px] grid-cols-5 items-start gap-2.5 frame-sm:gap-3">
        {toVideopokerCards(finalHand).map((c, i) => (
          <div key={c.id} className="flex min-w-0 flex-col items-center gap-1.5">
            <PlayingCardFace size="hand" className="max-w-20" rank={rankLabel(c.rank)} suit={c.suit} state={holds[i] ? 'held' : 'none'} />
            <span className={cn('text-[calc(var(--g-text-2xs)*0.9)] font-bold uppercase sm:text-(length:--g-text-2xs) sm:tracking-[0.06em]', holds[i] ? 'text-(--g-gold)' : 'text-(--g-muted)')}>
              {holds[i] ? 'Held' : 'Drawn'}
            </span>
          </div>
        ))}
      </div>

      {initialHand.length === 5 ? (
        <GameParagraph variant="caption" className="flex flex-wrap items-center justify-center gap-1">
          <span className="mr-1 font-semibold uppercase tracking-wider">Dealt</span>
          {initialHand.map((c, i) => (
            <span key={i} className={cn('rounded-[4px] bg-(--g-surface-3) px-1.5 py-0.5 font-bold tabular-nums', holds[i] && 'text-(--g-gold)')}>
              {rankLabel(c.rank)}
              {c.suit === 'spades' ? '♠' : c.suit === 'hearts' ? '♥' : c.suit === 'diamonds' ? '♦' : '♣'}
            </span>
          ))}
        </GameParagraph>
      ) : null}
    </div>
  );
}
