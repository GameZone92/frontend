import { useEffect, useMemo, useRef, useState } from 'react';
import {
  StageResultToast,
  StageStatus,
  formatMoney,
  formatMultiplier,
  useGameAssetUrl,
  useSkinVars,
} from '../../core';
import { usePlinkoStore } from '../store/plinkoStore';
import { multipliersFor, slotTone } from '../utils/plinko';
import {
  HOLE_RIM,
  HOLE_SQUASH,
  RELEASE_Y,
  SLOT_GAP,
  SLOT_HEIGHT,
  ballRadius,
  boardCenterX,
  boardHeight,
  boardWidth,
  buildPegs,
  createBall,
  detectSlot,
  pegRadius,
  pegSpacingX,
  holeRadius,
  holeY,
  slotCenterX,
  slotsY,
  step,
  type Ball,
} from '../utils/physics';
import { PLINKO_VARS } from '../theme';

const SLOT_PULSE_FRAMES = 30;

interface SlotPulse {
  index: number;
  framesLeft: number;
}

type Tone = ReturnType<typeof slotTone>;
type RGB = readonly [number, number, number];

/** Everything the canvas draws with, resolved from the `--g-plinko-*` variables. */
interface Palette {
  /** `--g-finish: flat`: solid shapes only (no gradients, highlights, bevels, glow, shadows). */
  flat: boolean;
  font: string;
  outline: string;
  outlineW: number;
  boardTop: string;
  boardBottom: string;
  recess: number;
  rim: string;
  railLight: string;
  railDark: string;
  peg: string;
  pegHighlight: string;
  pegShade: string;
  pegShadow: string;
  slotShine: string;
  slotPulse: string;
  ballLight: string;
  ballMid: string;
  ballDark: string;
  ballGlow: string;
  ballTrail: string;
  ballHighlight: string;
  ballShadow: string;
  slots: Record<Tone, { fill: string; rgb: RGB; text: string }>;
  pegImg: HTMLImageElement | null;
  ballImg: HTMLImageElement | null;
  bucketImg: HTMLImageElement | null;
}

const VAR_NAMES = Object.keys(PLINKO_VARS) as (keyof typeof PLINKO_VARS)[];

let probe: CanvasRenderingContext2D | null = null;
/** Any CSS colour (hex, rgb, oklch, color-mix …) → [r, g, b], or null when the browser rejects it. */
function parseColor(css: string): RGB | null {
  if (typeof document === 'undefined') return null;
  if (!probe) {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    probe = c.getContext('2d', { willReadFrequently: true });
  }
  if (!probe) return null;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#010203';
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const d = probe.getImageData(0, 0, 1, 1).data;
  if (d[0] === 1 && d[1] === 2 && d[2] === 3 && css.trim().toLowerCase() !== '#010203') return null;
  return [d[0], d[1], d[2]];
}

/** Loads an image once and returns it when ready (null before / without a URL). */
function useLoadedImage(url: string | null): HTMLImageElement | null {
  const [loaded, setLoaded] = useState<{ url: string; img: HTMLImageElement } | null>(null);
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoaded({ url, img });
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);
  return url && loaded?.url === url ? loaded.img : null;
}

/** READY / DROPPING / WIN / MISS pill for the stage header. */
export function PlinkoStatus() {
  const activeBalls = usePlinkoStore((s) => s.activeBalls);
  const lastResult = usePlinkoStore((s) => s.lastResult);
  if (activeBalls > 0) {
    return (
      <StageStatus tone="info" live>
        Dropping · {activeBalls}
      </StageStatus>
    );
  }
  if (lastResult == null) return <StageStatus>Ready</StageStatus>;
  return lastResult.kind === 'win' ? (
    <StageStatus tone="win">Win</StageStatus>
  ) : (
    <StageStatus tone="loss">Loss</StageStatus>
  );
}

