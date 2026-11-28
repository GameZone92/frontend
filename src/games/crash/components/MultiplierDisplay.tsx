import { useEffect, useRef } from 'react';
import { GameHeading, GameParagraph, formatMultiplier, subscribeGameSkin } from '../../core';
import { useCrashStore } from '../store/crashStore';
import { multiplierColor } from '../utils/multiplierColor';

const COLORS = {
  running: 'var(--g-success)',
  cashed: 'var(--g-gold)',
  crashed: 'var(--g-danger)',
  countdown: 'var(--g-fg)',
  idle: 'color-mix(in oklch, var(--g-fg) 55%, transparent)',
};

type DisplayState = keyof typeof COLORS;

/**
 * The stage font has no tabular digits (`tabular-nums` is a no-op), so the live
 * number would jitter as digits of different widths swap. Instead every digit
 * sits in a cell as wide as the widest digit of the font in use (`--digit-w`,
 * measured from the element itself, so a skin that changes the font still works).
 */
const DIGITS = '0123456789';

function measureDigitWidth(el: HTMLElement): void {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
  el.appendChild(probe);
  let widest = 0;
  for (const d of DIGITS) {
    probe.textContent = d;
    widest = Math.max(widest, probe.getBoundingClientRect().width);
  }
  el.removeChild(probe);
  if (widest > 0) el.style.setProperty('--digit-w', `${widest}px`);
}

/** Writes `text` as one cell per character, touching the DOM only where it changed. */
function setCells(el: HTMLElement, text: string): void {
  if (el.dataset.text === text) return;
  el.dataset.text = text;
  if (el.childElementCount !== text.length) {
    el.textContent = '';
    for (let i = 0; i < text.length; i++) el.appendChild(document.createElement('span'));
  }
  Array.from(el.children).forEach((cell, i) => {
    const ch = text[i] ?? '';
    if (cell.textContent !== ch) cell.textContent = ch;
    (cell as HTMLElement).style.cssText = DIGITS.includes(ch)
      ? 'display:inline-block;width:var(--digit-w,0.62em);text-align:center'
      : '';
  });
  el.setAttribute('aria-label', text);
}

export function MultiplierDisplay() {
  const numberRef = useRef<HTMLHeadingElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);

  // Re-measure the digit cell when the font or its size can have changed: web
  // fonts loading, a breakpoint (the container resizes), or a skin switch.
  useEffect(() => {
    const measure = () => {
      if (numberRef.current) measureDigitWidth(numberRef.current);
    };
    measure();
    void document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    const unsubscribeSkin = subscribeGameSkin(measure);
    return () => {
      ro.disconnect();
      unsubscribeSkin();
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let lastState: DisplayState | null = null;

    const tick = () => {
      const s = useCrashStore.getState();
      const num = numberRef.current;
      const container = containerRef.current;
      const subtitle = subtitleRef.current;
      if (num && container && subtitle) {
        let nextState: DisplayState;
        if (s.status === 'countdown' && s.countdownEndsAt != null) {
          const remain = Math.max(0, s.countdownEndsAt - Date.now());
          const secs = Math.floor(remain / 1000);
          const cents = Math.floor((remain % 1000) / 10);
          setCells(num, `${secs}.${String(cents).padStart(2, '0')}s`);
          subtitle.textContent = 'Next round starting in';
          nextState = 'countdown';
        } else if (s.status === 'crashed') {
          setCells(num, formatMultiplier(s.multiplier));
          subtitle.textContent = 'Round ended at';
          nextState = 'crashed';
        } else if (s.status === 'running') {
          setCells(num, formatMultiplier(s.multiplier));
          if (s.cashedOutAt != null) {
            subtitle.textContent = `Cashed @ ${formatMultiplier(s.cashedOutAt)} — riding free`;
            nextState = 'cashed';
          } else {
            subtitle.textContent = 'Live multiplier';
            nextState = 'running';
          }
        } else {
          setCells(num, '1.00x');
          subtitle.textContent = 'Awaiting next round';
          nextState = 'idle';
        }

        if (nextState === 'running') num.style.color = multiplierColor(s.multiplier);
        if (nextState !== lastState) {
          if (nextState !== 'running') num.style.color = COLORS[nextState];
          if (nextState === 'crashed') {
            container.classList.add('g-anim-shake');
          } else {
            container.classList.remove('g-anim-shake');
          }
          lastState = nextState;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-5 flex flex-col items-center justify-center pb-16"
    >
      <GameHeading
        ref={numberRef}
        as="span"
        variant="stage-value"
        className="g-extrude text-(length:--g-text-5xl) [line-height:var(--tw-leading,var(--g-lh-5xl))] frame-sm:text-(length:--g-text-8xl) frame-sm:[line-height:var(--tw-leading,var(--g-lh-8xl))] frame-md:text-(length:--g-text-9xl) frame-md:[line-height:var(--tw-leading,var(--g-lh-9xl))]"
      />
      <GameParagraph ref={subtitleRef} variant="hint" className="mt-6">
        Place your bet
      </GameParagraph>
    </div>
  );
}
