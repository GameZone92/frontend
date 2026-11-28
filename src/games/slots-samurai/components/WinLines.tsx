import { memo, useEffect, useMemo, useState, type RefObject } from 'react';
import { cn } from '../../core';
import { PAYLINES, SYMBOLS, slotEngine, type LineWin } from '../engine';
import { cellKey } from './paylineGeometry';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Geometry {
  width: number;
  height: number;
  /** Every cell's box on the board (reel:row → box), measured from the symbol elements. */
  cells: Map<string, Box>;
}

const REELS = slotEngine.config.reels;
const ROWS = slotEngine.config.rows;
const ALL_KEYS = Array.from({ length: REELS * ROWS }, (_, i) => cellKey(Math.floor(i / ROWS), i % ROWS));

/** Frames to wait for every cell to be on screen (a reel can finish landing a frame after the win is settled). */
const MAX_TRIES = 60;
/** All winning lines together first, then each one on its own, in turn, until the next spin. */
const ALL_LINES_MS = 1600;
const ONE_LINE_MS = 1150;

const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const toPath = (pts: { x: number; y: number }[]) => `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}`;

/**
 * The winning paylines, drawn in two SVGs on the board.
 *
 * Each winning line follows its configured payline across all five reels, from
 * the centre of the symbol on reel 1 to the centre of the symbol on reel 5,
 * through the exact centre of the symbol on every reel. The lines run behind the
 * symbols, so a line shows only between the icons it connects and never reaches
 * the board's sides; a frame over the symbols marks each matching one. Every
 * line has the same colour (see .ss-winlines). With several winning lines, all
 * are shown together, then each in turn with the others faded, until the next spin.
 *
 * Positions are measured from the actual symbol cells (relative to the board),
 * when the win changes and whenever the board is resized (ResizeObserver),
 * never with fixed coordinates.
 */

/**
 * A resting cell's box, relative to the board, as laid out. A winning cell
 * pulses, bounces or tilts (a transform), which moves its on-screen box by a
 * few pixels, so it is measured through its strip: the strip never moves at
 * rest, and its cells stack in equal rows.
 */
function layoutBox(cell: HTMLElement, board: DOMRect): Box {
  const strip = cell.parentElement;
  if (!strip) {
    const r = cell.getBoundingClientRect();
    return { x: r.left - board.left, y: r.top - board.top, w: r.width, h: r.height };
  }
  const rows = [...strip.querySelectorAll(':scope > [data-cell]')];
  const s = strip.getBoundingClientRect();
  const h = s.height / rows.length;
  const row = rows.indexOf(cell);
  return { x: s.left - board.left, y: s.top - board.top + row * h, w: s.width, h };
}

