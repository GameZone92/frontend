import {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  GameButton,
  StageLayerContext,
  cn,
  formatMoney,
  useCompactStage,
  useGameAuthed,
} from '../../core';
import { BET_MS, POPUP_HOLD_MS, RESULT_HOLD_MS, useFishPrawnCrabStore } from '../store/fishPrawnCrabStore';
import type { FishPrawnCrabBetKey, FishPrawnCrabColor, FishPrawnCrabResult, FishPrawnCrabSymbol } from '../types';
import { COLOR_FILL, compactMoney, symbolFill } from '../utils/colorStyle';
import {
  COLORS,
  COLOR_LABEL,
  PAYS,
  SYMBOLS,
  SYMBOL_LABEL,
  betLabel,
  betMultiplier,
  betOf,
  diceLabel,
  hitsOf,
} from '../utils/fishPrawnCrab';
import { FishPrawnCrabDie, SymbolDieIcon } from './FishPrawnCrabDie';
import { ColorPips, SymbolIcon } from './SymbolIcon';
import './fish-prawn-crab.css';

const LEFT = SYMBOLS.slice(0, 3);
const RIGHT = SYMBOLS.slice(3);
const COMBOS = SYMBOLS.flatMap((a, i) => SYMBOLS.slice(i + 1).map((b) => [a, b] as const));

/** Recent rolls listed under the share strip's button. */
const RECENT_ROLLS = 12;

/** The countdown turns urgent for its last seconds. */
const URGENT_S = 3;

const RESULT_LABEL: Record<FishPrawnCrabResult['kind'], string> = {
  win: 'You won',
  loss: 'You lost',
  push: 'Stake back',
};

/** What a round paid, stake included, or the stake lost when nothing paid. */
function tallyOf(result: FishPrawnCrabResult) {
  const paid = result.payout > 0;
  // Spots that lose don't pay, so a round can pay and still return less than went in.
  const partial = paid && result.kind === 'loss';
  return {
    tone: partial ? 'push' : result.kind,
    label: partial ? 'Returned' : RESULT_LABEL[result.kind],
    value: paid ? `+$${formatMoney(result.payout)}` : `−$${formatMoney(result.totalStake)}`,
  };
}

/** What the round paid, as a pill. */
function Tally({ result }: { result: FishPrawnCrabResult }) {
  const { tone, label, value } = tallyOf(result);
  return (
    <span className={cn('fpc-tally', `is-${tone}`)}>
      <span className="fpc-tally-label">{label}</span>
      <span className="fpc-tally-value">{value}</span>
    </span>
  );
}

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

/**
 * The stage header: how often each symbol came up in the latest rolls, and a
 * button that lists those rolls.
 */
