import { StageResultToast, StageStatus, cn, formatMoney, formatMultiplier, useGameBalance } from '../../core';
import { useSpinSound } from '../hooks/useSound';
import { useColorOrbitStore } from '../store/colorOrbitStore';
import type { ColorOrbitResult } from '../types';
import { COLORS, COLOR_LABEL, MULTIPLIER } from '../utils/colorOrbit';
import { BeadDot, OrbitRing } from './OrbitRing';

const RESULT_LABEL: Record<ColorOrbitResult['kind'], string> = {
  win: 'You won',
  loss: 'You lost',
  push: 'Stake back',
};

/** What a round made or lost, signed. */
const signedMoney = (net: number) => `${net > 0 ? '+' : net < 0 ? '−' : '±'}$${formatMoney(Math.abs(net))}`;

/** Top-left of the stage: ready, the spin, then how the round came out. */
export function ColorOrbitStatus() {
  const status = useColorOrbitStore((s) => s.status);
  const lastResult = useColorOrbitStore((s) => s.lastResult);

  if (status === 'spinning') {
    return (
      <StageStatus tone="info" live>
        Spinning…
      </StageStatus>
    );
  }
  if (lastResult?.kind === 'push') return <StageStatus>Stake Back</StageStatus>;
  if (lastResult) {
    return (
      <StageStatus tone={lastResult.kind === 'win' ? 'win' : 'loss'}>
        {lastResult.kind === 'win' ? 'Win' : 'Loss'} {formatMultiplier(lastResult.payout / lastResult.totalStake)}
      </StageStatus>
    );
  }
  return <StageStatus>Ready to Spin</StageStatus>;
}

/**
 * The popup when a round comes out, until the next bet or a stake changes: what
 * the round paid, stake included, or the stake lost when nothing paid. It's
 * keyed by spin, as a toast stays collapsed on phones when its key repeats.
 */
function ResultPopup() {
  const status = useColorOrbitStore((s) => s.status);
  const spinId = useColorOrbitStore((s) => s.spinId);
  const lastResult = useColorOrbitStore((s) => s.lastResult);

  const paid = !!lastResult && lastResult.payout > 0;
  // Only the stake on the landed color pays, so a round can pay and still return less than went in.
  const partial = paid && lastResult.kind === 'loss';

  return (
    <StageResultToast
      show={status === 'idle' && !!lastResult}
      resultKey={String(spinId)}
      tone={partial ? 'push' : (lastResult?.kind ?? 'push')}
      label={partial ? 'Returned' : lastResult ? RESULT_LABEL[lastResult.kind] : ''}
      value={
        lastResult
          ? paid
            ? `+$${formatMoney(lastResult.payout)}`
            : `−$${formatMoney(lastResult.totalStake)}`
          : ''
      }
      detail={
        lastResult
          ? `${COLOR_LABEL[lastResult.color]} · ${formatMultiplier(paid ? MULTIPLIER[lastResult.color] : 0)}`
          : undefined
      }
    />
  );
}

/** The middle of the ring: what to do, what's in play, then how the round came out. */
function Hub() {
  const status = useColorOrbitStore((s) => s.status);
  const totalStake = useColorOrbitStore((s) => s.totalStake);
  const lastResult = useColorOrbitStore((s) => s.lastResult);
  const balance = useGameBalance();

  const shown = status === 'idle' ? lastResult : null;
  const net = shown ? shown.payout - shown.totalStake : 0;

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-[26%] text-center"
    >
      {shown ? (
        <>
          <span className="flex items-center gap-1.5 text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
            <BeadDot color={shown.color} />
            {COLOR_LABEL[shown.color]} · {MULTIPLIER[shown.color]}×
          </span>
          <span
            className={cn(
              'font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold tabular-nums [line-height:var(--tw-leading,var(--g-lh-xl))]',
              net > 0 ? 'text-(--g-success)' : net < 0 ? 'text-(--g-danger)' : 'text-(--g-fg)',
            )}
          >
            {signedMoney(net)}
          </span>
          <span className="text-(length:--g-text-2xs) text-(--g-muted) leading-none">
            {shown.payout > 0 ? `$${formatMoney(shown.payout)} returned` : 'No stake on this color'}
          </span>
        </>
      ) : totalStake > 0 || status !== 'idle' ? (
        <>
          <span className="font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold text-(--g-fg) tabular-nums [line-height:var(--tw-leading,var(--g-lh-xl))]">
            ${formatMoney(totalStake)}
          </span>
          <span className="text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
            {status === 'idle' ? 'CHOOSE COLORS' : 'IN ORBIT…'}
          </span>
        </>
      ) : (
        <>
          <span className="flex items-center gap-1 rounded-(--g-radius) bg-(--g-surface-3) px-3 py-1.5 text-(length:--g-text-sm) font-bold text-(--g-success) tabular-nums [line-height:var(--tw-leading,var(--g-lh-sm))]">
            ${formatMoney(balance)} <span aria-hidden>◉</span>
          </span>
          <span className="mt-1 text-(length:--g-text-xs) font-semibold text-(--g-muted) [line-height:var(--tw-leading,var(--g-lh-xs))]">
            CHOOSE COLORS
          </span>
        </>
      )}
    </div>
  );
}

/** The ring with its pointer and hub, the four colors under it. */
export function ColorOrbitStage() {
  const bead = useColorOrbitStore((s) => s.bead);
  const spinId = useColorOrbitStore((s) => s.spinId);

  useSpinSound(spinId);

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-3 py-1">
    
      <ResultPopup />
      <div className="relative aspect-square w-full max-w-[min(380px,82vw)] frame-sm:max-w-[416px] mt-auto">
        <OrbitRing bead={bead} spinId={spinId} />
        <Hub />
      </div>

        <div className="grid w-full max-w-[408px] grid-cols-4 gap-2 mt-auto">
        {[
          ['blue', '1.97x'],
          ['pink', '2.96x'],
          ['gold', '5.93x'],
          ['pearl', '98x'],
        ].map(([color, multiplier]) => (
          <div key={color} className="flex items-center justify-center gap-1.5 rounded-(--g-radius) bg-(--g-surface-2) px-2 py-2 text-(length:--g-text-xs) font-bold text-(--g-fg) tabular-nums [line-height:var(--tw-leading,var(--g-lh-xs))]">
            <BeadDot color={color as (typeof COLORS)[number]} />
            {multiplier}
          </div>
        ))}
      </div>


    </div>
  );
}
