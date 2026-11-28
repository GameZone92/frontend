import {
  useLayoutEffect,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  CheckIcon,
  ChevronLeftIcon,
  GameButton,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
} from '../../core';
import { useColorDiceStore } from '../store/colorDiceStore';
import type { ColorDiceColor } from '../types';
import {
  COLORS,
  COLOR_LABEL,
  SPARK_MAX,
  colorMultiplier,
  hitsOf,
  perDieOf,
} from '../utils/colorDice';
import { COLOR_FILL, SPARK, SPARK_INK } from '../utils/colorStyle';
import { ColorDiceDie } from './ColorDiceDie';
import { BoltIcon, ColorPanel, SparkBadge } from './ColorFace';
import color_box from "../../../assets/games/color-dice/assets/images/color_box.png";
import './color-dice.css';
import { RefreshCcw } from 'lucide-react';

/** The payouts panel docked on the stage's left edge, with its fold handle. */
const PANEL_W = 88;
const DOCK_W = PANEL_W + 16;
/** From this wide the stage has room for the dock beside the box and the board, all at full size. */
const DOCK_MIN = 854;
/** Narrower than that, the payouts go under the board and the box and the board fill the stage. Narrower than this, they stack too. */
const ROW_MIN = 560;
const BOX_W = 320;
/** The board's slate at full size, and where it starts in the board's art; only the slate has to fit, the rail may run off the stage. */
const SLATE_W = 328;
const SLATE_X = 31;
/** The box and the board shrink once less than this is left of the stage's width beside them. */
const ROW_SPARE = 60;
/** How that spare width is shared, as in the full design: before the box, and between it and the slate (the rest after the slate). */
const SPARE_LEFT = 0.38;
const SPARE_MID = 0.35;
/** Stacked: the box is 80% of its full size on a stage this wide, less on a narrower one. */
const STACK_BOX_W = 540;
const DIE = 56;
/** Room for the sides the cubes show at rest. */
const DIE_GAP = 20;
/** Where the dice stand on the box's floor (from the box's top). */
const DICE_FLOOR = 370;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Width of an element, kept up to date (the first report comes before the first paint). */
function useWidth() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, width] as const;
}

/** Top-left of the stage: ready, the spark, the roll, then how the round came out. */
export function ColorDiceStatus() {
  const status = useColorDiceStore((s) => s.status);
  const spark = useColorDiceStore((s) => s.spark);
  const lastResult = useColorDiceStore((s) => s.lastResult);

  if (status === 'spark' && spark) {
    return (
      <StageStatus tone="gold" live>
        Spark {spark.multiplier}×
      </StageStatus>
    );
  }
  if (status === 'rolling') {
    return (
      <StageStatus tone="info" live>
        Rolling…
      </StageStatus>
    );
  }
  if (lastResult?.kind === 'push') return <StageStatus>Stake Back</StageStatus>;
  if (lastResult) {
    return (
      <StageStatus tone={lastResult.kind === 'win' ? 'win' : 'loss'}>
        {lastResult.kind === 'win' ? 'Win' : 'Loss'}{' '}
        {formatMultiplier(lastResult.payout / lastResult.totalStake)}
      </StageStatus>
    );
  }
  return <StageStatus>Ready to Roll</StageStatus>;
}

/** One row per number of matching dice: three check boxes, then what it returns. */
function PayoutRows({ box }: { box: string }) {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="flex items-center gap-1"
          title={`${n} matching ${n === 1 ? 'die' : 'dice'}`}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                'grid place-items-center rounded-[4px]',
                box,
                i < n ? 'bg-(--g-fg)/75 text-(--g-bg)' : 'bg-(--g-fg)/12',
              )}
            >
              {i < n ? <CheckIcon className="size-[80%]" /> : null}
            </span>
          ))}
          <span className="ml-1 font-bold text-(--g-fg) tabular-nums">
            x{1 + n}
          </span>
        </div>
      ))}
    </>
  );
}

const sparkNote = (
  <span className="flex items-start gap-1 text-(length:--g-text-2xs) text-(--g-muted)">
    <span className="mt-px shrink-0" style={{ color: SPARK }}>
      <BoltIcon className="size-3" />
    </span>
    Spark: up to {SPARK_MAX}× per die
  </span>
);

