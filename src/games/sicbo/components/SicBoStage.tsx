import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AuthPromptHost, GameButton, cn, formatMoney, useGameAuthed } from '../../core';
import { BET_MS, URGENT_S, useSicBoStore } from '../store/sicboStore';
import type { SicBoBetKey, SicBoFace } from '../types';
import { compactMoney } from '../utils/format';
import {
  COMBOS,
  FACES,
  PAYS,
  TOTALS,
  betLabel,
  betMultiplier,
  betOf,
  diceLabel,
  rollLabel,
  sizeOf,
  totalOf,
} from '../utils/sicbo';
import { DiceRow, DieFace } from './DieFace';
import { SicBoShaker, Tally } from './SicBoShaker';
import './sicbo.css';

/** Results shown in the stage header (phones show fewer, see the CSS). */
const RECENT = 6;
/** Rolls listed under the header's button. */
const ROLL_LIST = 12;

const SMALL = 'var(--g-sicbo-small, #22C55E)';
const BIG = 'var(--g-sicbo-big, #F0284A)';
const NEUTRAL = 'var(--g-accent)';

/** Places a stake on a spot (or asks the player to sign in first). */
const PlaceContext = createContext<(key: SicBoBetKey) => void>(() => {});

/** Seconds left, to the tenth, in the betting window ending at `endsAt` (ms epoch), ticking while it runs. */
function useTimeLeft(endsAt: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const t = window.setInterval(tick, 100);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [endsAt]);
  if (endsAt === null) return 0;
  // `now` can be stale for a tick when a new window opens: cap at the window's length.
  return Math.min(BET_MS / 1000, Math.max(0, Math.ceil((endsAt - now) / 100) / 10));
}

/** Two people, for the other players' badge on a spot. */
function PeopleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-2.5 shrink-0" fill="currentColor">
      <circle cx="5.5" cy="5" r="2.6" />
      <path d="M0.8 13.6c0-2.7 2.1-4.6 4.7-4.6s4.7 1.9 4.7 4.6z" />
      <circle cx="11.4" cy="5.6" r="2.1" opacity="0.75" />
      <path d="M11.2 13.6c0-1.6-.6-3-1.6-3.9.5-.2 1-.3 1.6-.3 2.2 0 3.9 1.6 3.9 4.2z" opacity="0.75" />
    </svg>
  );
}

/** Top-left of the stage: the latest totals, small in green, big in red, a triple in gold. */
export function SicBoRecent() {
  const road = useSicBoStore((s) => s.road);
  if (road.length === 0) return null;
  return (
    <ul className="flex items-center gap-1 frame-sm:gap-1.5" aria-label="Recent results">
      {road.slice(0, RECENT).map((r, i) => (
        <li
          key={r.id}
          title={`${diceLabel(r.dice)} — ${rollLabel(r.dice)}`}
          className={cn('sb-recent', `is-${sizeOf(r.dice)}`, i >= 4 && 'frame-max-sm:hidden')}
        >
          {totalOf(r.dice)}
        </li>
      ))}
    </ul>
  );
}

