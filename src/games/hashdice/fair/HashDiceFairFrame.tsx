import {
  GameHeading,
  GameParagraph,
  cn,
  type FairFrameProps,
} from '../../core';
import { isWin } from '../utils/hashdice';
import type { HashDiceFairResult } from './index';

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="g-glass flex min-w-0 flex-1 flex-col gap-1 rounded-(--g-radius) px-2 py-2 frame-sm:px-3">
      <GameHeading as="span" variant="eyebrow" className="truncate whitespace-nowrap frame-max-sm:text-(length:--g-text-2xs) frame-max-sm:tracking-normal">
        {label}
      </GameHeading>
      <span className="font-(family-name:--g-font-heading) text-(length:--g-text-base) font-bold tabular-nums leading-none text-(--g-fg) frame-sm:text-(length:--g-text-lg)">
        {value}
      </span>
    </div>
  );
}

/** Static verification view of a Hash Dice round */
export function HashDiceFairFrame({ snapshot }: FairFrameProps<HashDiceFairResult>) {
  const { roll, rollFormatted, target, mode, hash } = snapshot.result;
  const won = isWin(roll, target, mode);
  const isOver = mode === 'over';
  const targetPct = (target / 100000) * 100;
  const rollPct = (roll / 100000) * 100;

  const loseZone = isOver ? { left: '0%', width: `${targetPct}%` } : { left: `${targetPct}%`, width: `${100 - targetPct}%` };
  const winZone = isOver ? { left: `${targetPct}%`, width: `${100 - targetPct}%` } : { left: '0%', width: `${targetPct}%` };

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center">
      {/* 5 digit display */}
      <div className="flex items-center gap-2">
        {rollFormatted.split('').map((digit, i) => (
          <div
            key={i}
            className={cn(
              'flex h-16 w-12 items-center justify-center rounded-lg border text-3xl font-black font-mono shadow-lg',
              won
                ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-400 shadow-emerald-500/20'
                : 'border-red-500/50 bg-red-950/40 text-red-400 shadow-red-500/20'
            )}
          >
            {digit}
          </div>
        ))}
      </div>

      <GameParagraph variant="hint" className="mt-3">
        {won ? 'Cleared' : 'Missed'} {isOver ? 'High (>)' : 'Low (<)'} {target.toLocaleString()}
      </GameParagraph>

      {/* Cryptographic hash readout */}
      {hash && (
        <div className="mt-3 w-full rounded-md border border-white/10 bg-black/40 px-3 py-1.5 text-center font-mono text-2xs text-white/70">
          <span className="text-white/40 mr-1.5">SHA-256:</span>
          <span className="break-all">{hash}</span>
        </div>
      )}

      {/* Slider track visualization */}
      <div className="relative mt-8 w-full px-3 pb-6">
        <div className="relative h-5 rounded-full bg-(--g-input) overflow-hidden">
          <div className="absolute top-0 h-full bg-red-500/40" style={loseZone} />
          <div className="absolute top-0 h-full bg-emerald-500/80" style={winZone} />
        </div>

        {/* Target marker */}
        <div
          className="absolute top-2.5 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `calc(12px + (100% - 24px) * ${targetPct / 100})` }}
        >
          <div className="h-7 w-1.5 rounded-full bg-white shadow-md" />
        </div>

        {/* Rolled number indicator */}
        <div
          className="absolute top-2.5 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `calc(12px + (100% - 24px) * ${rollPct / 100})` }}
        >
          <div
            className={cn(
              'flex items-center justify-center px-1.5 py-0.5 rounded text-2xs font-mono font-bold text-white shadow-lg -translate-y-6',
              won ? 'bg-emerald-600' : 'bg-red-600'
            )}
          >
            {rollFormatted}
          </div>
        </div>
      </div>

      <div className="mt-4 flex w-full gap-2">
        <Readout label="Target" value={`${isOver ? '>' : '<'} ${target.toLocaleString()}`} />
        <Readout label="Rolled" value={rollFormatted} />
        <Readout label="Outcome" value={won ? 'WIN' : 'BUST'} />
      </div>
    </div>
  );
}
