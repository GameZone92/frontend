import type { CSSProperties } from 'react';
import { StageResultToast, StageStatus, cn, formatMoney, formatMultiplier } from '../../core';
import { useDartsStore } from '../store/dartsStore';
import type { DartsThrow } from '../types';
import { DARTS_RINGS } from '../utils/darts';
import { boardPercent, ringColor, ringInk } from '../utils/board';
import { DartMarker, DartSide, Dartboard } from './Dartboard';

export function DartsStatus() {
  const status = useDartsStore((s) => s.status);
  const lastResult = useDartsStore((s) => s.lastResult);

  if (status === 'throwing') {
    return (
      <StageStatus tone="info" live>
        Throwing…
      </StageStatus>
    );
  }
  if (lastResult) {
    return (
      <StageStatus tone={lastResult.kind === 'win' ? 'win' : 'loss'}>
        {lastResult.ring === 0 ? 'Bullseye' : 'Hit'} {formatMultiplier(lastResult.multiplier)}
      </StageStatus>
    );
  }
  return <StageStatus>Ready to Throw</StageStatus>;
}

/**
 * One throw: the dart aims at the spot (tip on it), pulls back and is thrown;
 * on impact the marker drops in with a puff, its centre in the ring's colour.
 */
function Dart({ dart, isThrowing }: { dart: DartsThrow; isThrowing: boolean }) {
  const position = boardPercent(dart.x, dart.y);
  if (isThrowing) {
    return (
      <div className="g-darts-aim" style={position}>
        <DartSide className="g-darts-dart-svg" />
      </div>
    );
  }
  return (
    <>
      <span className="g-darts-impact" style={position} />
      <div className="g-darts-dart" style={position}>
        <DartMarker
          className="g-darts-dart-svg"
          hitColor={ringColor(dart.risk, dart.ring)}
        />
      </div>
    </>
  );
}

export function DartsStage() {
  const risk = useDartsStore((s) => s.risk);
  const status = useDartsStore((s) => s.status);
  const current = useDartsStore((s) => s.current);
  const lastResult = useDartsStore((s) => s.lastResult);

  const isThrowing = status === 'throwing';
  // Flash the ring's tile once the dart has hit, not mid-flight.
  const landedRing = current && !isThrowing ? current.ring : null;

  return (
    <div className="g-darts-stage-layout">
      <StageResultToast
        show={!!lastResult && !isThrowing}
        resultKey={`darts-${lastResult?.roundId}`}
        tone={!lastResult ? 'loss' : lastResult.kind === 'loss' ? 'loss' : lastResult.ring === 0 ? 'gold' : 'win'}
        label={lastResult?.ring === 0 ? 'Bullseye!' : lastResult?.kind === 'win' ? 'You won' : 'You lost'}
        value={
          lastResult?.kind === 'win'
            ? `+$${formatMoney(lastResult.amount)}`
            : `−$${formatMoney(lastResult?.amount ?? 0)}`
        }
        detail={formatMultiplier(lastResult?.multiplier ?? 0)}
      />

      <div className="g-darts-board">
        <Dartboard risk={risk} />
        {current ? (
          <Dart key={`${current.id}-${isThrowing}`} dart={current} isThrowing={isThrowing} />
        ) : null}
      </div>

      {/* Ring legend, lowest payout to bullseye; the ring just hit flashes its colour */}
      <div className="g-darts-legend" aria-label="Board multipliers">
        {DARTS_RINGS[risk]
          .map((ring, i) => (
            <div
              key={`${risk}-${i}`}
              className={cn('g-darts-chip', landedRing === i && 'is-hit')}
              style={
                {
                  '--g-darts-chip-color': ringColor(risk, i),
                  '--g-darts-chip-ink': ringInk(risk, i),
                } as CSSProperties
              }
              title={`${+(ring.chance * 100).toFixed(1)}% chance`}
            >
              <span className="g-darts-chip-mult">{ring.multiplier}×</span>
              <span className="g-darts-chip-bar" />
            </div>
          ))
          .reverse()}
      </div>
    </div>
  );
}
