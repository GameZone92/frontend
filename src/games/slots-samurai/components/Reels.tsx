import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../core';
import { MOTION, reelMotion, slamMotion } from '../animation/animationManager';
import { slotEngine, spinPath, type Grid, type SymbolId } from '../engine';
import { INITIAL_GRID, useSlotsSamuraiStore } from '../store/slotsSamuraiStore';
import { cellKey } from './paylineGeometry';
import { SymbolArt } from './SymbolArt';
import { SYMBOL_ANIMATION } from './symbolAnimation';
import { rasterUrl } from './symbolRaster';
import { useWinDisplay } from './useWinDisplay';
import { WinLines } from './WinLines';

const ROWS = slotEngine.config.rows;
const REELS = slotEngine.config.reels;

/** One keyframe per display frame: the sampled curve is indistinguishable from the exact one. */
const KEYFRAME_STEP_MS = 1000 / 60;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Transform that puts column entry 1 (the top of the final window) `offset`
 * cells below the window top. Percentages are of the column's own height, so
 * the animation stays right if the board is resized mid-spin.
 */
const columnTransform = (offset: number, length: number) => `translate3d(0, ${(-(1 + offset) * 100) / length}%, 0)`;

/**
 * The cells of a spinning column as markup, written into the DOM in one go (not
 * a React tree of hundreds of nodes). Each cell is a plain <img> of the symbol's
 * pre-rendered picture, or the sprite until the pictures are ready. The values
 * are symbol ids and blob URLs only.
 */
function columnMarkup(column: readonly SymbolId[]): string {
  return column
    .map((symbol) => {
      const url = rasterUrl(symbol);
      return url
        ? `<img class="ss-ccell" src="${url}" alt="" draggable="false" decoding="sync">`
        : `<div class="ss-ccell"><svg class="ss-symbol" viewBox="0 0 100 100" aria-hidden="true" focusable="false" overflow="visible"><use href="#ss-sym-${symbol}"></use></svg></div>`;
    })
    .join('');
}

/** Samples a motion curve (offset in cells over `duration` ms) into compositor keyframes. */
function keyframesOf(offsetAt: (t: number) => number, duration: number, length: number): Keyframe[] {
  const count = Math.max(2, Math.ceil(duration / KEYFRAME_STEP_MS));
  return Array.from({ length: count + 1 }, (_, i) => ({
    offset: i / count,
    transform: columnTransform(offsetAt((duration * i) / count), length),
  }));
}

interface SpinPlan {
  no: number;
  from: readonly SymbolId[];
  strip: readonly SymbolId[];
  stop: number;
  startedAt: number;
  duration: number;
}

interface ReelProps {
  index: number;
  /** Symbols shown at rest (top to bottom). */
  final: readonly SymbolId[];
  /** Spin to animate, or null at rest. */
  spin: SpinPlan | null;
  slam: { at: number; stop: number } | null;
  anticipating: boolean;
  /** Per-row highlight: 'win' (in a winning combination), 'wild' (a Wild that completed one), or null. */
  marks: ('win' | 'wild' | null)[];
  landed: boolean;
  /** The store has this reel at rest (its scheduled stop has passed). */
  stopped: boolean;
}

/**
 * One reel. While spinning it scrolls through its real strip, from the window
 * it showed before to the stop the engine already chose.
 *
 * The whole column of symbols the reel will pass is written into the DOM once
 * when the spin starts (plain images, see columnMarkup), and moved by a single
 * Web Animations transform animation sampled from the AnimationManager's motion
 * curve. The browser runs that animation on the compositor, so the reel keeps
 * turning smoothly even while the main thread is busy (React renders, timers,
 * sounds), and nothing is re-rendered or repainted per frame. The animation is
 * pinned to the spin's start time, so a late effect never delays a reel's stop.
 * At rest the reel renders its three symbols in full (with their win
 * animations), in exactly the cells the column ended on.
 */
