import { useEffect, useRef } from 'react';
import { StageResultToast, StageStatus, formatMoney, formatMultiplier } from '../../core';
import { useCrashStore } from '../store/crashStore';
import { MultiplierChart } from './MultiplierChart';
import { MultiplierDisplay } from './MultiplierDisplay';

const BURST_PALETTE = {
  green: ['var(--g-success)', 'var(--g-info)', 'var(--g-violet)'],
  gold: ['var(--g-gold)', 'var(--g-gold)', 'var(--g-pink)'],
  red: ['var(--g-danger)', 'var(--g-pink)', 'var(--g-gold)'],
} as const;

function burst(host: HTMLElement, color: 'green' | 'red' | 'gold') {
  const palette = BURST_PALETTE[color];
  const N = 28;
  for (let i = 0; i < N; i += 1) {
    const dot = document.createElement('span');
    const angle = (Math.PI * 2 * i) / N + Math.random() * 0.4;
    const dist = 80 + Math.random() * 220;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const size = 4 + Math.random() * 6;
    const c = palette[Math.floor(Math.random() * palette.length)] ?? 'var(--g-fg)';
    dot.style.cssText = `
      position:absolute; left:50%; top:50%;
      width:${size}px; height:${size}px;
      border-radius:50%;
      background:radial-gradient(circle at 30% 30%, color-mix(in oklab, ${c} calc(100% - 65% * var(--g-gloss)), white), ${c} 55%, color-mix(in oklab, ${c} calc(100% - 40% * var(--g-light)), black));
      box-shadow:0 calc(2px * var(--g-edge-scale)) 0 color-mix(in oklab, ${c} 45%, black), 0 0 0 var(--g-outline-w-sm) var(--g-outline-c);
      transform:translate(-50%,-50%);
      pointer-events:none; z-index:30;
      transition:transform 900ms cubic-bezier(.18,.84,.31,1), opacity 900ms ease-out;
      will-change:transform,opacity;
      opacity:1;
    `;
    host.appendChild(dot);
    requestAnimationFrame(() => {
      dot.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.4)`;
      dot.style.opacity = '0';
    });
    window.setTimeout(() => dot.remove(), 950);
  }
}

/** IDLE / COUNTDOWN / IN FLIGHT / CASHED / CRASHED pill for the stage header. */
export function CrashStatus() {
  const status = useCrashStore((s) => s.status);
  const cashed = useCrashStore((s) => s.cashedOutAt != null);
  if (status === 'countdown') {
    return (
      <StageStatus tone="info" live>
        Countdown
      </StageStatus>
    );
  }
  if (status === 'crashed') return <StageStatus tone="loss">Crashed</StageStatus>;
  if (status === 'running') {
    return cashed ? (
      <StageStatus tone="gold">Cashed</StageStatus>
    ) : (
      <StageStatus tone="win" live>
        In flight
      </StageStatus>
    );
  }
  return <StageStatus>Idle</StageStatus>;
}

export function CrashStage() {
  const status = useCrashStore((s) => s.status);
  const lastResult = useCrashStore((s) => s.lastResult);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let prevStatus = useCrashStore.getState().status;
    let prevCashed = useCrashStore.getState().cashedOutAt;
    const unsub = useCrashStore.subscribe((s) => {
      const host = hostRef.current;
      if (!host) {
        prevStatus = s.status;
        prevCashed = s.cashedOutAt;
        return;
      }
      if (prevCashed == null && s.cashedOutAt != null) burst(host, 'gold');
      if (prevStatus !== 'crashed' && s.status === 'crashed')
        burst(host, 'red');
      prevStatus = s.status;
      prevCashed = s.cashedOutAt;
    });
    return () => unsub();
  }, []);

  const isWin = lastResult?.kind === 'win';

  return (
    <div
      ref={hostRef}
      className="relative min-h-75 w-full flex-1 self-stretch overflow-hidden frame-sm:min-h-95"
    >
      <MultiplierChart />
      <MultiplierDisplay />

      <StageResultToast
        show={!!lastResult && (status === 'crashed' || status === 'running')}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.amount}`}
        tone={isWin ? 'gold' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={lastResult ? `@ ${formatMultiplier(lastResult.multiplier)}` : undefined}
      />
    </div>
  );
}
