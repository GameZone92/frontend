import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AuthPromptHost,
  Coin3D,
  GameAsset,
  GameParagraph,
  StageResultToast,
  StageStatus,
  Tile3D,
  cn,
  formatMoney,
  formatMultiplier,
  useCompactStage,
  useGameAuthed,
  useSkinNumber,
} from '../../core';
import { useCoinflipStore, COIN_FLIP_DURATION_MS } from '../store/coinflipStore';
import type { CoinSide } from '../types';
import { STEP_MULTIPLIER, multiplierFor, sideLabel } from '../utils/coinflip';

const CROWN_PATH = 'M3 8l4 4 5-6 5 6 4-4v10H3z';
const STAR_PATH =
  'M12 2l2.6 6.3L21.5 9l-5.2 4.5 1.6 6.8L12 16.8l-5.9 3.5 1.6-6.8L2.5 9l6.9-.7z';

/** Illustration inks printed on the coin (override with --g-coinflip-ink / --g-coinflip-emblem). */
const COIN_INK = 'var(--g-coinflip-ink, oklch(0.4604 0.099 71.19))';
const COIN_EMBLEM = 'var(--g-coinflip-emblem, oklch(0.4999 0.1085 69.63))';
/** Light / dark edge of the embossed emblem (override with --g-coinflip-emboss-hi / -lo). */
const COIN_EMBOSS_HI = 'var(--g-coinflip-emboss-hi, oklch(0.9431 0.086 93.95))';
const COIN_EMBOSS_LO = 'var(--g-coinflip-emboss-lo, oklch(0.3598 0.0815 63.83))';

/** READY / FLIPPING / STREAK / WIN / BUST pill for the stage header. */
export function CoinflipStatus() {
  const status = useCoinflipStore((s) => s.status);
  const steps = useCoinflipStore((s) => s.steps);
  const lastResult = useCoinflipStore((s) => s.lastResult);
  if (status === 'flipping') {
    return (
      <StageStatus tone="gold" live>
        Flipping
      </StageStatus>
    );
  }
  if (status === 'playing') return <StageStatus tone="win">Streak · {steps}</StageStatus>;
  if (lastResult == null) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Bust</StageStatus>
  );
}

/**
 * Embossed emblem + rings printed on a coin face. The `coin-heads|tails` slot
 * replaces all of this artwork (the metal rim stays).
 */