const Reel = memo(function Reel({ index, final, spin, slam, anticipating, marks, landed, stopped }: ReelProps) {
  const columnRef = useRef<HTMLDivElement>(null);
  const [restingNo, setRestingNo] = useState(0);
  const spinning = spin !== null && restingNo !== spin.no;

  const plan = useMemo(() => {
    if (!spin) return null;
    // The reels kick off in a ripple, left to right; every reel still stops at its scheduled time.
    const lead = Math.min(index * MOTION.startStaggerMs, spin.duration * 0.3);
    const motion = reelMotion(spin.duration - lead, ROWS, MOTION);
    const len = spin.strip.length;
    // Top to bottom: the symbol above the final window (seen in the settle bounce), the final window and the
    // strip symbols that passed before it, the old window, and one symbol below it (seen in the kick back).
    const column: SymbolId[] = [
      spin.strip[(spin.stop - 1 + len) % len]!,
      ...spinPath(spin.strip, spin.stop, ROWS + motion.filler),
      ...spin.from,
      spin.strip[(spin.stop + ROWS + motion.filler) % len]!,
    ];
    return { motion, column, lead };
  }, [spin, index]);

  // Slam stop for this reel, in ms on the reel's own clock (null: none, or the reel had already stopped).
  const slamLocal = spin && plan && slam && slam.stop > slam.at + 1 ? { at: Math.max(0, slam.at - plan.lead), stop: slam.stop - plan.lead } : null;
  const slamAt = slamLocal?.at ?? null;
  const slamStop = slamLocal?.stop ?? null;

  // The column's cells, written once per spin (before the animation effect below, and before paint).
  useLayoutEffect(() => {
    const el = columnRef.current;
    if (!spinning || !plan || !el) return;
    el.innerHTML = columnMarkup(plan.column);
  }, [spinning, plan]);

  useLayoutEffect(() => {
    if (!spinning || !plan || !spin) return undefined;
    const el = columnRef.current;
    const { motion, column, lead } = plan;
    const length = column.length;
    const land = () => setRestingNo(spin.no);
    if (!el || typeof el.animate !== 'function') {
      // No Web Animations: show the result when the reel is due to stop.
      const t = window.setTimeout(land, Math.max(0, spin.startedAt + spin.duration - performance.now()));
      return () => window.clearTimeout(t);
    }

    // The path: the reel's own motion, or after a slam the quick settle from wherever it was.
    let duration = motion.duration;
    let offsetAt = motion.offsetAt;
    if (slamAt !== null && slamStop !== null) {
      const from = motion.offsetAt(slamAt);
      const settle = slamMotion(from, slamStop - slamAt);
      duration = Math.max(slamStop, slamAt + 1);
      offsetAt = (t) => (t < slamAt ? motion.offsetAt(t) : settle(t - slamAt));
    }
    const keyframes = prefersReducedMotion()
      ? [{ transform: columnTransform(motion.distance, length) }, { transform: columnTransform(0, length) }]
      : keyframesOf(offsetAt, duration, length);
    const animation = el.animate(keyframes, {
      duration,
      fill: 'both',
      easing: prefersReducedMotion() ? 'steps(1, end)' : 'linear',
    });
    // Pinned to the spin's clock (document timeline = performance.now()), so the reel lands on time however late this runs.
    animation.startTime = spin.startedAt + lead;
    animation.onfinish = land;
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [spinning, plan, spin, slamAt, slamStop]);

  // Safety net: once the store has this reel at rest, it lands even if the animation's finish event never came
  // (a hidden tab, a cancelled animation). Shortly after the scheduled end, so it never cuts the settle short.
  useLayoutEffect(() => {
    if (!spinning || !stopped || !spin || !plan) return undefined;
    const end = spin.startedAt + plan.lead + (slamStop ?? plan.motion.duration);
    const t = window.setTimeout(() => setRestingNo(spin.no), Math.max(0, end - performance.now()) + 60);
    return () => window.clearTimeout(t);
  }, [spinning, stopped, spin, plan, slamStop]);

  return (
    <div className={cn('ss-reel', anticipating && 'is-anticipating', landed && 'is-landed')} data-reel={index}>
      {/*
        Distinct keys: the column and the strip must be different elements. The column's cells are written with
        innerHTML (React does not know them), so if React reused the column's element as the strip they would stay
        in it, above the real cells, and the reel would show the wrong symbols.
      */}
      {spinning && plan ? (
        <div
          key="column"
          ref={columnRef}
          className="ss-column"
          style={{
            height: `${(plan.column.length * 100) / ROWS}%`,
            transform: columnTransform(plan.motion.distance, plan.column.length),
            ['--len' as string]: plan.column.length,
          }}
        />
      ) : (
        <div key="strip" className="ss-strip">
          {final.map((symbol, i) => {
            const mark = marks[i] ?? null;
            return (
              <div
                key={`${i}-${symbol}`}
                data-cell={cellKey(index, i)}
                className={cn(
                  'ss-cell',
                  `is-${symbol.toLowerCase()}`,
                  (mark === 'win' || mark === 'wild') && cn('is-win', SYMBOL_ANIMATION[symbol]),
                  mark === 'wild' && 'is-wild-win',
                )}
              >
                <SymbolArt id={symbol} className="ss-symbol" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

/** The 5 × 3 reel window with the winning paylines drawn over it. */
export function Reels() {
  const boardRef = useRef<HTMLDivElement>(null);
  const round = useSlotsSamuraiStore((s) => s.game.current);
  const state = useSlotsSamuraiStore((s) => s.game.state);
  const spinNo = useSlotsSamuraiStore((s) => s.spinNo);
  const fromGrid = useSlotsSamuraiStore((s) => s.fromGrid);
  const startedAt = useSlotsSamuraiStore((s) => s.spinStartedAt);
  const timeline = useSlotsSamuraiStore((s) => s.timeline);
  const slam = useSlotsSamuraiStore((s) => s.slam);
  const stoppedReels = useSlotsSamuraiStore((s) => s.stoppedReels);

  const grid: Grid = round?.outcome.grid ?? INITIAL_GRID;
  const live = state === 'SPINNING' || state === 'STOPPING';
  const { wins, showWins } = useWinDisplay();

  // Only the symbols in a winning combination are highlighted (Wilds that completed one glow brighter).
  const marks = useMemo(() => {
    const out: ('win' | 'wild' | null)[][] = Array.from({ length: REELS }, () => new Array(ROWS).fill(null));
    if (!showWins) return out;
    wins.forEach((w) => w.cells.forEach(([r, row]) => (out[r]![row] = 'win')));
    wins.forEach((w) => w.wildCells.forEach(([r, row]) => (out[r]![row] = 'wild')));
    return out;
  }, [showWins, wins]);

  // Scatters that landed (two or more) pulse once their reel stops.
  const landed = useMemo(() => {
    const out = new Array<boolean>(REELS).fill(false);
    if (!round) return out;
    round.outcome.scatter.cells.forEach(([r]) => (out[r] = round.outcome.scatter.count >= 2));
    return out;
  }, [round]);

  // Keyed on the outcome's stops (stable for the whole spin), not on the round object (it changes once credited).
  const mode = round?.mode;
  const stops = round?.outcome.stops;
  const spins = useMemo(() => {
    if (!mode || !stops || !timeline || spinNo === 0) return null;
    return slotEngine.strips[mode].map((strip, i) => ({
      no: spinNo,
      from: fromGrid[i] ?? [],
      strip,
      stop: stops[i] ?? 0,
      startedAt,
      duration: timeline.reelStops[i]!,
    }));
  }, [mode, stops, timeline, spinNo, fromGrid, startedAt]);

  const reel = (i: number) => (
    <Reel
      key={i}
      index={i}
      final={grid[i]!}
      spin={spins?.[i] ?? null}
      slam={slam ? { at: slam.at, stop: slam.stops[i]! } : null}
      anticipating={live && !!timeline?.anticipation[i] && i === stoppedReels}
      marks={marks[i]!}
      landed={i < stoppedReels && landed[i]!}
      stopped={!live || i < stoppedReels}
    />
  );
  const centre = Array.from({ length: REELS - 2 }, (_, k) => k + 1);

  // Stepped board: the outer reels sit in narrower, shorter panels; the middle reels share one tall panel.
  // Purely visual: every reel still shows its 3 rows of the 5 × 3 result.
  return (
    <div ref={boardRef} className={cn('ss-reels', live && 'is-live', showWins && 'has-wins')}>
      <div className="ss-panel is-side is-left">{reel(0)}</div>
      <div className="ss-panel is-centre">{centre.map(reel)}</div>
      <div className="ss-panel is-side is-right">{reel(REELS - 1)}</div>
      {/* The paylines run behind the symbols they connect; their frames sit over them (see .ss-winlines). */}
      <WinLines boardRef={boardRef} wins={wins} active={showWins} />
    </div>
  );
}