/** What 1, 2 or 3 matching dice return: docked on the stage's left edge, folds away to its handle. */
function DockedPayouts() {
  const [open, setOpen] = useState(true);
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="absolute top-3 left-0 z-20 flex items-center"
      initial={false}
      animate={{ x: open ? 0 : -PANEL_W }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: 'spring', stiffness: 420, damping: 36 }
      }
    >
      <div
        className="flex flex-col gap-2 rounded-r-(--g-radius-lg) bg-(--g-surface-2)/90 px-2.5 py-2.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]"
        style={{ width: PANEL_W }}
        aria-hidden={!open}
      >
        <span className="text-center font-semibold text-(--g-muted)">
          Payouts
        </span>
        <PayoutRows box="size-4" />
        {sparkNote}
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Hide payouts' : 'Show payouts'}
        className="grid h-9 w-4 place-items-center rounded-r-md bg-(--g-surface-2)/90 text-(--g-muted) hover:text-(--g-fg)"
      >
        <ChevronLeftIcon
          className={cn('size-3 transition-transform', !open && 'rotate-180')}
        />
      </button>
    </motion.div>
  );
}

/** The payouts in one line, under the board when the stage has no room for the dock. */
function InlinePayouts() {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-(--g-radius-lg) bg-(--g-surface-2)/80 px-3 py-2 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))]">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <PayoutRows box="size-3.5" />
      </div>
      {sparkNote}
    </div>
  );
}