export function CoinFace({
  side,
  tint,
  size,
}: {
  side: CoinSide;
  tint: 'win' | 'loss' | null;
  size: number;
}) {
  const isHeads = side === 'heads';
  return (
    <>
      <GameAsset
        slot={`coin-${side}`}
        data={{ size }}
        className="absolute inset-[9%] size-[82%]"
        fallback={
          <>
            <span
              aria-hidden
              className="absolute inset-[9%] rounded-full"
              style={{
                boxShadow:
                  'inset 0 2px 3px oklch(0 0 0 / calc(0.35 * var(--g-shadow))), 0 1px 0 oklch(1 0 0 / calc(0.4 * var(--g-light)))',
              }}
            />
            <span
              aria-hidden
              className="absolute inset-[15%] rounded-full border-2 border-dashed"
              style={{ borderColor: `color-mix(in oklab, ${COIN_INK} 45%, transparent)` }}
            />
            <svg
              viewBox="0 0 24 24"
              className="relative h-[42%] w-[42%]"
              style={{
                filter: `drop-shadow(0 1.5px 0 color-mix(in oklab, ${COIN_EMBOSS_HI} calc(85% * var(--g-light)), transparent)) drop-shadow(0 -1px 0 color-mix(in oklab, ${COIN_EMBOSS_LO} calc(55% * var(--g-light)), transparent))`,
              }}
            >
              <g fill={COIN_EMBLEM}>
                <path d={isHeads ? CROWN_PATH : STAR_PATH} />
                {isHeads ? (
                  <>
                    <circle cx="3" cy="7" r="1.5" />
                    <circle cx="12" cy="2" r="1.5" />
                    <circle cx="21" cy="7" r="1.5" />
                  </>
                ) : null}
              </g>
            </svg>
            <span
              className="absolute bottom-[17%] text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em]"
              style={{ color: `color-mix(in oklab, ${COIN_INK} 80%, transparent)` }}
            >
              {sideLabel(side)}
            </span>
          </>
        }
      />
      {tint ? (
        <span
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(circle, color-mix(in oklab, var(--g-coinflip-${tint}, var(--g-${tint === 'win' ? 'success' : 'danger'})) 55%, transparent), transparent 75%)`,
            mixBlendMode: 'multiply',
          }}
        />
      ) : null}
    </>
  );
}

/** Face art of a streak mini-coin: drawn only when a skin supplies `coin-heads|tails`. */
function MiniFace({ side }: { side: CoinSide }) {
  return (
    <GameAsset
      slot={`coin-${side}`}
      data={{ size: 30 }}
      className="absolute inset-[9%] size-[82%]"
      fallback={null}
    />
  );
}

const COIN_SIZE = 200;
/** Phones: smaller coin and a lower hop, so the stage keeps its proportions. */
const COIN_SIZE_COMPACT = 148;
const FLIP_S = COIN_FLIP_DURATION_MS / 1000;
/** Anticipate (dip), lift, hang, land, small bounce, settle. */
const FLIP_TIMES = [0, 0.1, 0.4, 0.55, 0.88, 0.94, 1];

function Coin() {
  const status = useCoinflipStore((s) => s.status);
  const pendingResult = useCoinflipStore((s) => s.pendingResult);
  const lastFlip = useCoinflipStore((s) => s.lastFlip);
  const flipCount = useCoinflipStore((s) => s.flipCount);
  const lastResult = useCoinflipStore((s) => s.lastResult);
  const reduce = useReducedMotion();
  const compact = useCompactStage();
  const coinSize = compact ? COIN_SIZE_COMPACT : COIN_SIZE;
  const hop = compact ? 88 : 120;
  // Skin dials: depth 0 = no hop (a plain 2D flip); shadow 0 = no ground shadow.
  const depth = useSkinNumber('--g-depth-scale', 1);
  const shadow = useSkinNumber('--g-shadow', 1);

  const visibleSide: CoinSide =
    status === 'flipping'
      ? (pendingResult ?? lastFlip ?? 'heads')
      : (lastFlip ?? 'heads');

  const flipping = status === 'flipping';
  const flipsForRotation = flipping ? flipCount + 1 : flipCount;
  const rotateX = flipsForRotation * 1800 + (visibleSide === 'tails' ? 180 : 0);

  const tint: 'win' | 'loss' | null =
    status === 'playing' && lastFlip
      ? 'win'
      : status === 'idle' && lastResult?.kind === 'loss'
        ? 'loss'
        : null;

  const animate = flipping && !reduce;
  const coinAnim = animate
    ? {
        rotateX,
        y: [0, 8 * depth, -hop * depth, -hop * depth, 0, -12 * depth, 0],
        transition: {
          rotateX: { duration: FLIP_S, ease: [0.18, 0.84, 0.31, 1] as const },
          y: { duration: FLIP_S, times: FLIP_TIMES, ease: 'easeOut' as const },
        },
      }
    : { rotateX, y: 0, transition: { duration: reduce ? 0 : 0.3 } };
  const shadowAnim = animate
    ? {
        scale: [1, 1.04, 1 - 0.45 * depth, 1 - 0.45 * depth, 1, 0.93, 1],
        opacity: [0.9, 0.95, 0.35, 0.35, 0.9, 0.8, 0.9].map((o) => o * shadow),
        transition: { duration: FLIP_S, times: FLIP_TIMES, ease: 'easeOut' as const },
      }
    : { scale: 1, opacity: 0.9 * shadow, transition: { duration: 0.2 } };

  return (
    <div className="relative flex flex-col items-center" style={{ width: coinSize + 40, paddingTop: hop }}>
      <Coin3D
        size={coinSize}
        thickness={compact ? 15 : 20}
        tone="gold"
        animate={coinAnim}
        front={<CoinFace side="heads" tint={tint} size={coinSize} />}
        back={<CoinFace side="tails" tint={tint} size={coinSize} />}
      />
      <motion.span
        aria-hidden
        className="g-deco mt-4 h-4 rounded-[50%] frame-sm:mt-6 frame-sm:h-5"
        style={{
          width: coinSize * 0.9,
          backgroundImage:
            'radial-gradient(ellipse, oklch(0 0 0 / calc(0.6 * var(--g-shadow))), transparent 70%)',
        }}
        animate={shadowAnim}
      />
    </div>
  );
}

interface CallPadProps {
  side: CoinSide;
  disabled: boolean;
  /** The other side was called: grey this pad out while the coin is in the air. */
  dimmed: boolean;
  onClick: () => void;
}

// Both pads always sit level. Lifting the called / landed pad left the pair
// visibly misaligned after every flip; the dimmed pad already marks the call.
function CallPad({ side, disabled, dimmed, onClick }: CallPadProps) {
  const isHeads = side === 'heads';
  return (
    <Tile3D
      tone={isHeads ? 'gold' : 'info'}
      lift={8}
      radius={14}
      state={dimmed ? 'dim' : 'idle'}
      onClick={onClick}
      disabled={disabled}
      aria-label={`Call ${sideLabel(side)}`}
      className="flex w-full flex-col items-center gap-0.5 px-3 py-2 text-(--g-bg) frame-sm:gap-1 frame-sm:px-4 frame-sm:py-3"
    >
      <span className="relative flex items-center gap-1.5 text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold uppercase tracking-[0.06em]">
        <GameAsset
          slot={`coinflip-call-${side}`}
          data={{ size: 16 }}
          className="size-4"
          fallback={
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
              <path d={isHeads ? CROWN_PATH : STAR_PATH} />
            </svg>
          }
        />
        {sideLabel(side)}
      </span>
      <span className="relative font-(family-name:--g-font-heading) text-(length:--g-text-xl) font-bold tabular-nums leading-none frame-sm:text-(length:--g-text-2xl)">
        ×{STEP_MULTIPLIER.toFixed(2)}
      </span>
      <span className="relative text-(length:--g-text-xs) [line-height:var(--tw-leading,var(--g-lh-xs))] font-bold opacity-75">50% chance</span>
    </Tile3D>
  );
}

/** Row of mini coins: completed steps, the cash-out step and the next ones. */
function StreakRow({ steps, active }: { steps: number; active: boolean }) {
  const start = Math.max(1, steps - 2);
  const slots = Array.from({ length: 6 }, (_, i) => start + i);
  const compact = useCompactStage();
  return (
    <div className="mt-4 flex items-end justify-center gap-1 frame-sm:mt-6 frame-sm:gap-3" aria-label="Streak">
      {slots.map((n) => {
        const done = n <= steps;
        const cash = active && n === steps;
        const next = n === steps + 1;
        return (
          <div key={n} className="flex w-11 flex-col items-center gap-1 frame-sm:w-12 frame-sm:gap-1.5">
            <div
              className={cn(
                'relative transition-transform duration-300',
                cash && '-translate-y-1.5 scale-110',
              )}
            >
              {done ? (
                <div
                  style={
                    cash
                      ? {
                          filter:
                            'drop-shadow(0 0 10px color-mix(in oklab, var(--g-gold) calc(100% * var(--g-glow)), transparent))',
                        }
                      : undefined
                  }
                >
                  <Coin3D
                    size={compact ? 26 : 30}
                    thickness={compact ? 5 : 6}
                    tone="gold"
                    front={<MiniFace side="heads" />}
                    back={<MiniFace side="tails" />}
                  />
                </div>
              ) : (
                <span
                  className={cn(
                    'block size-[26px] rounded-full border-2 border-dashed bg-(--g-input) frame-sm:size-[30px]',
                    next ? 'border-(--g-gold)/70' : 'border-(--g-border)',
                  )}
                  style={{ boxShadow: 'inset 0 2px 4px oklch(0 0 0 / calc(0.55 * var(--g-shadow)))' }}
                />
              )}
            </div>
            <span
              className={cn(
                'text-(length:--g-text-2xs) font-bold tabular-nums',
                cash ? 'text-(--g-gold)' : done ? 'text-(--g-fg)' : 'text-(--g-muted)',
              )}
            >
              ×{multiplierFor(n).toFixed(2)}
            </span>
            <span
              className={cn('h-0.5 w-6 rounded-full', cash ? 'bg-(--g-gold)' : 'bg-transparent')}
            />
          </div>
        );
      })}
    </div>
  );
}

export function CoinflipStage() {
  const isAuthed = useGameAuthed();
  const status = useCoinflipStore((s) => s.status);
  const multiplier = useCoinflipStore((s) => s.multiplier);
  const steps = useCoinflipStore((s) => s.steps);
  const bet = useCoinflipStore((s) => s.bet);
  const lastResult = useCoinflipStore((s) => s.lastResult);
  const call = useCoinflipStore((s) => s.call);
  const isRequesting = useCoinflipStore((s) => s.isRequesting);
  const pendingPick = useCoinflipStore((s) => s.pendingPick);

  const [authOpen, setAuthOpen] = useState(false);

  const isFlipping = status === 'flipping';
  const isPlaying = status === 'playing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const callsDisabled = isFlipping || isRequesting;
  const cashOutValue = bet * multiplier;
  const nextStepMult = multiplierFor(steps + 1);

  const handleCall = (side: CoinSide) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (callsDisabled) return;
    call(side);
  };

  const subtitle = isFlipping
    ? 'Coin in the air…'
    : isPlaying
      ? `${steps} correct · cash out to bank $${formatMoney(cashOutValue)} · next pays ${formatMultiplier(nextStepMult)}`
      : showResult && lastResult
        ? isWin
          ? `Cashed out at ${formatMultiplier(lastResult.multiplier)} after ${lastResult.steps} flip${lastResult.steps === 1 ? '' : 's'}`
          : `Busted on flip ${lastResult.steps + 1}`
        : 'Call Heads or Tails — each correct call compounds your bet';

  return (
    <>
      <Coin />

      <div className="mt-3 grid w-full max-w-[420px] grid-cols-2 gap-3 pb-2 frame-sm:mt-4 frame-sm:gap-4">
        <CallPad
          side="heads"
          disabled={callsDisabled}
          dimmed={isFlipping && pendingPick === 'tails'}
          onClick={() => handleCall('heads')}
        />
        <CallPad
          side="tails"
          disabled={callsDisabled}
          dimmed={isFlipping && pendingPick === 'heads'}
          onClick={() => handleCall('tails')}
        />
      </div>

      <StreakRow steps={steps} active={isPlaying} />

      <GameParagraph
        variant="hint"
        className="mt-3 flex min-h-10 max-w-[440px] items-center justify-center px-3 text-center frame-sm:mt-4"
      >
        {subtitle}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.steps}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Cashed out' : 'Busted'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? `@ ${formatMultiplier(lastResult?.multiplier ?? 0)}` : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