/** Top-right of the stage: a button that lists the latest rolls, with how the last 40 split between small, big and triple. */
export function SicBoRolls() {
  const road = useSicBoStore((s) => s.road);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const split = useMemo(() => {
    const count = (size: ReturnType<typeof sizeOf>) => road.filter((r) => sizeOf(r.dice) === size).length;
    const pct = (n: number) => (road.length > 0 ? Math.round((n / road.length) * 100) : 0);
    return [
      { size: 'small', label: 'Small', share: pct(count('small')) },
      { size: 'big', label: 'Big', share: pct(count('big')) },
      { size: 'triple', label: 'Triple', share: pct(count('triple')) },
    ] as const;
  }, [road]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const recent = road.slice(0, ROLL_LIST);

  return (
    <div ref={rootRef} className="relative">
      <GameButton
        variant="plain"
        size="none"
        aria-label="Recent rolls"
        aria-expanded={open}
        title="Recent rolls"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-(--g-radius) text-(--g-muted) transition-colors hover:text-(--g-fg)',
          open ? 'bg-(--g-surface-3) text-(--g-fg)' : 'bg-(--g-bg)/45',
        )}
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="currentColor">
          {[2.5, 8, 13.5].flatMap((y) => [2.5, 8, 13.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.500" />))}
        </svg>
      </GameButton>
      {open ? (
        <div className="absolute top-full right-0 z-30 mt-1.5 w-64 max-w-[calc(100vw-2rem)] rounded-(--g-radius) border border-(--g-border) bg-(--g-surface) p-2 g-elev-2">
          {recent.length === 0 ? (
            <p className="px-1 py-1 text-(length:--g-text-2xs) font-semibold text-(--g-muted)">No rolls yet.</p>
          ) : (
            <>
              <div className="mb-2 grid grid-cols-3 gap-1">
                {split.map(({ size, label, share }) => (
                  <span key={size} className={cn('sb-split', `is-${size}`)}>
                    <span>{label}</span>
                    <span className="font-bold text-(--g-fg)">{share}%</span>
                  </span>
                ))}
              </div>
              <p className="px-1 pb-1.5 text-(length:--g-text-2xs) font-semibold text-(--g-muted)">
                Last {recent.length} rolls · split over {road.length}
              </p>
              <ul className="grid gap-1">
                {recent.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-2 rounded-[calc(var(--g-radius)*0.6)] bg-(--g-surface-2) px-2 py-1"
                  >
                    <DiceRow dice={r.dice} size={20} />
                    <span className={cn('sb-recent', `is-${sizeOf(r.dice)}`)}>{totalOf(r.dice)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

/**
 * One spot on the board: a click stakes the amount, a click on its chip takes
 * that much back off, a right-click all of it. The badge on its top edge is
 * what the other players have on it.
 */
function Spot({
  betKey,
  tint = NEUTRAL,
  main,
  className,
  children,
}: {
  betKey: SicBoBetKey;
  /** The color of its glow (or its fill, for the main bets). */
  tint?: string;
  /** One of the five big bets along the bottom. */
  main?: 'strong' | 'soft' | 'neutral';
  className?: string;
  children: ReactNode;
}) {
  const onPlace = useContext(PlaceContext);
  const stake = useSicBoStore((s) => s.bets[betKey] ?? 0);
  // Only spots with a chip follow the amount, so changing it doesn't redraw the whole board.
  const amount = useSicBoStore((s) => (s.bets[betKey] ? s.amount : 0));
  const pool = useSicBoStore((s) => s.tableTotals[betKey] ?? 0);
  const phase = useSicBoStore((s) => s.phase);
  const dice = useSicBoStore((s) => s.dice);
  const reduceBet = useSicBoStore((s) => s.reduceBet);
  const removeBet = useSicBoStore((s) => s.removeBet);

  const bet = betOf(betKey);
  const label = betLabel(bet);
  const open = phase === 'betting';
  const mult = phase === 'result' ? betMultiplier(bet, dice) : null;
  const paying = mult !== null && mult > 0;
  const chipLabel = open
    ? `Take $${formatMoney(amount > 0 ? Math.min(amount, stake) : stake)} off ${label}`
    : `$${formatMoney(stake)} on ${label}`;
  const clearStake = (e: MouseEvent) => {
    e.preventDefault();
    removeBet(betKey);
  };

  return (
    <div className={cn('sb-spot', mult === 0 && 'is-lost', className)}>
      <GameButton
        variant="plain"
        size="none"
        title={label}
        aria-label={`${label}${stake > 0 ? `, staked $${formatMoney(stake)}` : ''}`}
        aria-disabled={!open}
        onClick={() => open && onPlace(betKey)}
        onContextMenu={clearStake}
        style={{ '--c1': tint } as CSSProperties}
        className={cn(
          'sb-cell size-full whitespace-normal',
          main && `sb-main is-${main}`,
          stake > 0 && !paying && 'is-staked',
          paying && 'is-paying',
        )}
      >
        {children}
      </GameButton>

      {pool > 0 ? (
        <motion.span
          key={pool}
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 600, damping: 20 }}
          className="sb-pool"
          title={`Other players: $${formatMoney(pool)} on ${label}`}
        >
          <PeopleIcon />
          {compactMoney(pool)}
        </motion.span>
      ) : null}

      {stake > 0 ? (
        <GameButton
          variant="plain"
          size="none"
          title={chipLabel}
          aria-label={chipLabel}
          aria-disabled={!open}
          onClick={() => open && reduceBet(betKey)}
          onContextMenu={clearStake}
          className="sb-chip-button"
        >
          {/* Keyed here, not on the button, so the button keeps its focus as the value changes. */}
          <motion.span
            key={stake}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className={cn('sb-chip', paying && 'is-paying')}
          >
            {paying ? `+${compactMoney(stake * mult)}` : compactMoney(stake)}
          </motion.span>
        </GameButton>
      ) : null}
    </div>
  );
}

/** A panel of spots, with what it backs and what it pays on top. */
function Group({
  label,
  pays,
  className,
  children,
}: {
  label: ReactNode;
  pays?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn('sb-group', className)}>
      <header className="sb-group-head">
        <span className="min-w-0 truncate">{label}</span>
        {pays ? <span className="sb-pays">{pays}</span> : null}
      </header>
      {children}
    </section>
  );
}

/** One die over two, for a triple. */
const TripleArt = ({ face }: { face: SicBoFace }) => (
  <span className="grid grid-cols-2 place-items-center gap-0.5">
    <DieFace value={face} className="col-span-2 size-4.5 frame-md:size-5" />
    <DieFace value={face} className="size-4.5 frame-md:size-5" />
    <DieFace value={face} className="size-4.5 frame-md:size-5" />
  </span>
);

/** Triples and doubles of three faces, either side of the shaker. */
function SideGroups({ faces, className }: { faces: SicBoFace[]; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Group label="Triple" pays={`1:${PAYS.triple}`}>
        <div className="grid grid-cols-3 gap-1">
          {faces.map((face) => (
            <Spot key={face} betKey={`triple-${face}`} className="h-16 frame-md:h-17">
              <TripleArt face={face} />
            </Spot>
          ))}
        </div>
      </Group>
      <Group label="Double" pays={`1:${PAYS.double}`}>
        <div className="grid grid-cols-3 gap-1">
          {faces.map((face) => (
            <Spot key={face} betKey={`double-${face}`} className="h-11 frame-md:h-12">
              <span className="flex items-center gap-0.5">
                <DieFace value={face} className="size-4.5 frame-md:size-5" />
                <DieFace value={face} className="size-4.5 frame-md:size-5" />
              </span>
            </Spot>
          ))}
        </div>
      </Group>
    </div>
  );
}

const MAIN_BETS: { key: SicBoBetKey; label: string; pays: number; tint: string; main: 'strong' | 'soft' | 'neutral' }[] = [
  { key: 'small', label: 'Small', pays: PAYS.even, tint: SMALL, main: 'strong' },
  { key: 'odd', label: 'Odd', pays: PAYS.even, tint: SMALL, main: 'soft' },
  { key: 'any-triple', label: 'Any Triple', pays: PAYS.anyTriple, tint: NEUTRAL, main: 'neutral' },
  { key: 'even', label: 'Even', pays: PAYS.even, tint: BIG, main: 'soft' },
  { key: 'big', label: 'Big', pays: PAYS.even, tint: BIG, main: 'strong' },
];

/** Every spot, grouped by what it backs. Under 720 px the shaker goes over the triples and the combinations take three rows. */
function Board() {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-1.5 frame-md:grid-cols-[1fr_minmax(0,0.9fr)_1fr]">
        <SicBoShaker className="col-span-2 frame-md:order-2 frame-md:col-span-1" />
        <SideGroups faces={[1, 2, 3]} className="frame-md:order-1" />
        <SideGroups faces={[4, 5, 6]} className="frame-md:order-3" />
      </div>

      <Group label="Combination" pays={`1:${PAYS.combo}`}>
        <div className="grid grid-cols-5 gap-x-1 gap-y-2.5 frame-md:grid-cols-15">
          {COMBOS.map(([a, b]) => (
            <Spot key={`${a}-${b}`} betKey={`combo-${a}-${b}`} className="h-15">
              <span className="flex flex-col items-center gap-0.5">
                <DieFace value={a} className="size-5" />
                <DieFace value={b} className="size-5" />
              </span>
            </Spot>
          ))}
        </div>
      </Group>

      <Group
        label={
          <span className="flex items-center gap-2">
            Total
            <span className="text-(--g-sicbo-small)">4–10 Small</span>
            <span className="text-(--g-sicbo-big)">11–17 Big</span>
          </span>
        }
      >
        <div className="grid grid-cols-7 gap-x-1 gap-y-2.5">
          {TOTALS.map((total) => (
            <Spot key={total} betKey={`total-${total}`} tint={total <= 10 ? SMALL : BIG} className="h-13">
              <span className="flex flex-col items-center gap-1 leading-none">
                <span className="sb-total">{total}</span>
                <span className="sb-total-pays">1:{PAYS.total[total]}</span>
              </span>
            </Spot>
          ))}
        </div>
      </Group>

      <section className="sb-group">
        <header className="sb-group-head justify-around!">
          {(
            [
              ['One die', PAYS.single[1]],
              ['Two dice', PAYS.single[2]],
              ['Three dice', PAYS.single[3]],
            ] as const
          ).map(([label, pays]) => (
            <span key={label} className="flex min-w-0 items-center gap-1.5">
              <span className="truncate">{label}</span>
              <span className="sb-pays">1:{pays}</span>
            </span>
          ))}
        </header>
        <div className="grid grid-cols-6 gap-1">
          {FACES.map((face) => (
            <Spot key={face} betKey={`single-${face}`} className="h-13">
              <DieFace value={face} className="size-7 frame-md:size-8" />
            </Spot>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-5 gap-1.5 pt-2">
        {MAIN_BETS.map(({ key, label, pays, tint, main }) => (
          <Spot key={key} betKey={key} tint={tint} main={main} className="h-15">
            <span className="flex flex-col items-center gap-1 px-0.5 leading-none">
              <span className="sb-main-label">{label}</span>
              <span className="sb-main-pays">1:{pays}</span>
            </span>
          </Spot>
        ))}
      </div>
    </div>
  );
}

/** Under the board: the betting window's countdown over a bar that runs out with it, then the round's result. */
function RoundStatus() {
  const reduce = useReducedMotion();
  const phase = useSicBoStore((s) => s.phase);
  const endsAt = useSicBoStore((s) => s.phaseEndsAt);
  const dice = useSicBoStore((s) => s.dice);
  const road = useSicBoStore((s) => s.road);
  const lastResult = useSicBoStore((s) => s.lastResult);
  const totalStake = useSicBoStore((s) => s.totalStake);
  const clearBets = useSicBoStore((s) => s.clearBets);
  const timeLeft = useTimeLeft(phase === 'betting' ? endsAt : null);
  const betting = phase === 'betting' && endsAt !== null;
  const lastRoll = road[0]?.dice ?? null;

  return (
    <div className={cn('mt-auto flex w-full flex-col gap-2 pt-2.5', betting && timeLeft <= URGENT_S && 'is-urgent')}>
      <div className="flex min-h-9 items-center justify-between gap-3">
        {betting ? (
          <span className="flex min-w-0 items-center gap-2">
            <span className="sb-live" />
            <span className="truncate text-(length:--g-text-xs) font-semibold text-(--g-muted)">Bets close in</span>
            <span className="sb-time">{timeLeft.toFixed(1)}s</span>
          </span>
        ) : phase === 'result' ? (
          <span className="flex min-w-0 items-center gap-2" title={diceLabel(dice)}>
            <span className="text-(length:--g-text-sm) font-bold text-(--g-fg)">Rolled</span>
            <DiceRow dice={dice} size={26} />
            <span className={cn('sb-recent', `is-${sizeOf(dice)}`)}>{totalOf(dice)}</span>
          </span>
        ) : phase === 'rolling' ? (
          <span className="text-(length:--g-text-sm) font-bold text-(--g-fg)">Rolling…</span>
        ) : (
          <span className="text-(length:--g-text-sm) font-bold text-(--g-muted)">Wait for the next round</span>
        )}

        <span className="flex min-w-0 items-center gap-3">
          {phase === 'result' && lastResult ? <Tally result={lastResult} /> : null}
          {betting && lastRoll ? (
            <span
              className={cn('flex shrink-0 items-center gap-1.5', totalStake > 0 && 'frame-max-sm:hidden')}
              title={`Last roll: ${diceLabel(lastRoll)} — ${rollLabel(lastRoll)}`}
            >
              <span className="text-(length:--g-text-2xs) font-semibold text-(--g-muted) frame-max-sm:hidden">
                Last roll
              </span>
              <DiceRow dice={lastRoll} size={22} />
            </span>
          ) : null}
          {phase === 'betting' && totalStake > 0 ? (
            <GameButton variant="secondary" size="sm" onClick={clearBets} className="shrink-0">
              Clear · ${formatMoney(totalStake)}
            </GameButton>
          ) : null}
        </span>
      </div>
      <div className="sb-timer">
        {/* Mounts as each window opens (the loop starts with the stage), so it runs the full window */}
        {betting ? (
          <motion.div
            key={endsAt}
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: reduce ? 0 : BET_MS / 1000, ease: 'linear' }}
          />
        ) : null}
      </div>
    </div>
  );
}

/** The board around the shaker, and the countdown under it. */
export function SicBoStage() {
  const isAuthed = useGameAuthed();
  const placeBet = useSicBoStore((s) => s.placeBet);
  const [authOpen, setAuthOpen] = useState(false);

  const handlePlace = (key: SicBoBetKey) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    placeBet(key);
  };

  return (
    <PlaceContext.Provider value={handlePlace}>
      <div className="flex w-full flex-1 flex-col">
        <Board />
        <RoundStatus />
      </div>
      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </PlaceContext.Provider>
  );
}
