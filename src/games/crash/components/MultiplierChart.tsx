import { useEffect, useRef } from 'react';
import { useSkinVar } from '../../core';
import { useCrashStore } from '../store/crashStore';
import { GROWTH_RATE, multiplierAt } from '../utils/crash';
import { CRASH_COLORS as C, crashShine } from '../theme';
import { multiplierColor } from '../utils/multiplierColor';

export function MultiplierChart() {
  const flat = useSkinVar('--g-finish', 'glossy') === 'flat';
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gridRef = useRef<SVGGElement | null>(null);
  const areaRef = useRef<SVGPathElement | null>(null);
  const trailWideRef = useRef<SVGPathElement | null>(null);
  const trailCoreRef = useRef<SVGPathElement | null>(null);
  const edgeRef = useRef<SVGPathElement | null>(null);
  const lineRef = useRef<SVGPathElement | null>(null);
  const lineHiRef = useRef<SVGPathElement | null>(null);
  const sphereRef = useRef<SVGGElement | null>(null);
  const sizeRef = useRef({ w: 600, h: 320 });

  useEffect(() => {
    const el = wrapperRef.current;
    const svg = svgRef.current;
    if (!el || !svg) return;
    const apply = (w: number, h: number) => {
      sizeRef.current = { w, h };
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    };
    apply(el.clientWidth || 600, el.clientHeight || 320);
    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) apply(width, height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf = 0;

    const draw = () => {
      const { status, roundStartedAt, multiplier, crashPoint } = useCrashStore.getState();
      const wrap = wrapperRef.current;
      const grid = gridRef.current;
      const area = areaRef.current;
      const trailWide = trailWideRef.current;
      const trailCore = trailCoreRef.current;
      const edge = edgeRef.current;
      const line = lineRef.current;
      const lineHi = lineHiRef.current;
      const sphere = sphereRef.current;
      if (!wrap || !grid || !area || !trailWide || !trailCore || !edge || !line || !lineHi || !sphere) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const now = performance.now();

      const { w, h } = sizeRef.current;
      const compact = w < 520;
      const P = compact
        ? { left: 46, right: 20, top: 44, bottom: 40 }
        : { left: 64, right: 32, top: 56, bottom: 52 };
      const innerW = Math.max(10, w - P.left - P.right);
      const innerH = Math.max(10, h - P.top - P.bottom);
      const yBase = P.top + innerH;

      let elapsed = 0;
      if (status === 'running' && roundStartedAt != null) {
        elapsed = (now - roundStartedAt) / 1000;
      } else if (status === 'crashed' && crashPoint != null) {
        elapsed = Math.log(crashPoint) / GROWTH_RATE;
      }
      const isIdle = status === 'idle' || status === 'countdown';
      const isCrashed = status === 'crashed';

      const xMaxSeconds = Math.max(8, elapsed * 1.15);
      const yMaxMult = Math.max(2, multiplier * 1.2);
      const xOf = (t: number) => P.left + (t / xMaxSeconds) * innerW;
      const yOf = (m: number) => P.top + innerH - ((m - 1) / (yMaxMult - 1)) * innerH;

      const color = isCrashed
        ? C.curveCrashed
        : isIdle
          ? C.curveIdle
          : multiplierColor(multiplier);
      wrap.style.setProperty('--crash-c', color);

      /* ---- curve ---- */
      const STEPS = 80;
      let d = '';
      let dTrail = '';
      let xEnd: number;
      let yEnd: number;
      if (isIdle) {
        xEnd = xOf(0);
        yEnd = yOf(1);
        d = `M ${xOf(0)} ${yEnd} L ${xOf(xMaxSeconds)} ${yEnd}`;
        area.setAttribute('d', '');
      } else {
        const trailFrom = Math.floor(STEPS * 0.6);
        for (let i = 0; i <= STEPS; i += 1) {
          const t = (i / STEPS) * elapsed;
          const px = xOf(t).toFixed(2);
          const py = yOf(multiplierAt(t)).toFixed(2);
          d += i === 0 ? `M ${px} ${py}` : ` L ${px} ${py}`;
          if (i >= trailFrom) dTrail += i === trailFrom ? `M ${px} ${py}` : ` L ${px} ${py}`;
        }
        xEnd = xOf(elapsed);
        yEnd = yOf(multiplier);
        area.setAttribute(
          'd',
          `${d} L ${xEnd.toFixed(2)} ${yBase} L ${xOf(0).toFixed(2)} ${yBase} Z`,
        );
      }
      line.setAttribute('d', d);
      lineHi.setAttribute('d', d);
      edge.setAttribute('d', d);
      trailWide.setAttribute('d', dTrail);
      trailCore.setAttribute('d', dTrail);
      // Hidden while waiting (idle / countdown): the flat 1x line would sit on the x-axis and make it look bolder.
      line.style.opacity = isIdle ? '0' : '1';
      lineHi.style.opacity = isIdle ? '0' : 'calc(0.45 * var(--g-gloss))';
      edge.style.opacity = isIdle ? '0' : '1';
      trailWide.style.opacity = isIdle || isCrashed ? '0' : 'calc(0.14 * var(--g-glow))';
      trailCore.style.opacity = isIdle || isCrashed ? '0' : 'calc(0.3 * var(--g-glow))';
      area.style.opacity = isCrashed ? '0.8' : '1';

      /* ---- grid + axes ---- */
      const xL = P.left;
      const xR = P.left + innerW;
      let html = '';
      const yTicks = 4;
      for (let i = 0; i <= yTicks; i += 1) {
        const m = 1 + (i / yTicks) * (yMaxMult - 1);
        const y = yOf(m);
        html += `<line x1="${xL}" x2="${xR}" y1="${y}" y2="${y}" stroke="var(--g-fg)" stroke-opacity="${i === 0 ? 0.22 : 0.07}" ${i === 0 ? '' : 'stroke-dasharray="3 6"'} />`;
        html += `<text x="${xL - 10}" y="${y + 4}" fill="var(--g-muted)" font-size="11" font-weight="600" text-anchor="end" style="font-family:var(--g-font-body)">${i === 0 ? '1x' : `${m.toFixed(m >= 10 ? 1 : 2)}x`}</text>`;
      }
      const xTicks = compact ? 3 : 4;
      for (let i = 0; i <= xTicks; i += 1) {
        const t = (i / xTicks) * xMaxSeconds;
        const x = xOf(t);
        if (i > 0)
          html += `<line x1="${x}" x2="${x}" y1="${P.top}" y2="${yBase}" stroke="var(--g-fg)" stroke-opacity="0.05" stroke-dasharray="3 6" />`;
        html += `<line x1="${x}" x2="${x}" y1="${yBase}" y2="${yBase + 5}" stroke="var(--g-fg)" stroke-opacity="0.22" />`;
        html += `<text x="${x}" y="${yBase + 22}" fill="var(--g-muted)" font-size="11" font-weight="600" text-anchor="${i === 0 ? 'start' : 'middle'}" style="font-family:var(--g-font-body)">${i === 0 ? '0s' : `${t.toFixed(1)}s`}</text>`;
      }
      html += `<line x1="${xL}" x2="${xL}" y1="${P.top}" y2="${yBase}" stroke="var(--g-fg)" stroke-opacity="0.22" />`;
      grid.innerHTML = html;

      /* ---- sphere (rides the tip of the curve) ---- */
      const scale = compact ? 0.8 : 1.1;
      sphere.setAttribute(
        'transform',
        `translate(${xEnd.toFixed(2)} ${yEnd.toFixed(2)}) scale(${scale})`,
      );

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const colorVar = 'var(--crash-c, var(--g-accent))';

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      <svg
        ref={svgRef}
        viewBox="0 0 600 320"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="crashArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" style={{ stopColor: colorVar, stopOpacity: 0.42 }} />
            <stop offset="100%" style={{ stopColor: colorVar, stopOpacity: 0 }} />
          </linearGradient>
          <radialGradient id="crashSphere" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0%" style={{ stopColor: `color-mix(in oklab, ${colorVar} 35%, white)` }} />
            <stop offset="55%" style={{ stopColor: colorVar }} />
            <stop offset="100%" style={{ stopColor: `color-mix(in oklab, ${colorVar} 55%, black)` }} />
          </radialGradient>
        </defs>

        <g ref={gridRef} />
        <path
          ref={areaRef}
          d=""
          style={flat ? { fill: colorVar, fillOpacity: 0.14 } : undefined}
          fill={flat ? undefined : 'url(#crashArea)'}
        />

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path ref={trailWideRef} d="" strokeWidth="18" style={{ stroke: colorVar }} />
          <path ref={trailCoreRef} d="" strokeWidth="9" style={{ stroke: colorVar }} />
          {/* extruded edge under the line, then the line, then a top-left highlight */}
          <path
            ref={edgeRef}
            d=""
            strokeWidth="5"
            style={{
              transform: 'translate(0, calc(3px * var(--g-edge-scale)))',
              stroke: `color-mix(in oklab, ${colorVar} 45%, black)`,
            }}
          />
          <path ref={lineRef} d="" strokeWidth="5" style={{ stroke: colorVar }} />
          <path
            ref={lineHiRef}
            d=""
            strokeWidth="1.5"
            style={{ transform: 'translate(0, calc(-1.5px * var(--g-gloss)))', stroke: crashShine(100) }}
          />
        </g>

        <g ref={sphereRef}>
          <circle r="9" style={{ fill: flat ? colorVar : 'url(#crashSphere)' }} />
          {!flat ? (
            <ellipse cx="-3" cy="-3.5" rx="3" ry="2" style={{ fill: crashShine(85) }} />
          ) : null}
        </g>
      </svg>
    </div>
  );
}
