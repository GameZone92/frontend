import { GameParagraph, PlayingCardFace, cn, type FairFrameProps } from '../../core';
import type { HiloDrawKind } from '../types';
import { rankLabel } from '../utils/hilo';
import type { HiloFairResult } from './index';

const KIND_STATE = {
  start: 'none',
  win: 'win',
  loss: 'loss',
  skip: 'dim',
} as const satisfies Record<HiloDrawKind, string>;

const KIND_BADGE: Record<HiloDrawKind, { label: string; className: string } | null> = {
  start: null,
  win: { label: '+', className: 'bg-(--g-success) text-(--g-success-fg)' },
  loss: { label: '×', className: 'bg-(--g-danger) text-(--g-primary-fg)' },
  skip: { label: '↻', className: 'bg-(--g-surface-3) text-(--g-fg)' },
};

/** Static picture of a hi-lo round: the final card, then the whole trail. */
export function HiloFairFrame({ snapshot }: FairFrameProps<HiloFairResult>) {
  const { draws } = snapshot.result;
  const last = draws[draws.length - 1];
  const wins = draws.filter((d) => d.kind === 'win').length;
  const busted = last?.kind === 'loss';

  if (!last) {
    return (
      <GameParagraph variant="hint">
        {snapshot.outcome === 'win' ? 'Cashed out' : 'Busted'} after {wins} step{wins === 1 ? '' : 's'} · cards not recorded
      </GameParagraph>
    );
  }

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
      <PlayingCardFace size="lg" rank={rankLabel(last.rank)} suit={last.suit} state={busted ? 'loss' : 'win'} />
      <GameParagraph variant="hint" className="text-center">
        {busted
          ? `Busted on the ${rankLabel(last.rank)} after ${wins} correct call${wins === 1 ? '' : 's'}`
          : `Cashed out after ${wins} correct call${wins === 1 ? '' : 's'}`}
      </GameParagraph>
      <div className="flex w-full flex-col gap-2 rounded-(--g-radius-lg) border border-(--g-fg)/6 bg-[color-mix(in_oklab,var(--g-bg)_25%,transparent)] px-3 py-2.5">
        <span className="text-(length:--g-text-xs) font-bold uppercase tracking-[0.06em] text-(--g-muted)">Run trail</span>
        <div className="flex flex-wrap items-start gap-2 pt-1.5 pr-1.5 pl-1">
          {draws.map((d, i) => {
            const badge = KIND_BADGE[d.kind];
            return (
              <div key={i} className="relative shrink-0">
                <PlayingCardFace size="xs" rank={rankLabel(d.rank)} suit={d.suit} state={KIND_STATE[d.kind]} />
                {badge ? (
                  <span
                    className={cn(
                      'absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full text-(length:--g-text-2xs) font-bold leading-none ring-2 ring-(--g-stage)',
                      badge.className,
                    )}
                    title={d.pick ? `called ${d.pick}` : undefined}
                  >
                    {badge.label}
                  </span>
                ) : null}
                {d.pick ? (
                  <span className="mt-1 block text-center text-(length:--g-text-2xs) font-semibold uppercase text-(--g-muted)">
                    {d.pick === 'higher' ? '▲' : '▼'}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