/** Across the machine: what to do, the spark, then a win. */
function Banner() {
  const reduce = useReducedMotion();
  const status = useColorDiceStore((s) => s.status);
  const spark = useColorDiceStore((s) => s.spark);
  const outcome = useColorDiceStore((s) => s.outcome);
  const lastResult = useColorDiceStore((s) => s.lastResult);
  const totalStake = useColorDiceStore((s) => s.totalStake);
  const rollId = useColorDiceStore((s) => s.rollId);

  const banner: {
    key: string;
    tone: string;
    ink: string;
    text: ReactNode;
  } | null =
    status !== 'idle' && spark
      ? {
          key: `spark-${rollId}`,
          tone: SPARK,
          ink: SPARK_INK,
          text: (
            <>
              <BoltIcon className="size-4.5" />
              {COLOR_LABEL[spark.color]} pays {spark.multiplier}× per die
            </>
          ),
        }
      : status !== 'idle'
        ? null
        : lastResult?.kind === 'win'
          ? {
              key: `win-${rollId}`,
              tone: 'var(--g-success)',
              ink: 'var(--g-success-fg)',
              text: `You win $${formatMoney(lastResult.payout)}`,
            }
          : lastResult?.kind === 'push'
            ? {
                key: `push-${rollId}`,
                tone: 'var(--g-surface-3)',
                ink: 'var(--g-fg)',
                text: 'Stake back',
              }
            : !outcome && totalStake <= 0
              ? {
                  key: 'prompt',
                  tone: 'var(--g-accent)',
                  ink: 'var(--g-primary-fg, white)',
                  text: 'Please select your colors',
                }
              : null;

  return (
    <div className="color-box-banner pointer-events-none absolute z-20 flex justify-center">
      <AnimatePresence mode="wait">
        {banner ? (
          <motion.div
            key={banner.key}
            role="status"
            initial={reduce ? false : { opacity: 0, transform: 'scaleX(0.4)' }}
            animate={{ opacity: 1, transform: 'scaleX(1)' }}
            exit={{ opacity: 0, transform: 'scaleX(0.7)' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="color-box-strip relative flex w-full items-center justify-center gap-1.5 font-(family-name:--g-font-heading) font-semibold whitespace-nowrap"
            style={{
              color: banner.ink,
              background: `linear-gradient(90deg, transparent, color-mix(in oklab, ${banner.tone} 85%, transparent) 18%, ${banner.tone} 50%, color-mix(in oklab, ${banner.tone} 85%, transparent) 82%, transparent)`,
              textShadow:
                banner.ink === SPARK_INK
                  ? undefined
                  : '0 2px 6px oklch(0 0 0 / 0.45)',
            }}
          >
            {['top-0', 'bottom-0'].map((edge) => (
              <span
                key={edge}
                aria-hidden
                className={cn('absolute inset-x-0 h-px', edge)}
                style={{
                  background:
                    'linear-gradient(90deg, transparent, oklch(1 0 0 / 0.5), transparent)',
                }}
              />
            ))}
            {banner.text}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * The dice machine: the open box with the string lights around it, the three
 * dice tumbling on its floor. Once the round settles, dice on a staked color
 * glow and the rest step back.
 */
function DiceMachine({ scale }: { scale: number }) {
  const dice = useColorDiceStore((s) => s.dice);
  const rollId = useColorDiceStore((s) => s.rollId);
  const lastResult = useColorDiceStore((s) => s.lastResult);

  const paying = new Set(lastResult?.paying.map((p) => p.color));
  const stateOf = (color: ColorDiceColor) =>
    !lastResult ? 'none' : paying.has(color) ? 'hit' : 'dim';
  return (
    <div className="color-box" style={{ '--cd-s': scale } as CSSProperties}>
      <img src={color_box} alt="Box" className="w-full" />
      <div
        className="absolute inset-x-0 z-10 flex justify-center"
        style={{ top: (DICE_FLOOR - DIE) * scale, gap: DIE_GAP * scale }}
      >
        {[0, 1, 2].map((i) => (
          <ColorDiceDie
            key={i}
            index={i}
            color={dice[i]!}
            rollId={rollId}
            size={Math.round(DIE * scale)}
            state={stateOf(dice[i]!)}
          />
        ))}
      </div>
      <Banner />
    </div>
  );
}

/**
 * The board: one tile per color. Click a tile to add the amount to it, click
 * its chip to take the amount back off, right-click to take all its chips off.
 * The chip is a button beside the tile, as a button can't hold another. A
 * sparked color shows its multiplier; once the round settles, the colors that
 * landed light up with what they paid.
 */
function ColorBoard({
  scale,
  payouts,
  onPlace,
}: {
  scale: number;
  /** Shown under the board, centered on the slate. */
  payouts?: ReactNode;
  onPlace: (color: ColorDiceColor) => void;
}) {
  const status = useColorDiceStore((s) => s.status);
  const autoRunning = useColorDiceStore((s) => s.autoRunning);
  const isRequesting = useColorDiceStore((s) => s.isRequesting);
  const bets = useColorDiceStore((s) => s.bets);
  const amount = useColorDiceStore((s) => s.amount);
  const totalStake = useColorDiceStore((s) => s.totalStake);
  const spark = useColorDiceStore((s) => s.spark);
  const outcome = useColorDiceStore((s) => s.outcome);
  const reduceBet = useColorDiceStore((s) => s.reduceBet);
  const removeBet = useColorDiceStore((s) => s.removeBet);
  const clearBets = useColorDiceStore((s) => s.clearBets);
  const editable = status === 'idle' && !autoRunning && !isRequesting;

  return (
     <div className="color-board flex flex-col items-end" style={{ '--cd-s': scale } as CSSProperties}>
        <div className="panner-box">
          <div className="panner-grid relative grid w-full grid-cols-3">

          {COLORS.map((color) => {
            const stake = bets[color];
            const perDie = perDieOf(color, spark);
            const hits = outcome ? hitsOf(color, outcome.dice) : null;
            const mult = outcome ? colorMultiplier(color, outcome) : 0;
            const takesOff = `Take $${formatMoney(amount > 0 ? Math.min(amount, stake) : stake)} off ${COLOR_LABEL[color]}`;
            return (
              <div
                key={color}
                onContextMenu={(e: MouseEvent) => {
                  e.preventDefault();
                  removeBet(color);
                }}
                className={cn(
                  'relative flex w-fit rounded-(--g-radius) transition-[opacity,transform] duration-300',
                  editable && 'hover:-translate-y-0.5 active:translate-y-0',
                  hits === 0 && 'opacity-40',
                )}
              >
                <GameButton
                  variant="plain"
                  size="none"
                  title={`${COLOR_LABEL[color]}: ${perDie}× per matching die`}
                  aria-label={`${COLOR_LABEL[color]}, pays ${perDie}× per matching die${stake > 0 ? `, $${formatMoney(stake)} on it` : ''}`}
                  aria-disabled={!editable}
                  onClick={() => editable && onPlace(color)}
                  className={cn(
                    'color-tile touch-manipulation overflow-visible rounded-(--g-radius) p-0',
                    'color-dice-first-load-hint',
                    !editable && 'cursor-default',
                  )}>
                  <ColorPanel
                    color={color}
                    className="absolute inset-0 rounded-[inherit] shadow-[inset_0_-7px_0_oklch(0_0_0/0.22),inset_0_2px_0_oklch(1_0_0/0.22)]"
                    style={{
                      backgroundImage: 'none',
                      backgroundColor: COLOR_FILL[color],
                    }}
                  />
                  {/* On a smaller tile the two badges would collide; what a hit paid already counts the spark. */}
                  {perDie > 1 && !(hits && scale < 1) ? (
                    <SparkBadge multiplier={perDie} className="absolute top-1.5 right-1.5 z-10" />
                  ) : null}
                  {hits ? (
                    <span className="absolute top-1.5 left-1.5 z-10 rounded-full bg-(--g-success) px-1.5 py-0.5 text-(length:--g-text-2xs) leading-none font-black text-(--g-success-fg) tabular-nums">
                      {mult}×
                    </span>
                  ) : null}
                </GameButton>
                {stake > 0 ? (
                  <GameButton
                    variant="plain"
                    size="none"
                    title={takesOff}
                    aria-label={takesOff}
                    aria-disabled={!editable}
                    onClick={() => editable && reduceBet(color)}
                    className={cn(
                      "absolute bottom-2 left-1/2 z-10 -translate-x-1/2 touch-manipulation rounded-full before:absolute before:-inset-1.5 before:content-['']",
                      !editable && 'cursor-default',
                    )}
                  >
                    {/* Keyed here, not on the button, so the button keeps its focus as the value changes. */}
                    <motion.span
                      key={stake}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                      className={cn(
                        'rounded-full px-2 py-0.5 text-(length:--g-text-2xs) leading-none font-bold whitespace-nowrap tabular-nums shadow-[0_2px_6px_-2px_oklch(0_0_0/0.6)]',
                        hits
                          ? 'bg-(--g-success) text-(--g-success-fg)'
                          : 'bg-(--g-accent) text-(--g-primary-fg)',
                      )}
                    >
                      {hits
                        ? `+${formatMoney(stake * mult)}`
                        : formatMoney(stake)}
                    </motion.span>
                  </GameButton>
                ) : null}
              </div>
            );
          })}
          </div>
        </div>

      <div className="color-board-clear">
      <GameButton
        variant="secondary"
        size="icon-sm"
        onClick={clearBets}
        disabled={!editable || totalStake <= 0}
        title="Take all chips off the board"
        aria-label="Clear the board"
      >
          <RefreshCcw className="size-4" />
      </GameButton>
      </div>

      {payouts ? <div className="color-board-payouts">{payouts}</div> : null}
    </div>
  );
}

export function ColorDiceStage() {
  const isAuthed = useGameAuthed();
  const placeBet = useColorDiceStore((s) => s.placeBet);
  const [authOpen, setAuthOpen] = useState(false);
  const [sceneRef, measured] = useWidth();

  const handlePlace = (color: ColorDiceColor) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    placeBet(color);
  };

  // Wide: payouts docked left, the machine and the board side by side at full size. Narrower: the payouts under
  // the board, the machine and the board filling the stage. Narrow: stacked, each fitted on its own.
  const width = measured || 760;
  const docked = width >= DOCK_MIN;
  const row = width >= ROW_MIN;
  const rowScale = docked
    ? 1
    : Math.min(1, (width - ROW_SPARE) / (BOX_W + SLATE_W));
  const spare = width - (BOX_W + SLATE_W) * rowScale;
  const machine = (
    <DiceMachine scale={row ? rowScale : clamp(width / STACK_BOX_W, 0.55, 0.8)} />
  );
  const board = (
    <ColorBoard
      scale={row ? rowScale : clamp((width - 20) / SLATE_W, 0.6, 0.9)}
      payouts={docked ? null : <InlinePayouts />}
      onPlace={handlePlace}
    />
  );

  return (
    <>
      <div className="flex w-full flex-1 flex-col gap-4 frame-sm:pt-2">
        <div className="color-dice-container" aria-hidden="true" />
        <div
          ref={sceneRef}
          className="relative -mx-2.5 flex flex-1 frame-sm:-mx-4"
        >
          {docked ? (
            <>
              <DockedPayouts />
              <div
                className="flex flex-1 items-center justify-between gap-4"
                style={{ paddingLeft: DOCK_W }}
              >
                {machine}
                {board}
              </div>
            </>
          ) : row ? (
            <div
              className="color-dice-fit flex min-w-0 flex-1 items-center"
              style={{ paddingLeft: spare * SPARE_LEFT }}
            >
              {machine}
              <div
                className="shrink-0"
                style={{ marginLeft: spare * SPARE_MID - SLATE_X * rowScale }}
              >
                {board}
              </div>
            </div>
          ) : (
            <div className="color-dice-fit color-dice-stacked flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-3">
              {machine}
              {board}
            </div>
          )}
        </div>
      </div>

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
