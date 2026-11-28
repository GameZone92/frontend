import { useState } from 'react';
import { Award, Flame } from 'lucide-react';
import { formatMoney, formatMultiplier, cn, type FairFrameProps } from '../../core';
import type { MolesFairResult } from './index';
import {
  HoleSvg,
  MoleCharacter,
  MoleHoleClipDefs,
  HammerMallet,
  MiniMapBadge,
} from '../components/MoleGraphics';
import '../skin.css';

const HOLE_POSITIONS = [
  'col-start-2 row-start-1',
  'col-start-4 row-start-1',
  'col-start-1 row-start-2',
  'col-start-3 row-start-2',
  'col-start-5 row-start-2',
  'col-start-2 row-start-3',
  'col-start-4 row-start-3',
];

function Readout({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'danger' | 'success';
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-0.5">
      <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-(--muted-foreground)">
        {label}
      </span>
      <span
        className={cn(
          'text-base font-bold tabular-nums',
          tone === 'danger'
            ? 'text-rose-400'
            : tone === 'success'
              ? 'text-emerald-400'
              : 'text-(--foreground)',
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function MolesFairFrame({ snapshot }: FairFrameProps<MolesFairResult>) {
  const result = snapshot.result;
  const steps = result.steps && result.steps.length > 0 ? result.steps : null;
  const waves = result.waves && result.waves.length > 0 ? result.waves : null;

  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(
    steps ? Math.max(0, steps.length - 1) : 0,
  );

  const activeStep = steps ? steps[selectedStepIdx] : null;
  const currentHoles: number[] = activeStep
    ? activeStep.moleHoles
    : (waves && waves[selectedStepIdx]) || result.moleHoles || [];

  const pickedHole = activeStep ? activeStep.pickedHole : result.pickedHole;
  const isWon = snapshot.outcome === 'win';
  const isHit = currentHoles.includes(pickedHole);
  const moleCount = result.moleCount || (currentHoles.length > 0 ? currentHoles.length : 4);
  const finalMultiplier = isWon ? Number(snapshot.multiplier ?? 1) : 0;
  const payout = isWon ? Number(snapshot.payout ?? 0) : 0;
  const streak = result.streak || (isWon ? (steps ? steps.length : 1) : 0);

  return (
    <div
      data-game="moles"
      className="g-moles-fair-root relative flex w-full max-w-[420px] flex-col items-center select-none py-1"
    >
      <MoleHoleClipDefs />

      {/* Top Outcome Pill */}
      <div className="mb-2 flex items-center gap-2">
        {isWon ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
            <Award className="size-3.5" />
            <span>CASHED OUT SAFELY</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.25)]">
            <Flame className="size-3.5" />
            <span>MISSED ON EMPTY HOLE</span>
          </div>
        )}
      </div>

      {/* Recessed Platform Board Tray matching Mines & Tower */}
      <div className="g-moles-tray w-full max-w-[340px] p-3 frame-sm:p-4 my-2 flex items-center justify-center">
        <div className="g-moles-board-container relative w-full max-w-[280px]">
          <div className="g-moles-board">
            {Array.from({ length: 7 }, (_, holeIdx) => {
              const hasMole = currentHoles.includes(holeIdx);
              const isPicked = pickedHole === holeIdx;
              const isHitHole = isPicked && hasMole;

              return (
                <div
                  key={holeIdx}
                  className={cn(
                    'g-moles-hole relative',
                    HOLE_POSITIONS[holeIdx],
                    isPicked && 'is-picked',
                  )}
                >
                  <HoleSvg />

                  {hasMole && (
                    <div className="g-moles-mole-clip pointer-events-none">
                      <div className="g-moles-mole-positioner">
                        <MoleCharacter
                          isHit={isHitHole}
                          isIdle={!isPicked}
                          className={cn(
                            isHitHole && 'is-hit',
                            !isPicked && 'is-idle',
                          )}
                        />
                      </div>
                    </div>
                  )}

                  {isPicked && (
                    <HammerMallet
                      className={cn(hasMole ? 'is-hit-result' : 'is-miss-result')}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MiniMap Badges for Multi-step Rounds */}
      {steps && steps.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 py-1.5 max-w-[320px]">
          {steps.map((st: any, idx: number) => (
            <button
              key={st.step || idx}
              type="button"
              onClick={() => setSelectedStepIdx(idx)}
              className={cn(
                'cursor-pointer transition-all rounded-full p-0.5 border-0 bg-transparent',
                idx === selectedStepIdx
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-black/50 scale-105'
                  : 'opacity-60 hover:opacity-100',
              )}
              title={`Hit ${st.step || idx + 1}: ${st.outcome === 'win' ? 'Safe' : 'Miss'}`}
            >
              <MiniMapBadge
                pickedHole={st.pickedHole}
                outcome={st.outcome}
                moleHoles={st.moleHoles}
                isDimmed={!isWon && st.outcome === 'win'}
                isCashedOut={isWon}
              />
            </button>
          ))}
        </div>
      )}

      {/* Stat Strip matching Mines/Tower platform design */}
      <div className="g-glass g-moles-strip flex w-full items-stretch justify-between rounded-xl px-4 py-2 border border-(--border) bg-(--card)/60 my-2">
        <Readout label="Moles" value={`${moleCount}/7`} />
        <span aria-hidden className="mx-3 w-px self-stretch bg-(--foreground)/10" />
        <Readout label="Hits" value={`${streak}/9`} />
        <span aria-hidden className="mx-3 w-px self-stretch bg-(--foreground)/10" />
        <Readout
          label="Multiplier"
          value={isWon ? formatMultiplier(finalMultiplier) : '0.00x'}
          tone={isWon ? undefined : 'danger'}
        />
        <span aria-hidden className="mx-3 w-px self-stretch bg-(--foreground)/10" />
        <Readout
          label="Payout"
          value={`$${formatMoney(payout)}`}
          tone={isWon ? 'success' : undefined}
        />
      </div>

      {/* Active Hit Pick Indicator */}
      <div className="flex w-full items-center justify-between px-2 pt-1 text-2xs text-(--muted-foreground)">
        <span className="flex items-center gap-1.5">
          <span>Active View:</span>
          <strong className="text-(--foreground)">
            Hit {activeStep ? activeStep.step : selectedStepIdx + 1}
          </strong>
          <span>(Hole #{pickedHole + 1})</span>
        </span>
        <span
          className={cn(
            'font-bold uppercase tracking-wide text-2xs',
            isHit ? 'text-emerald-400' : 'text-rose-400',
          )}
        >
          {isHit ? '✓ Safe Mole' : '✕ Empty Hole'}
        </span>
      </div>
    </div>
  );
}

export default MolesFairFrame;