export function FishPrawnCrabShares() {
  const road = useFishPrawnCrabStore((s) => s.road);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const shares = useMemo(() => {
    const dice = road.flatMap((r) => r.dice);
    return SYMBOLS.map((symbol) => ({
      symbol,
      share: dice.length > 0 ? Math.round((hitsOf(symbol, dice) / dice.length) * 100) : null,
    }));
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

  const recent = road.slice(0, RECENT_ROLLS);

  return (
    <div ref={rootRef} className="relative flex w-full items-center gap-1.5">
      <div className="fpc-shares" title={`Share of the last ${road.length} rolls`}>
        {shares.map(({ symbol, share }) => (
          <span key={symbol} className="fpc-share" title={SYMBOL_LABEL[symbol]}>
            <SymbolIcon symbol={symbol} className="row-span-2 size-5 frame-sm:size-6" />
            <span className="fpc-share-num">{share === null ? '—' : `${share}%`}</span>
            <span className="fpc-share-bar">
              {/* An even share (one in six) fills about two fifths of the bar. */}
              <i style={{ width: `${Math.min(100, (share ?? 0) * 2.4)}%`, background: symbolFill(symbol) }} />
            </span>
          </span>
        ))}
      </div>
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
        <div className="absolute top-full right-0 z-30 mt-1.5 w-max max-w-full rounded-(--g-radius) border border-(--g-border) bg-(--g-surface) p-2 g-elev-2">
          <p className="px-1 pb-1.5 text-(length:--g-text-2xs) font-semibold text-(--g-muted)">
            {recent.length === 0 ? 'No rolls yet.' : 'Recent rolls'}
          </p>
          {recent.length > 0 ? (
            <ul className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(recent.length, 3)}, auto)` }}>
              {recent.map((r) => (
                <li
                  key={r.id}
                  title={diceLabel(r.dice)}
                  className="flex items-center gap-0.5 rounded-[calc(var(--g-radius)*0.6)] bg-(--g-surface-2) p-1"
                >
                  {r.dice.map((d, i) => (
                    <SymbolDieIcon key={i} symbol={d} size={24} />
                  ))}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The roll: when the countdown ends the board dims and the three dice drop into
 * the middle of the stage, then stay for a moment once the round has settled, a
 * little longer with a popup under them when the player had a stake. It's on the
 * stage's overlay layer, centered on the part of the stage in view (the
 * stage can be taller than a phone's screen).
 */
function DiceRoll() {
  const stage = useContext(StageLayerContext);
  const dice = useFishPrawnCrabStore((s) => s.dice);
  const rollId = useFishPrawnCrabStore((s) => s.rollId);
  const phase = useFishPrawnCrabStore((s) => s.phase);
  const lastResult = useFishPrawnCrabStore((s) => s.lastResult);
  const compact = useCompactStage();
  const size = compact ? 72 : 104;
  const popup = phase === 'result' ? lastResult : null;
  const hold = popup ? POPUP_HOLD_MS : RESULT_HOLD_MS;

  const [releasedRoll, setReleasedRoll] = useState<number | null>(null);
  useEffect(() => {
    if (phase !== 'result') return undefined;
    const t = window.setTimeout(() => setReleasedRoll(rollId), hold);
    return () => window.clearTimeout(t);
  }, [phase, rollId, hold]);
  const open = phase === 'rolling' || (phase === 'result' && releasedRoll !== rollId);

  const layer = stage?.layer ?? null;
  const boxRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!open || !box || !layer) return;
    const rect = layer.getBoundingClientRect();
    const top = Math.max(rect.top, 0);
    const bottom = Math.min(rect.bottom, window.innerHeight);
    const center = bottom > top ? (top + bottom) / 2 - rect.top : rect.height / 2;
    const half = box.offsetHeight / 2;
    box.style.top = `${Math.min(Math.max(center, half), Math.max(half, rect.height - half))}px`;
  }, [open, layer]);

  if (!layer) return null;

  return createPortal(
    <div className={cn('fpc-overlay', open && 'is-open')} aria-hidden={!open}>
      <div className="fpc-scrim" />
      <div ref={boxRef} className="fpc-roll">
        {/* <span className="fpc-call" style={{ opacity: phase === 'rolling' ? 1 : 0 }}>
          No more bets
        </span> */}
        <div
          className="fpc-dice"
          role="status"
          aria-label={phase === 'rolling' ? 'Rolling' : `Rolled ${diceLabel(dice)}`}
          style={{ '--fpc-die': `${size}px` } as CSSProperties}
        >
          {dice.map((symbol, i) => (
            <FishPrawnCrabDie key={i} symbol={symbol} rollId={rollId} index={i} size={size} />
          ))}
        </div>
        <div className="fpc-roll-result">
          {popup ? (
            <motion.div
              key={rollId}
              role="status"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            >
              <Tally result={popup} />
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>,
    layer,
  );
}

/** One spot on the board: a click stakes the amount, a click on its chip takes that much back off, a right-click all of it. */
function BetCell({
  betKey,
  onPlace,
  tint,
  className,
  children,
}: {
  betKey: FishPrawnCrabBetKey;
  onPlace: (key: FishPrawnCrabBetKey) => void;
  /** The color of its glow; two for a top and a bottom half. */
  tint: [string, string?];
  className?: string;
  children: ReactNode;
}) {
  const stake = useFishPrawnCrabStore((s) => s.bets[betKey] ?? 0);
  // Only spots with a chip follow the amount, so changing it doesn't redraw the whole board.
  const amount = useFishPrawnCrabStore((s) => (s.bets[betKey] ? s.amount : 0));
  const phase = useFishPrawnCrabStore((s) => s.phase);
  const dice = useFishPrawnCrabStore((s) => s.dice);
  const reduceBet = useFishPrawnCrabStore((s) => s.reduceBet);
  const removeBet = useFishPrawnCrabStore((s) => s.removeBet);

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
    <div className={cn('fpc-spot', mult === 0 && 'is-lost', className)}>
      <GameButton
        variant="plain"
        size="none"
        title={label}
        aria-label={`${label}${stake > 0 ? `, staked $${formatMoney(stake)}` : ''}`}
        aria-disabled={!open}
        onClick={() => open && onPlace(betKey)}
        onContextMenu={clearStake}
        style={{ '--c1': tint[0], '--c2': tint[1] ?? tint[0] } as CSSProperties}
        className={cn(
          'fpc-cell size-full whitespace-normal',
          stake > 0 && !paying && 'is-staked',
          paying && 'is-paying',
        )}
      >
        {children}
      </GameButton>
      {stake > 0 ? (
        <GameButton
          variant="plain"
          size="none"
          title={chipLabel}
          aria-label={chipLabel}
          aria-disabled={!open}
          onClick={() => open && reduceBet(betKey)}
          onContextMenu={clearStake}
          className="fpc-chip-button"
        >
          {/* Keyed here, not on the button, so the button keeps its focus as the value changes. */}
          <motion.span
            key={stake}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
            className={cn('fpc-chip', paying && 'is-paying')}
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
  label: string;
  pays: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn('fpc-group', className)}>
      <header className="fpc-group-head">
        <span className="min-w-0 truncate">{label}</span>
        <span className="fpc-pays">{pays}</span>
      </header>
      {children}
    </section>
  );
}

const Stack = ({ symbol, count, className }: { symbol: FishPrawnCrabSymbol; count: number; className: string }) => (
  <span className="flex flex-col items-center justify-center">
    {Array.from({ length: count }, (_, i) => (
      <SymbolIcon key={i} symbol={symbol} className={cn('-my-px', className)} />
    ))}
  </span>
);

/** Pairs or triples of the given symbols. */
function SymbolGroup({
  kind,
  symbols,
  onPlace,
  className,
}: {
  kind: 'pair' | 'triple';
  symbols: FishPrawnCrabSymbol[];
  onPlace: (key: FishPrawnCrabBetKey) => void;
  className?: string;
}) {
  const pair = kind === 'pair';
  return (
    <Group label={pair ? 'Pair' : 'Triple'} pays={`1:${pair ? PAYS.pair : PAYS.triple}`} className={className}>
      <div className="grid grid-cols-3 gap-1">
        {symbols.map((symbol) => (
          <BetCell
            key={symbol}
            betKey={`${kind}-${symbol}`}
            onPlace={onPlace}
            tint={[symbolFill(symbol)]}
            className="h-21 frame-md:h-23"
          >
            <Stack symbol={symbol} count={pair ? 2 : 3} className="size-5.5 frame-md:size-6.5" />
          </BetCell>
        ))}
      </div>
    </Group>
  );
}

/** The three colors, for an exact number of dice. */
function ColorGroup({
  count,
  label,
  onPlace,
  className,
}: {
  count: 1 | 2 | 3;
  label: string;
  onPlace: (key: FishPrawnCrabBetKey) => void;
  className?: string;
}) {
  return (
    <Group label={label} pays={`1:${PAYS.color[count]}`} className={className}>
      <div className="grid grid-cols-3 gap-1">
        {COLORS.map((color: FishPrawnCrabColor) => (
          <BetCell
            key={color}
            betKey={`color-${color}-${count}`}
            onPlace={onPlace}
            tint={[COLOR_FILL[color]]}
            className="h-13 frame-md:h-14"
          >
            <span className="sr-only">{COLOR_LABEL[color]}</span>
            <ColorPips color={color} count={count} className="text-[15px] frame-md:text-[18px]" />
          </BetCell>
        ))}
      </div>
    </Group>
  );
}

/** Every spot, grouped by what it backs. Rows reflow under 720 px, as the wide row would not fit. */
function BetBoard({ onPlace }: { onPlace: (key: FishPrawnCrabBetKey) => void }) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-1.5 frame-md:grid-cols-[3fr_3fr_2.7fr_3fr_3fr]">
        <SymbolGroup kind="pair" symbols={LEFT} onPlace={onPlace} className="order-1" />
        <SymbolGroup kind="triple" symbols={LEFT} onPlace={onPlace} className="order-3 frame-md:order-2" />
        <Group
          label="Any Triple"
          pays={`1:${PAYS.anyTriple}`}
          className="order-5 col-span-2 frame-md:order-3 frame-md:col-span-1"
        >
          <BetCell
            betKey="any-triple"
            onPlace={onPlace}
            tint={['var(--g-accent)']}
            className="h-13 frame-md:h-23"
          >
            <span className="grid grid-cols-6 place-items-center gap-0.5 px-1 frame-md:grid-cols-3 frame-md:gap-1">
              {SYMBOLS.map((symbol) => (
                <SymbolIcon key={symbol} symbol={symbol} className="size-5.5" />
              ))}
            </span>
          </BetCell>
        </Group>
        <SymbolGroup kind="triple" symbols={RIGHT} onPlace={onPlace} className="order-4 frame-md:order-4" />
        <SymbolGroup kind="pair" symbols={RIGHT} onPlace={onPlace} className="order-2 frame-md:order-5" />
      </div>

      <div className="grid grid-cols-2 gap-1.5 frame-md:grid-cols-[3fr_3fr_3fr_2fr]">
        <ColorGroup count={2} label="Two of a Color" onPlace={onPlace} />
        <ColorGroup count={1} label="One of a Color" onPlace={onPlace} />
        <ColorGroup count={3} label="Three of a Color" onPlace={onPlace} />
        <Group label="Any Color" pays={`1:${PAYS.anyColor}`}>
          <BetCell
            betKey="any-color"
            onPlace={onPlace}
            tint={[COLOR_FILL.red, COLOR_FILL.blue]}
            className="h-13 frame-md:h-14"
          >
            <span className="flex items-center justify-center gap-1.5">
              {COLORS.map((color) => (
                <ColorPips key={color} color={color} count={3} className="text-[9px] frame-md:text-[10px]" />
              ))}
            </span>
          </BetCell>
        </Group>
      </div>

      <Group label="Combination" pays={`1:${PAYS.combo}`}>
        <div className="grid grid-cols-5 gap-1 frame-md:grid-cols-15">
          {COMBOS.map(([a, b]) => (
            <BetCell
              key={`${a}-${b}`}
              betKey={`combo-${a}-${b}`}
              onPlace={onPlace}
              tint={[symbolFill(a), symbolFill(b)]}
              className="h-16"
            >
              <span className="flex flex-col items-center justify-center">
                <SymbolIcon symbol={a} className="-my-px size-6" />
                <SymbolIcon symbol={b} className="-my-px size-6" />
              </span>
            </BetCell>
          ))}
        </div>
      </Group>

      <section className="fpc-group">
        <header className="fpc-group-head justify-around!">
          {[
            ['One Die', PAYS.single[1]],
            ['Two Dice', PAYS.single[2]],
            ['Three Dice', PAYS.single[3]],
          ].map(([label, pays]) => (
            <span key={label} className="flex min-w-0 items-center gap-1.5">
              <span className="truncate">{label}</span>
              <span className="fpc-pays">1:{pays}</span>
            </span>
          ))}
        </header>
        <div className="grid grid-cols-6 gap-1">
          {SYMBOLS.map((symbol) => (
            <BetCell
              key={symbol}
              betKey={`single-${symbol}`}
              onPlace={onPlace}
              tint={[symbolFill(symbol)]}
              className="h-16 frame-md:h-23"
            >
              <SymbolIcon symbol={symbol} className="size-10 frame-md:size-15" />
            </BetCell>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Under the board: the betting window's countdown over a bar that runs out with it, then the round's result. */
function RoundStatus() {
  const reduce = useReducedMotion();
  const phase = useFishPrawnCrabStore((s) => s.phase);
  const endsAt = useFishPrawnCrabStore((s) => s.phaseEndsAt);
  const dice = useFishPrawnCrabStore((s) => s.dice);
  const road = useFishPrawnCrabStore((s) => s.road);
  const lastResult = useFishPrawnCrabStore((s) => s.lastResult);
  const totalStake = useFishPrawnCrabStore((s) => s.totalStake);
  const clearBets = useFishPrawnCrabStore((s) => s.clearBets);
  const timeLeft = useTimeLeft(phase === 'betting' ? endsAt : null);
  const betting = phase === 'betting' && endsAt !== null;
  const lastRoll = road[0]?.dice ?? null;

  return (
    <div className={cn('mt-auto flex w-full flex-col gap-2 pt-2.5', betting && timeLeft <= URGENT_S && 'is-urgent')}>
      <div className="flex min-h-9 items-center justify-between gap-3">
        {betting ? (
          <span className="flex min-w-0 items-center gap-2">
            <span className="fpc-live" />
            <span className="truncate text-(length:--g-text-xs) font-semibold text-(--g-muted)">Bets close in</span>
            <span className="fpc-time">{timeLeft.toFixed(1)}s</span>
          </span>
        ) : phase === 'result' ? (
          <span className="flex min-w-0 items-center gap-2" title={diceLabel(dice)}>
            <span className="text-(length:--g-text-sm) font-bold text-(--g-fg)">Rolled</span>
            {dice.map((d, i) => (
              <SymbolDieIcon key={i} symbol={d} size={28} />
            ))}
          </span>
        ) : (
          <span className="text-(length:--g-text-sm) font-bold text-(--g-fg)">Rolling…</span>
        )}

        <span className="flex min-w-0 items-center gap-3">
          {phase === 'result' && lastResult ? <Tally result={lastResult} /> : null}
          {betting && lastRoll ? (
            <span
              className={cn('flex shrink-0 items-center gap-1', totalStake > 0 && 'frame-max-sm:hidden')}
              title={`Last roll: ${diceLabel(lastRoll)}`}
            >
              <span className="mr-1 text-(length:--g-text-2xs) font-semibold text-(--g-muted) frame-max-sm:hidden">
                Last roll
              </span>
              {lastRoll.map((d, i) => (
                <SymbolDieIcon key={i} symbol={d} size={24} />
              ))}
            </span>
          ) : null}
          {phase === 'betting' && totalStake > 0 ? (
            <GameButton variant="secondary" size="sm" onClick={clearBets} className="shrink-0">
              Clear · ${formatMoney(totalStake)}
            </GameButton>
          ) : null}
        </span>
      </div>
      <div className="fpc-timer">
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

/** The board and the countdown under it; the dice take the middle of the stage for the roll. */
export function FishPrawnCrabStage() {
  const isAuthed = useGameAuthed();
  const placeBet = useFishPrawnCrabStore((s) => s.placeBet);
  const [authOpen, setAuthOpen] = useState(false);

  const handlePlace = (key: FishPrawnCrabBetKey) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    placeBet(key);
  };

  return (
    <>
      <div className="flex w-full flex-1 flex-col">
        <BetBoard onPlace={handlePlace} />
        <RoundStatus />
      </div>
      <DiceRoll />
      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
