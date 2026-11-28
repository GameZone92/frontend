import {
  GameHeading,
  GameParagraph,
  cn,
  formatMultiplier,
  formatMoney,
  type FairFrameProps,
} from '../../core';
import type { DrillFairResult } from './index';
import { DRILLS_CONFIG, DRILL_IDS } from '../utils/drill';

export function DrillFairFrame({ snapshot }: FairFrameProps<DrillFairResult>) {
  const { target, chosenDrill, outcomes, chosenMultiplier } = snapshot.result;
  const won = snapshot.outcome === 'win';
  const chosenConfig = DRILLS_CONFIG[chosenDrill] ?? DRILLS_CONFIG.cyan_diamond;

  const summary = [
    { label: 'Target', value: `${target.toFixed(2)}x`, tone: 'text-sky-400' },
    { label: 'Chosen Result', value: `${chosenMultiplier.toFixed(2)}x`, tone: 'text-white' },
    { label: 'Payout', value: `$${formatMoney(snapshot.payout)}`, tone: won ? 'text-emerald-400' : 'text-white/40' },
  ];

  // `@container`: below 18rem of width the cards and the summary become label | value rows.
  return (
    <div className="@container flex w-full max-w-[500px] flex-col items-center p-1 text-center frame-sm:p-3">
      {/* sized for a dialog picture, not the stage: one line on phones, larger from sm up */}
      <GameHeading
        as="span"
        variant="result"
        className={cn(
          'text-balance frame-sm:text-(length:--g-text-5xl) frame-sm:[line-height:var(--tw-leading,var(--g-lh-5xl))]',
          won ? 'text-emerald-400' : 'text-rose-400',
        )}
      >
        {won ? `WON ${formatMultiplier(target)}` : `CRASHED @ ${formatMultiplier(chosenMultiplier)}`}
      </GameHeading>
      <GameParagraph variant="hint" className="mt-2 text-balance">
        {won
          ? `${chosenConfig.name} Drill breached target ${target.toFixed(2)}x (reached ${chosenMultiplier.toFixed(2)}x)`
          : `${chosenConfig.name} Drill stopped at ${chosenMultiplier.toFixed(2)}x (needed ${target.toFixed(2)}x)`}
      </GameParagraph>

      {/* Drill outcomes: three cards, or three rows on a narrow frame */}
      <div className="mt-5 grid w-full grid-cols-3 gap-2 @max-2xs:grid-cols-1 @max-2xs:gap-3.5">
        {DRILL_IDS.map((id) => {
          const cfg = DRILLS_CONFIG[id];
          const m = outcomes[id] ?? 0;
          const isSelected = id === chosenDrill;
          const hit = m >= target;

          return (
            <div
              key={id}
              className={cn(
                'relative flex min-w-0 flex-col items-center gap-1 rounded-xl border px-2 pt-3 pb-2.5',
                '@max-2xs:flex-row @max-2xs:justify-between @max-2xs:gap-3 @max-2xs:px-3 @max-2xs:py-2.5',
                isSelected
                  ? 'border-sky-400/80 bg-sky-500/10 shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                  : 'border-white/10 bg-white/5',
              )}
            >
              {/* sits on the card's top border, so it never competes with the name for width */}
              {isSelected && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-sky-500 px-1.5 py-0.5 text-[9px] leading-none font-bold tracking-wider text-white">
                  YOU
                </span>
              )}
              <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap" style={{ color: cfg.color }}>
                <span>{cfg.symbol}</span>
                <span>{cfg.name}</span>
              </div>
              <div className="flex flex-col items-center @max-2xs:items-end">
                <span className="font-mono text-base font-black text-white">{m.toFixed(2)}x</span>
                <span
                  className={cn(
                    'text-[10px] leading-tight font-semibold uppercase',
                    hit ? 'text-emerald-400' : 'text-slate-400',
                  )}
                >
                  {hit ? 'Target Cleared' : 'Bust'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* summary: three columns, or label | value rows on a narrow frame */}
      <div className="mt-4 grid w-full grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-left @max-2xs:grid-cols-1 @max-2xs:gap-1.5">
        {summary.map((s) => (
          <div key={s.label} className="min-w-0 @max-2xs:flex @max-2xs:items-center @max-2xs:justify-between @max-2xs:gap-3">
            <span className="text-[10px] font-bold text-white/40 uppercase">{s.label}</span>
            <p className={cn('font-mono text-xs font-semibold whitespace-nowrap', s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