export function PlinkoStage() {
  const rows = usePlinkoStore((s) => s.rows);
  const risk = usePlinkoStore((s) => s.risk);
  const lastResult = usePlinkoStore((s) => s.lastResult);
  const lastResultId = usePlinkoStore((s) => s.history[0]?.id ?? null);
  const consumeDrops = usePlinkoStore((s) => s.consumeDrops);
  const settleBall = usePlinkoStore((s) => s.settleBall);
  const pendingDrops = usePlinkoStore((s) => s.pendingDrops);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<Ball[]>([]);
  const pulsesRef = useRef<SlotPulse[]>([]);
  const rafRef = useRef<number | null>(null);

  const pegs = useMemo(() => buildPegs(rows), [rows]);
  const multipliers = useMemo(() => multipliersFor(risk, rows), [risk, rows]);

  const W = boardWidth(rows);
  const H = boardHeight(rows);

  // skin: colours from `--g-plinko-*`, finish, optional art for ball / peg / bucket
  const vars = useSkinVars(VAR_NAMES, PLINKO_VARS);
  const pegImg = useLoadedImage(useGameAssetUrl('plinko-peg'));
  const ballImg = useLoadedImage(useGameAssetUrl('plinko-ball'));
  const bucketImg = useLoadedImage(useGameAssetUrl('plinko-bucket'));
  const varsKey = VAR_NAMES.map((n) => vars[n]).join('\u0001');
  const palette = useMemo(
    () => buildPalette(vars, { pegImg, ballImg, bucketImg }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [varsKey, pegImg, ballImg, bucketImg],
  );

  useEffect(() => {
    if (pendingDrops.length === 0) return;
    const drops = consumeDrops();
    for (const ctx of drops) {
      ballsRef.current.push(createBall(ctx.rows, ctx.bet, ctx.risk, ctx));
    }
  }, [pendingDrops, consumeDrops]);

  // Leaving the stage mid-drop: every ball's path is fixed by its seeds, so
  // finish the fall off-screen and settle it (the bet is paid and its round ends).
  useEffect(() => {
    const balls = ballsRef.current;
    return () => {
      for (const ball of balls.splice(0)) {
        if (ball.settled) continue;
        const ballPegs = buildPegs(ball.rows);
        let slot: number | null = null;
        for (let i = 0; i < 20000 && slot === null; i += 1) {
          step(ball, ballPegs);
          slot = detectSlot(ball, ball.rows);
        }
        ball.settled = true;
        usePlinkoStore
          .getState()
          .settleBall(
            {
              roundId: ball.roundId,
              bet: ball.bet,
              rows: ball.rows,
              risk: ball.risk,
              seeds: ball.seeds,
              serverSeed: ball.serverSeed,
              serverSeedHash: ball.serverSeedHash,
              clientSeed: ball.clientSeed,
              nonce: ball.nonce,
              backendPath: ball.backendPath,
              backendSlot: ball.backendSlot,
              backendMultiplier: ball.backendMultiplier,
              backendPayout: ball.backendPayout,
              serverBalance: ball.serverBalance,
            },
            slot ?? Math.round(ball.rows / 2),
          );
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const offscreen = document.createElement('canvas');
    offscreen.width = W * dpr;
    offscreen.height = H * dpr;
    const off = offscreen.getContext('2d');
    if (!off) return;
    off.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStaticLayer(off, palette, pegs, multipliers, rows, W, H);

    function loop() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(offscreen, 0, 0, W, H);

      const balls = ballsRef.current;
      for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];
        if (ball.settled) {
          balls.splice(i, 1);
          continue;
        }
        step(ball, pegs);

        const slot = detectSlot(ball, ball.rows);
        if (slot !== null) {
          ball.settled = true;
          const targetSlot = ball.backendSlot ?? slot;
          pulsesRef.current.push({ index: targetSlot, framesLeft: SLOT_PULSE_FRAMES });
          settleBall(
            {
              roundId: ball.roundId,
              bet: ball.bet,
              rows: ball.rows,
              risk: ball.risk,
              seeds: ball.seeds,
              serverSeed: ball.serverSeed,
              serverSeedHash: ball.serverSeedHash,
              clientSeed: ball.clientSeed,
              nonce: ball.nonce,
              backendPath: ball.backendPath,
              backendSlot: ball.backendSlot,
              backendMultiplier: ball.backendMultiplier,
              backendPayout: ball.backendPayout,
              serverBalance: ball.serverBalance,
            },
            targetSlot,
          );
          drawBallEmerging(ctx, palette, ball);
          balls.splice(i, 1);
          continue;
        }

        drawBallEmerging(ctx, palette, ball);
      }

      drawSlotPulses(ctx, palette, pulsesRef.current, rows, multipliers, H);
      for (let i = pulsesRef.current.length - 1; i >= 0; i--) {
        pulsesRef.current[i].framesLeft -= 1;
        if (pulsesRef.current[i].framesLeft <= 0) {
          pulsesRef.current.splice(i, 1);
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [W, H, pegs, multipliers, rows, settleBall, palette]);

  const isWin = lastResult?.kind === 'win';
  const payout = lastResult?.payout ?? 0;
  const net = lastResult ? payout - lastResult.bet : 0;

  return (
    <>
      <StageResultToast
        show={lastResult != null}
        resultKey={lastResultId ?? `${lastResult?.kind}-${lastResult?.slotIndex}-${lastResult?.payout}`}
        tone={isWin ? 'win' : 'loss'}
        label={isWin ? 'Win · Payout' : 'Loss · Payout'}
        value={`+$${formatMoney(payout)}`}
        detail={
          lastResult
            ? `${formatMultiplier(lastResult.multiplier)} · Net: ${net >= 0 ? '+' : '−'}$${formatMoney(Math.abs(net))}`
            : undefined
        }
      />

      <div
        className="relative w-full max-w-[580px] rounded-2xl"
        style={{
          boxShadow: '0 0 0 var(--g-outline-w) var(--g-outline-c)',
        }}
      >
        <canvas
          ref={canvasRef}
          className="mx-auto block"
          style={{ width: '100%', height: 'auto', aspectRatio: `${W} / ${H}` }}
        />
      </div>
    </>
  );
}

const SLOT_EDGE = 4;
const SLOT_RADIUS = 8;

const TONES: Tone[] = ['low', 'mid', 'high', 'mega'];

/** Resolves the CSS variables (with defaults) into drawable colours. */
function buildPalette(
  v: Record<keyof typeof PLINKO_VARS, string>,
  img: {
    pegImg: HTMLImageElement | null;
    ballImg: HTMLImageElement | null;
    bucketImg: HTMLImageElement | null;
  },
): Palette {
  const slots = {} as Palette['slots'];
  for (const t of TONES) {
    const fill = v[`--g-plinko-slot-${t}`];
    const rgb =
      parseColor(fill) ?? parseColor(PLINKO_VARS[`--g-plinko-slot-${t}`]) ?? ([128, 128, 128] as const);
    slots[t] = { fill, rgb, text: v[`--g-plinko-slot-${t}-text`] };
  }
  const w = Number.parseFloat(v['--g-plinko-outline-w']);
  return {
    flat: v['--g-finish'] === 'flat',
    font: v['--g-plinko-font'],
    outline: v['--g-plinko-outline'],
    outlineW: Number.isFinite(w) && w > 0 ? w : 0,
    boardTop: v['--g-plinko-board'],
    boardBottom: v['--g-plinko-board-bottom'],
    recess: Number.parseFloat(v['--g-plinko-recess']) || 0,
    rim: v['--g-plinko-rim'],
    railLight: v['--g-plinko-rail'],
    railDark: v['--g-plinko-rail-dark'],
    peg: v['--g-plinko-peg'],
    pegHighlight: v['--g-plinko-peg-highlight'],
    pegShade: v['--g-plinko-peg-shade'],
    pegShadow: v['--g-plinko-peg-shadow'],
    slotShine: v['--g-plinko-slot-shine'],
    slotPulse: v['--g-plinko-slot-pulse'],
    ballLight: v['--g-plinko-ball-light'],
    ballMid: v['--g-plinko-ball'],
    ballDark: v['--g-plinko-ball-dark'],
    ballGlow: v['--g-plinko-ball-glow'],
    ballTrail: v['--g-plinko-ball-trail'],
    ballHighlight: v['--g-plinko-ball-highlight'],
    ballShadow: v['--g-plinko-ball-shadow'],
    slots,
    ...img,
  };
}

/** Fills the board: a vertical gradient (glossy) or a solid colour (flat). */
function fillBoard(ctx: CanvasRenderingContext2D, P: Palette, H: number) {
  if (P.flat) {
    ctx.fillStyle = P.boardTop;
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.boardTop);
  g.addColorStop(1, P.boardBottom);
  ctx.fillStyle = g;
}

/** Dark recessed board with an inner shadow and two side rails. */
function drawBoard(ctx: CanvasRenderingContext2D, P: Palette, W: number, H: number) {
  fillBoard(ctx, P, H);
  roundRect(ctx, 0, 0, W, H, 16);
  ctx.fill();

  ctx.save();
  roundRect(ctx, 0, 0, W, H, 16);
  ctx.clip();
  const railW = 9;
  if (P.flat) {
    // solid rails, no recess shading
    ctx.fillStyle = P.railLight;
    ctx.fillRect(0, 0, railW, H);
    ctx.fillRect(W - railW, 0, railW, H);
  } else {
    // recess: inner shadow on top, light bounce on the bottom
    const top = ctx.createLinearGradient(0, 0, 0, 46);
    top.addColorStop(0, `rgba(0,0,0,${P.recess})`);
    top.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, 46);
    // side rails
    const left = ctx.createLinearGradient(0, 0, railW, 0);
    left.addColorStop(0, P.railLight);
    left.addColorStop(1, P.railDark);
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, railW, H);
    const right = ctx.createLinearGradient(W - railW, 0, W, 0);
    right.addColorStop(0, P.railDark);
    right.addColorStop(1, P.railLight);
    ctx.fillStyle = right;
    ctx.fillRect(W - railW, 0, railW, H);
  }
  ctx.restore();

  ctx.strokeStyle = P.rim;
  ctx.lineWidth = 1;
  roundRect(ctx, 0.5, 0.5, W - 1, H - 1, 16);
  ctx.stroke();
  if (P.outlineW > 0) {
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = P.outlineW;
    roundRect(ctx, P.outlineW / 2, P.outlineW / 2, W - P.outlineW, H - P.outlineW, 16);
    ctx.stroke();
  }
}

/**
 * The drop hole the balls come out of: a dark opening in the board with a thin
 * ring. Painted from the peg colours so every skin (glossy, flat, art) gets a
 * matching hole.
 */
function drawHole(ctx: CanvasRenderingContext2D, P: Palette, rows: number) {
  const cx = boardCenterX(rows);
  const cy = holeY(rows);
  const rx = holeRadius(rows);
  const ry = rx * HOLE_SQUASH;

  // ring
  ctx.fillStyle = P.flat ? P.peg : P.pegHighlight;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + HOLE_RIM, ry + HOLE_RIM, 0, 0, Math.PI * 2);
  ctx.fill();
  if (P.outlineW > 0) {
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = P.outlineW;
    ctx.stroke();
  }

  // the opening itself
  if (P.flat) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
  } else {
    const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = g;
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws a ball coming out of the hole: it starts small, as if rising from the
 * opening, and grows to its full size as it falls clear of it.
 */
function drawBallEmerging(ctx: CanvasRenderingContext2D, P: Palette, ball: Ball) {
  const top = holeY(ball.rows);
  const t = Math.max(0, Math.min(1, (ball.y - top) / (RELEASE_Y - top)));
  if (t >= 1) {
    drawBall(ctx, P, ball);
    return;
  }
  const s = 0.35 + 0.65 * t;
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.scale(s, s);
  ctx.translate(-ball.x, -ball.y);
  drawBall(ctx, P, ball);
  ctx.restore();
}

function drawStaticLayer(
  ctx: CanvasRenderingContext2D,
  P: Palette,
  pegs: { x: number; y: number }[],
  multipliers: number[],
  rows: number,
  W: number,
  H: number,
) {
  drawBoard(ctx, P, W, H);
  drawHole(ctx, P, rows);
  const pr = pegRadius(rows);

  // pegs: small shaded spheres lit from the top-left (flat: solid discs; art: the image)
  for (const peg of pegs) {
    if (P.pegImg) {
      ctx.drawImage(P.pegImg, peg.x - pr, peg.y - pr, pr * 2, pr * 2);
      continue;
    }
    if (P.flat) {
      ctx.fillStyle = P.peg;
    } else {
      ctx.fillStyle = P.pegShadow;
      ctx.beginPath();
      ctx.arc(peg.x + 1.2, peg.y + 1.8, pr, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(
        peg.x - pr * 0.4,
        peg.y - pr * 0.4,
        pr * 0.1,
        peg.x,
        peg.y,
        pr,
      );
      g.addColorStop(0, P.pegHighlight);
      g.addColorStop(0.45, P.peg);
      g.addColorStop(1, P.pegShade);
      ctx.fillStyle = g;
    }
    ctx.beginPath();
    ctx.arc(peg.x, peg.y, pr, 0, Math.PI * 2);
    ctx.fill();
    if (P.outlineW > 0) {
      ctx.strokeStyle = P.outline;
      ctx.lineWidth = P.outlineW;
      ctx.stroke();
    }
  }

  const sy = slotsY(rows);
  const slotW = pegSpacingX(rows) - SLOT_GAP;
  for (let i = 0; i < multipliers.length; i++) {
    const cx = slotCenterX(rows, i);
    const x = cx - slotW / 2;
    const m = multipliers[i];
    drawSlotTile(ctx, P, x, sy, slotW, SLOT_HEIGHT, m, P.slots[slotTone(m)], 0, 0);
  }
}

/** Bevelled slot tile with a visible bottom edge. `press` sinks it, `flash` lights it up. */
function drawSlotTile(
  ctx: CanvasRenderingContext2D,
  P: Palette,
  x: number,
  y: number,
  w: number,
  h: number,
  multiplier: number,
  colors: { fill: string; rgb: RGB; text: string },
  press: number,
  flash: number,
) {
  const by = y + press;
  if (P.bucketImg) {
    ctx.drawImage(P.bucketImg, x, by, w, h);
  } else if (P.flat) {
    // solid tile: no extruded edge, gradient or shine
    ctx.fillStyle = colors.fill;
    roundRect(ctx, x, y, w, h, SLOT_RADIUS);
    ctx.fill();
    if (P.outlineW > 0) {
      ctx.strokeStyle = P.outline;
      ctx.lineWidth = P.outlineW;
      ctx.stroke();
    }
  } else {
    // extruded edge
    ctx.fillStyle = shade(colors.rgb, -0.5);
    roundRect(ctx, x, y + SLOT_EDGE, w, h, SLOT_RADIUS);
    ctx.fill();
    if (P.outlineW > 0) {
      ctx.strokeStyle = P.outline;
      ctx.lineWidth = P.outlineW;
      ctx.stroke();
    }

    const grad = ctx.createLinearGradient(x, by, x, by + h);
    grad.addColorStop(0, shade(colors.rgb, 0.22));
    grad.addColorStop(0.5, colors.fill);
    grad.addColorStop(1, shade(colors.rgb, -0.12));
    ctx.fillStyle = grad;
    roundRect(ctx, x, by, w, h, SLOT_RADIUS);
    ctx.fill();
    if (P.outlineW > 0) {
      ctx.stroke();
    }

    ctx.fillStyle = P.slotShine;
    roundRect(ctx, x + 2, by + 2, w - 4, 4, 2);
    ctx.fill();
  }

  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash;
    ctx.fillStyle = P.slotPulse;
    roundRect(ctx, x, P.flat ? y : by, w, h, SLOT_RADIUS);
    ctx.fill();
    ctx.restore();
  }

  const label = formatChipLabel(multiplier);
  ctx.fillStyle = colors.text;
  const baseSize = w < 32 ? 10 : 12;
  ctx.font = `800 ${baseSize}px ${P.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, (P.flat ? y : by) + h / 2 + 1);
}

function formatChipLabel(m: number): string {
  if (m >= 100) return `${Math.round(m)}`;
  return `${m % 1 === 0 ? m : m.toFixed(1)}`;
}

function drawBall(ctx: CanvasRenderingContext2D, P: Palette, ball: Ball): void {
  const br = ballRadius(ball.rows);

  // short fading trail
  for (let i = ball.trail.length - 1; i >= 0; i--) {
    const t = ball.trail[i];
    const alpha = (1 - i / ball.trail.length) * 0.35;
    ctx.beginPath();
    ctx.arc(t.x, t.y, br * Math.max(0.2, 0.8 - i * 0.07), 0, Math.PI * 2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = P.ballTrail;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (P.ballImg) {
    ctx.drawImage(P.ballImg, ball.x - br, ball.y - br, br * 2, br * 2);
    return;
  }

  if (P.flat) {
    ctx.fillStyle = P.ballMid;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, br, 0, Math.PI * 2);
    ctx.fill();
    if (P.outlineW > 0) {
      ctx.strokeStyle = P.outline;
      ctx.lineWidth = P.outlineW;
      ctx.stroke();
    }
    return;
  }

  // soft contact shadow, offset away from the light
  ctx.fillStyle = P.ballShadow;
  ctx.beginPath();
  ctx.ellipse(ball.x + br * 0.35, ball.y + br * 0.55, br * 0.95, br * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = P.ballGlow;
  ctx.shadowBlur = 12;
  const highlightOffset = br * 0.3;
  const grad = ctx.createRadialGradient(
    ball.x - highlightOffset,
    ball.y - highlightOffset,
    1,
    ball.x,
    ball.y,
    br,
  );
  grad.addColorStop(0, P.ballLight);
  grad.addColorStop(0.55, P.ballMid);
  grad.addColorStop(1, P.ballDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  if (P.outlineW > 0) {
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = P.outlineW;
    ctx.stroke();
  }

  ctx.fillStyle = P.ballHighlight;
  ctx.beginPath();
  ctx.ellipse(
    ball.x - highlightOffset,
    ball.y - highlightOffset * 1.1,
    br * 0.28,
    br * 0.18,
    -0.6,
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

/** Landed slots press down, flash and release. Repaints the slot over the static layer. */
function drawSlotPulses(
  ctx: CanvasRenderingContext2D,
  P: Palette,
  pulses: SlotPulse[],
  rows: number,
  multipliers: number[],
  H: number,
) {
  const sy = slotsY(rows);
  const slotW = pegSpacingX(rows) - SLOT_GAP;
  for (const p of pulses) {
    const cx = slotCenterX(rows, p.index);
    const x = cx - slotW / 2;
    const t = p.framesLeft / SLOT_PULSE_FRAMES;
    const m = multipliers[p.index];
    // erase the resting tile (and its edge) with the board fill
    fillBoard(ctx, P, H);
    ctx.fillRect(x - 1, sy - 1, slotW + 2, SLOT_HEIGHT + SLOT_EDGE + 3);
    const press = P.flat ? 0 : (SLOT_EDGE - 1) * Math.min(1, t * 2.5);
    drawSlotTile(
      ctx,
      P,
      x,
      sy,
      slotW,
      SLOT_HEIGHT,
      m,
      P.slots[slotTone(m)],
      press,
      0.5 * t * t,
    );
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Lighten (amount > 0) or darken (amount < 0) an RGB colour. */
function shade([r, g, b]: RGB, amount: number): string {
  const f = (c: number) =>
    Math.max(0, Math.min(255, Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount))));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
}
