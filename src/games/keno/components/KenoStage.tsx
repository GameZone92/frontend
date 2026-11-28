import { useMemo, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import {
  AuthPromptHost,
  GameAsset,
  Gem3D,
  Tile3D,
  GameParagraph,
  StageResultToast,
  StageStatus,
  cn,
  formatMoney,
  formatMultiplier,
  useGameAuthed,
} from '../../core';
import '../skin.css';
import { useKenoStore } from '../store/kenoStore';
import { TOTAL_NUMBERS, multipliersFor } from '../utils/keno';

export type CellVisual = 'default' | 'picked' | 'drawn' | 'hit' | 'miss';

export interface CellProps {
  number: number;
  visual: CellVisual;
  disabled: boolean;
  onClick: () => void;
}

// Landing animation per visual state. The wrapper keeps its identity (no `key`), so
// the button inside is never remounted and keeps keyboard focus when its state changes.
const CELL_REST = { y: 0, opacity: 1, scale: 1 };
const CELL_LAND = { y: [-18, 0], opacity: [0, 1], scale: [0.8, 1] };
const CELL_VARIANTS = {
  default: CELL_REST,
  picked: CELL_REST,
  drawn: CELL_LAND,
  hit: CELL_LAND,
  miss: CELL_LAND,
} satisfies Record<CellVisual, object>;

/** One number of the 8x5 board (store-free; also used by the fair frame). */
export function Cell({ number, visual, disabled, onClick }: CellProps) {
  const isHit = visual === 'hit';
  const isMiss = visual === 'miss';
  const isDrawn = visual === 'drawn';

  return (
    <motion.div
      className="relative aspect-square w-full"
      variants={CELL_VARIANTS}
      initial={false}
      animate={visual}
      transition={{ type: 'spring', stiffness: 420, damping: 15 }}
    >
      <Tile3D
        onClick={onClick}
        disabled={disabled}
        aria-label={`Number ${number}`}
        aria-pressed={visual === 'picked' || isMiss || isHit}
        tone={visual === 'picked' || isMiss ? 'accent' : 'neutral'}
        state={isHit || isDrawn ? 'sunk' : isMiss ? 'dim' : 'idle'}
        lift={5}
        style={
          isHit
            ? ({ '--tile': 'color-mix(in oklab, var(--g-keno-hit, var(--g-success)) 40%, var(--g-surface-3))' } as CSSProperties)
            : undefined
        }
        className={cn(
          'flex size-full flex-col items-center justify-center text-(length:--g-text-sm) [line-height:var(--tw-leading,var(--g-lh-sm))] font-bold tabular-nums frame-sm:text-(length:--g-text-base) frame-sm:[line-height:var(--tw-leading,var(--g-lh-base))]',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-(--g-accent)/70 disabled:cursor-default',
          visual === 'default' && 'text-(--g-fg)/80',
          visual === 'picked' && 'text-(--g-bg)',
          isDrawn && 'text-(--g-muted)',
          isMiss && 'text-(--g-fg)/70',
          isHit && 'text-(--g-fg)',
        )}
      >
        {isHit ? (
          <>
            <GameAsset
              slot="keno-hit"
              data={{ number }}
              className="size-[52%]"
              fallback={<Gem3D tone="success" size={26} className="size-[52%]" />}
            />
            <span className="relative z-10 -mt-0.5 text-(length:--g-text-2xs) leading-none text-(--g-fg) frame-sm:text-(length:--g-text-2xs)">
              {number}
            </span>
          </>
        ) : (
          <span className="relative z-10">{number}</span>
        )}
        {isDrawn ? (
          <GameAsset
            slot="keno-ball"
            data={{ number }}
            className="pointer-events-none absolute inset-0 size-full"
            fallback={
              <span
                aria-hidden
                className="absolute bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[color:var(--g-keno-drawn,var(--g-info))]"
              />
            }
          />
        ) : null}
        {isMiss ? (
          <GameAsset
            slot="keno-miss-mark"
            data={{ number }}
            className="pointer-events-none absolute left-[18%] top-[18%] size-[64%]"
            fallback={
              <span
                aria-hidden
                className="pointer-events-none absolute inset-2 rotate-[-22deg] rounded-sm border-t-2 border-[color:color-mix(in_oklab,var(--g-keno-miss,var(--g-danger))_70%,transparent)]"
              />
            }
          />
        ) : null}
      </Tile3D>

      {isHit ? (
        <motion.span
          aria-hidden
          initial={{ opacity: 0.8, scale: 0.7 }}
          animate={{ opacity: 0, scale: 1.7 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="g-keno-hit-ring pointer-events-none absolute inset-0 rounded-xl"
        />
      ) : null}
    </motion.div>
  );
}

/** READY / DRAWING / WIN / NO WIN pill for the stage header. */
export function KenoStatus() {
  const status = useKenoStore((s) => s.status);
  const revealCount = useKenoStore((s) => s.revealCount);
  const drawnCount = useKenoStore((s) => s.drawn.length);
  const lastResult = useKenoStore((s) => s.lastResult);
  if (status === 'drawing') {
    return (
      <StageStatus tone="info" live>
        Drawing · {revealCount}/{drawnCount}
      </StageStatus>
    );
  }
  if (lastResult == null) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">No win</StageStatus>
  );
}

export function KenoStage() {
  const isAuthed = useGameAuthed();
  const status = useKenoStore((s) => s.status);
  const picks = useKenoStore((s) => s.picks);
  const roundPicks = useKenoStore((s) => s.roundPicks);
  const drawn = useKenoStore((s) => s.drawn);
  const revealCount = useKenoStore((s) => s.revealCount);
  const lastResult = useKenoStore((s) => s.lastResult);
  const roundRisk = useKenoStore((s) => s.roundRisk);
  const risk = useKenoStore((s) => s.risk);
  const togglePick = useKenoStore((s) => s.togglePick);

  const [authOpen, setAuthOpen] = useState(false);

  const isDrawing = status === 'drawing';
  const showResult = status === 'idle' && lastResult != null;
  const isWin = lastResult?.kind === 'win';

  const revealedDrawn = useMemo(() => {
    if (drawn.length === 0) return new Set<number>();
    return new Set(drawn.slice(0, Math.min(revealCount, drawn.length)));
  }, [drawn, revealCount]);

  const activePicks = drawn.length > 0 ? roundPicks : picks;
  const pickedSet = useMemo(() => new Set(activePicks), [activePicks]);

  const drawComplete = drawn.length > 0 && revealCount >= drawn.length;

  const visualFor = (n: number): CellVisual => {
    const wasDrawn = revealedDrawn.has(n);
    const isPicked = pickedSet.has(n);
    if (wasDrawn && isPicked) return 'hit';
    if (wasDrawn) return 'drawn';
    if (isPicked && drawComplete) return 'miss';
    if (isPicked) return 'picked';
    return 'default';
  };

  const stripRisk = isDrawing || drawn.length > 0 ? roundRisk : risk;
  const stripPicksCount = isDrawing || drawn.length > 0 ? roundPicks.length : picks.length;
  const stripMults = useMemo(
    () => multipliersFor(stripRisk, stripPicksCount),
    [stripRisk, stripPicksCount],
  );
  const currentHitCount = useMemo(() => {
    if (revealedDrawn.size === 0) return 0;
    let h = 0;
    for (const p of activePicks) if (revealedDrawn.has(p)) h += 1;
    return h;
  }, [revealedDrawn, activePicks]);

  const handleCellClick = (n: number) => {
    if (!isAuthed) {
      setAuthOpen(true);
      return;
    }
    if (isDrawing) return;
    togglePick(n);
  };

  return (
    <>
      <div className="flex w-full max-w-[560px] flex-col items-center gap-5">
        <div className="g-keno-tray w-full p-3 frame-sm:p-4">
          <div className="grid grid-cols-8 gap-1.5 frame-sm:gap-2.5">
            {Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1).map((n) => (
              <Cell
                key={n}
                number={n}
                visual={visualFor(n)}
                disabled={isDrawing}
                onClick={() => handleCellClick(n)}
              />
            ))}
          </div>
        </div>

        {stripMults.length > 0 ? (
          <div className="flex w-full flex-wrap justify-center gap-x-2 gap-y-3 pb-1 [&>.g-tile3d]:w-fit">
            {stripMults.map((m, hits) => {
              const active = drawn.length > 0 && hits === currentHitCount;
              const isPayout = m > 0;
              return (
                <Tile3D
                  as="div"
                  key={hits}
                  tone={active && isPayout ? 'success' : 'neutral'}
                  lift={active ? 5 : 3}
                  radius={10}
                  className={cn(
                    active && 'g-keno-ladder-active',
                    'flex w-16 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-center frame-sm:w-[72px]',
                    active ? (isPayout ? 'text-(--g-success-fg)' : 'text-(--g-fg)') : isPayout ? 'text-(--g-fg)/80' : 'text-(--g-muted)/60',
                  )}
                  style={isPayout || active ? undefined : { opacity: 0.6 }}
                >
                  <span className="relative z-10 text-(length:--g-text-2xs) font-bold uppercase tracking-[0.06em] opacity-70">
                    {hits} hit{hits === 1 ? '' : 's'}
                  </span>
                  <span className="relative z-10 text-(length:--g-text-xs) font-bold tabular-nums leading-none">
                    {formatMultiplier(m)}
                  </span>
                </Tile3D>
              );
            })}
          </div>
        ) : null}
      </div>

      <GameParagraph variant="hint" className="mt-3 flex min-h-10 max-w-[560px] items-center justify-center px-3 text-center">
        {isDrawing
          ? `Drawing ${drawn.length} numbers — ${revealCount} revealed`
          : showResult && lastResult
            ? isWin
              ? `${lastResult.hits} hit${lastResult.hits === 1 ? '' : 's'} — paid ${formatMultiplier(lastResult.multiplier)}`
              : `${lastResult.hits} hit${lastResult.hits === 1 ? '' : 's'} — no payout this round`
            : picks.length === 0
              ? 'Tap up to 10 numbers, then start the draw'
              : `${picks.length} pick${picks.length === 1 ? '' : 's'} selected — start when ready`}
      </GameParagraph>

      <StageResultToast
        show={showResult}
        resultKey={`${lastResult?.kind}-${lastResult?.multiplier}-${lastResult?.hits}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Paid out' : 'No payout'}
        value={`${isWin ? '+' : '−'}$${formatMoney(lastResult?.amount ?? 0)}`}
        detail={isWin ? formatMultiplier(lastResult?.multiplier ?? 0) : undefined}
      />

      <AuthPromptHost open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
