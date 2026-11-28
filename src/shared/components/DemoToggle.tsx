import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useDemoStore } from '@shared/store/demoStore';
import { Button } from '@shared/components/ui';
import { formatMoney } from '../utils/format';
import { cn } from '../lib/cn';

const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const DURATION_MS = 600;

/**
 * Reveals/hides content by animating an explicit px size. `auto` can't be
 * transitioned, so the child's natural size is measured and tracked
 * (ResizeObserver) and the wrapper transitions between 0 and that size.
 */
function Reveal({
  open,
  axis,
  className,
  children,
}: {
  open: boolean;
  axis: 'x' | 'both';
  className?: string;
  children: ReactNode;
}) {
  const innerRef = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [animate, setAnimate] = useState(false);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Skip the transition on first paint so an already-open toggle doesn't grow in.
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const props = axis === 'both' ? 'width, height, opacity' : 'width, opacity';

  return (
    <span
      aria-hidden={!open}
      className={cn(
        'block shrink-0 overflow-hidden',
        !open && 'pointer-events-none',
        className,
      )}
      style={{
        width: open ? size.w : 0,
        height: axis === 'both' ? (open ? size.h : 0) : undefined,
        opacity: open ? 1 : 0,
        transition: animate
          ? `${props
              .split(', ')
              .map((p) => `${p} ${DURATION_MS}ms ${EASE}`)
              .join(', ')}`
          : 'none',
      }}
    >
      <span ref={innerRef} className="block w-max whitespace-nowrap">
        {children}
      </span>
    </span>
  );
}

function ResetIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 12a9 9 0 1 0 3.6-7.2" />
      <path d="M3 4v6h6" />
    </svg>
  );
}

/**
 * `compact`: for a crowded header. Below 500px the toggle tightens up and the
 * reset button moves onto the "Demo" line, into the room the balance below
 * already takes, so the header stays one row on a 320px phone even signed in.
 */
export function DemoToggle({ compact = false }: { compact?: boolean } = {}) {
  const enabled = useDemoStore((s) => s.enabled);
  const toggle = useDemoStore((s) => s.toggle);
  const demoBalance = useDemoStore((s) => s.balance);
  const demoEnabled = useDemoStore((s) => s.enabled);
  const resetDemo = useDemoStore((s) => s.reset);

  return (
    <div
      role="switch"
      aria-checked={enabled}
      className={cn(
        'group inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-inherit focus-visible:outline-none disabled:cursor-default',
        'h-11 shrink-0 rounded-lg border border-border bg-secondary px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent',
        compact && 'max-[500px]:px-2.5',
      )}
      aria-label={enabled ? 'Turn demo mode off' : 'Turn demo mode on'}
      title={
        enabled
          ? 'Demo mode ON — play any game without signing in'
          : 'Turn demo mode ON to play any game without signing in'
      }
    >
      <span
        aria-hidden
        className={cn(
          'relative mr-3 flex h-6 w-[2.625rem] shrink-0 items-center rounded-full transition-[background-color,box-shadow] duration-200',
          compact && 'max-[500px]:mr-2',
          enabled ? 'bg-primary' : 'bg-[#2a2e38]',
          // 'group-active:not-disabled:bg-violet-light',
          'group-disabled:bg-muted-foreground',
          'group-focus-visible:ring-2 group-focus-visible:ring-ring',
          '[@media(hover:hover)]:group-hover:not-disabled:shadow-[0_0_0_1px_#fff]',
        )}
        onClick={(e) => {
          if (!e.defaultPrevented) toggle();
        }}
      >
        <span
          className={cn(
            'absolute left-1 size-[18px] rounded-full bg-white transition-transform duration-200',
            enabled ? 'translate-x-[1rem]' : 'translate-x-0',
          )}
        />
      </span>
      <span className="flex flex-col justify-center items-start overflow-hidden">
        <span className="flex items-center gap-1.5">
          <span
            className="leading-[1]"
            style={{
              transition: `font-size ${DURATION_MS}ms ${EASE}`,
              fontSize: demoEnabled ? '0.75rem' : '0.875rem',
            }}
          >
            Demo
          </span>
          {compact && demoEnabled ? (
            <Button
              type="button"
              variant="secondary"
              size="none"
              onClick={resetDemo}
              aria-label="Reset demo balance"
              title="Reset demo balance"
              className="hidden size-6 rounded-md bg-(--sidebar) hover:bg-(--sidebar) max-[500px]:inline-flex"
            >
              <ResetIcon className="h-3 w-3" />
            </Button>
          ) : null}
        </span>
        <Reveal open={demoEnabled} axis="both">
          <span className="block pt-0.5 font-mono text-sm font-bold text-foreground leading-[1]">
            ${formatMoney(demoBalance)}
          </span>
        </Reveal>
      </span>
      {/* Below 500px a compact toggle shows its reset button on the "Demo" line instead. */}
      <Reveal open={demoEnabled} axis="x" className={cn(compact && 'max-[500px]:hidden')}>
        {/* pl-4 = the former gap-3 + ml-1, inside so it collapses with the button */}
        <span className="block pl-4">
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            onClick={resetDemo}
            aria-label="Reset demo balance"
            title="Reset demo balance"
            tabIndex={demoEnabled ? 0 : -1}
            className="rounded-lg inline-flex bg-(--sidebar) hover:bg-(--sidebar)"
          >
            <ResetIcon className="h-3.5 w-3.5" />
          </Button>
        </span>
      </Reveal>
    </div>
  );
}