export const WinLines = memo(function WinLines({
  boardRef,
  wins,
  active,
}: {
  boardRef: RefObject<HTMLDivElement | null>;
  wins: readonly LineWin[];
  /** True once the spin's result is confirmed and its win is on show. */
  active: boolean;
}) {
  const winKey = wins.map((w) => `${w.lineIndex}:${w.count}`).join('/');
  const [geometry, setGeometry] = useState<{ key: string; g: Geometry } | null>(null);
  const [focus, setFocus] = useState<{ key: string; index: number }>({ key: '', index: -1 });

  // Measure every cell of the board, now and on every resize.
  useEffect(() => {
    const board = boardRef.current;
    if (!active || !board || wins.length === 0) return undefined;
    let raf = 0;
    let tries = 0;
    const measure = () => {
      const box = board.getBoundingClientRect();
      const cells = new Map<string, Box>();
      for (const key of ALL_KEYS) {
        const el = board.querySelector<HTMLElement>(`[data-cell="${key}"]`);
        if (!el) {
          // A reel is still landing: try again next frame.
          if (tries++ < MAX_TRIES) raf = requestAnimationFrame(measure);
          return;
        }
        cells.set(key, layoutBox(el, box));
      }
      setGeometry({ key: winKey, g: { width: box.width, height: box.height, cells } });
    };
    // Measure on the next frame, and once more when any layout transition triggered by the change has settled.
    let settle = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      tries = 0;
      raf = requestAnimationFrame(measure);
      settle = window.setTimeout(() => {
        tries = 0;
        raf = requestAnimationFrame(measure);
      }, 450);
    };
    // Fires once on observe (the first measurement), then whenever the board, a panel or a reel changes size:
    // a container query can move the cells inside a board whose own size stays the same.
    const observer = new ResizeObserver(schedule);
    observer.observe(board);
    board.querySelectorAll('.ss-panel, .ss-reel').forEach((el) => observer.observe(el));
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [active, wins.length, winKey, boardRef]);

  // Line cycle: all together, then one at a time (only when there is more than one).
  useEffect(() => {
    if (!active || wins.length < 2) return undefined;
    let index = -1;
    let timer = window.setTimeout(function step() {
      index = index + 1 >= wins.length ? -1 : index + 1;
      setFocus({ key: winKey, index });
      timer = window.setTimeout(step, index === -1 ? ALL_LINES_MS : ONE_LINE_MS);
    }, ALL_LINES_MS);
    return () => window.clearTimeout(timer);
  }, [active, wins.length, winKey]);

  const lines = useMemo(() => {
    const g = geometry?.key === winKey ? geometry.g : null;
    if (!g) return [];
    return wins.map((w) => {
      const pattern = PAYLINES[w.lineIndex]!;
      const boxes = pattern.map((row, reel) => g.cells.get(cellKey(reel, row))!);
      const first = boxes[0]!;
      return {
        key: `${w.lineIndex}`,
        // Centre to centre only: its ends sit under the first and last symbols, never at the board's edges.
        path: toPath(boxes.map(centre)),
        frames: w.cells.map(([reel, row]) => g.cells.get(cellKey(reel, row))!),
        stroke: Math.max(3, Math.min(first.w, first.h) * 0.045),
        label: `Line ${w.lineIndex + 1}: ${w.count}× ${SYMBOLS[w.symbol].name}`,
      };
    });
  }, [geometry, winKey, wins]);

  if (!active || lines.length === 0 || !geometry) return null;
  const { width, height } = geometry.g;
  const focused = focus.key === winKey ? focus.index : -1;
  // The focused line is drawn last, on top of the others.
  const order = lines.map((_, i) => i).sort((a, b) => (a === focused ? 1 : b === focused ? -1 : 0));
  const stateOf = (i: number) => (focused === -1 ? '' : focused === i ? 'is-focus' : 'is-dim');
  const viewBox = `0 0 ${width} ${height}`;

  return (
    <>
      {/* The lines, behind the symbols (over the panels, under the reels). */}
      <svg className="ss-winlines is-lines" width={width} height={height} viewBox={viewBox} aria-hidden focusable="false">
        {order.map((i) => {
          const l = lines[i]!;
          return (
            <g key={l.key} className={cn('ss-payline', stateOf(i))} style={{ ['--delay' as string]: `${i * 90}ms` }}>
              <title>{l.label}</title>
              <path className="ss-payline-edge" d={l.path} strokeWidth={l.stroke + 3} pathLength={1} />
              <path className="ss-payline-core" d={l.path} strokeWidth={l.stroke} pathLength={1} />
            </g>
          );
        })}
      </svg>
      {/* The frames round each line's matching symbols, over the symbols. */}
      <svg className="ss-winlines is-frames" width={width} height={height} viewBox={viewBox} aria-hidden focusable="false">
        {order.map((i) => {
          const l = lines[i]!;
          return (
            <g key={l.key} className={cn('ss-payline', stateOf(i))}>
              {l.frames.map((b, k) => {
                const inset = Math.min(b.w, b.h) * 0.06;
                return (
                  <rect
                    key={k}
                    className="ss-payline-frame"
                    x={b.x + inset}
                    y={b.y + inset}
                    width={b.w - inset * 2}
                    height={b.h - inset * 2}
                    rx={Math.min(b.w, b.h) * 0.16}
                    strokeWidth={l.stroke * 0.6}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
    </>
  );
});
