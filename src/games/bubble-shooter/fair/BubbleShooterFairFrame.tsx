import { GameHeading, GameParagraph, cn, formatMultiplier, type FairFrameProps } from '../../core';
import { BUBBLE_ART, JACKPOT_BUBBLE, MYSTERY_BUBBLE } from '../assets';
import { DIFFICULTIES, formatBubble, popChance } from '../utils/bubbleShooter';
import type { BubbleShooterFairResult } from './index';
import '../skin.css';

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg)">
        {value}
      </span>
    </div>
  );
}

/** Static picture of a throw: the bubble aimed at, and what the roll made of it. */
export function BubbleShooterFairFrame({ snapshot }: FairFrameProps<BubbleShooterFairResult>) {
  const { difficulty, kind, tier, offered, roll, popped, multiplier } = snapshot.result;
  const art = kind === 'mystery' ? MYSTERY_BUBBLE : kind === 'gift' ? JACKPOT_BUBBLE : BUBBLE_ART[tier];
  const gained = multiplier >= 1;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
      <GameHeading
        as="span"
        variant="stage-value"
        className={cn('text-(length:--g-text-4xl)', gained ? 'text-(--g-success)' : 'text-(--g-danger)')}
      >
        {formatMultiplier(multiplier)}
      </GameHeading>
      <GameParagraph variant="hint">
        {kind === 'mystery'
          ? `Mystery bubble: reward ×${multiplier}`
          : popped
            ? `Popped the ${kind === 'gift' ? 'jackpot' : formatBubble(offered ?? 0)} bubble`
            : `The ${formatBubble(offered ?? 0)} bubble held: the axe flew off`}
      </GameParagraph>

      <div className={cn('bs-fair-bubble', !popped && 'is-missed')}>
        <img src={art} alt="" />
        {kind === 'plain' ? <span className="bs-fair-bubble-value">{formatBubble(offered ?? 0)}</span> : null}
      </div>

      <div className="flex w-full gap-2">
        <Readout label="Difficulty" value={DIFFICULTIES[difficulty].label} />
        <Readout
          label="Chance"
          value={kind === 'mystery' || offered === null ? 'Always pops' : `${(popChance(offered) * 100).toFixed(2)}%`}
        />
        <Readout label="Roll" value={roll.toFixed(4)} />
      </div>
    </div>
  );
}
