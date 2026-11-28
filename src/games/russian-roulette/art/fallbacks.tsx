import { useId } from 'react';
import { CHAMBERS } from '../utils/russianRoulette';
import { CYLINDER_GEOMETRY } from './layout';

/*
 * Built-in drawings, used for any piece whose image is missing or fails to
 * load. Each one uses the viewBox of the art it stands in for, so it fills the
 * same box. Raw colours are fine here: these are illustrations.
 */

const INK = '#1b2321';
const SLATE = '#2c3736';
const GREY = '#758580';
const CLOTH = '#343a39';
const METAL = '#a7acac';
const METAL_DARK = '#868c8c';
const GRIP = '#3a3c3c';

const svgProps = { className: 'block h-full w-full', 'aria-hidden': true } as const;

export function StageFallback() {
  const id = useId();
  return (
    <svg viewBox="0 0 1680 1200" preserveAspectRatio="xMidYMid slice" {...svgProps}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#161d1f" />
          <stop offset="1" stopColor="#0c1112" />
        </linearGradient>
        <pattern id={`${id}-brick`} width="140" height="70" patternUnits="userSpaceOnUse">
          <path d="M0 0H140M0 35H140M70 0V35M0 35V70M140 35V70" stroke="#0f1516" strokeWidth="4" fill="none" />
        </pattern>
      </defs>
      <rect width="1680" height="1200" fill={`url(#${id}-bg)`} />
      <rect x="420" width="840" height="470" fill="#1c2426" />
      <rect x="420" width="840" height="470" fill={`url(#${id}-brick)`} />
      <rect x="690" width="160" height="450" fill="#3a4446" />
      {[720, 760, 800].map((x) => (
        <rect key={x} x={x} width="12" height="450" fill="#1a2122" />
      ))}
      <polygon points="0,0 420,0 420,470 0,760" fill="#121819" />
      <polygon points="1680,0 1260,0 1260,470 1680,760" fill="#111718" />
      <polygon points="420,470 1260,470 1680,1200 0,1200" fill="#172022" />
      <polygon points="690,450 880,450 1290,1200 300,1200" fill="#ffffff" opacity="0.035" />
      {[560, 700, 880].map((y) => (
        <line key={y} x1="0" x2="1680" y1={y} y2={y} stroke="#0f1516" strokeWidth="5" />
      ))}
    </svg>
  );
}

export function LampFallback() {
  return (
    <svg viewBox="0 0 198 377" {...svgProps}>
      <path d="M42 140C38 30 160 30 156 140" stroke={INK} strokeWidth="8" fill="none" />
      <circle cx="99" cy="72" r="12" stroke={INK} strokeWidth="7" fill="none" />
      <path d="M58 95H140L160 145H38Z" fill={INK} />
      <ellipse cx="99" cy="215" rx="50" ry="72" fill="#e6e2bd" opacity="0.92" />
      <path d="M62 170L136 262M136 170L62 262" stroke={INK} strokeWidth="6" />
      <rect x="40" y="140" width="10" height="160" rx="4" fill={INK} />
      <rect x="148" y="140" width="10" height="160" rx="4" fill={INK} />
      <rect x="35" y="290" width="128" height="40" rx="10" fill={INK} />
      <ellipse cx="99" cy="362" rx="90" ry="12" fill="#000" opacity="0.25" />
    </svg>
  );
}

export function LampLightFallback() {
  const id = useId();
  return (
    <svg viewBox="0 0 166 166" {...svgProps}>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#fff8d6" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#f3eec8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f3eec8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="83" cy="83" r="83" fill={`url(#${id}-glow)`} />
    </svg>
  );
}

export function EnemyFallback() {
  return (
    <svg viewBox="0 0 800 944" {...svgProps}>
      {[
        [250, 160, 70],
        [300, 110, 45],
        [225, 235, 55],
        [550, 160, 70],
        [500, 110, 45],
        [575, 235, 55],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={SLATE} />
      ))}
      <path d="M215 380Q400 330 585 380L640 640L560 840H240L160 640Z" fill={GREY} />
      <path d="M240 370Q320 350 400 345V840H240L210 600Z" fill={SLATE} />
      {[445, 490, 535].map((x) => (
        <rect key={x} x={x} y="420" width="22" height="420" fill={SLATE} />
      ))}
      {[500, 600, 700].map((cy) => (
        <circle key={cy} cx="400" cy={cy} r="30" fill={INK} />
      ))}
      <rect x="335" y="255" width="130" height="85" rx="30" fill={INK} />
      <path d="M245 320H555L540 370L500 420L460 380L430 440L400 390L370 440L340 380L300 420L260 370Z" fill={GREY} />
      <circle cx="310" cy="212" r="24" fill={GREY} />
      <circle cx="490" cy="212" r="24" fill={GREY} />
      <ellipse cx="400" cy="190" rx="90" ry="125" fill={GREY} />
      <ellipse cx="362" cy="205" rx="26" ry="16" transform="rotate(18 362 205)" fill={INK} />
      <ellipse cx="438" cy="205" rx="26" ry="16" transform="rotate(-18 438 205)" fill={INK} />
    </svg>
  );
}

export function TableFallback() {
  return (
    <svg viewBox="0 0 1318 899" {...svgProps}>
      <path
        d="M12 230V520Q60 600 100 612V690Q200 770 290 815Q420 885 560 872Q800 862 1000 835V800Q1150 782 1195 752V700Q1280 690 1306 600V240Z"
        fill={CLOTH}
      />
      {[[120, 430, 100, 690], [285, 490, 230, 770], [540, 610, 520, 880], [1000, 495, 1000, 820], [1195, 460, 1250, 670]].map(
        ([x1, y1, x2, y2]) => (
          <line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#2d3231" strokeWidth="10" />
        ),
      )}
      <ellipse cx="659" cy="240" rx="648" ry="238" fill="#3f4746" />
      <ellipse cx="659" cy="228" rx="625" ry="212" fill="#4a5251" />
    </svg>
  );
}

/** Side view of the revolver; `facing` is where the barrel points. */
export function RevolverFallback({ facing }: { facing: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 1200 600" {...svgProps}>
      <g transform={facing === 'left' ? 'translate(1200 0) scale(-1 1)' : undefined}>
        <rect x="640" y="70" width="500" height="70" rx="12" fill={METAL} />
        <rect x="660" y="145" width="470" height="40" rx="10" fill={METAL_DARK} />
        <polygon points="330,95 440,60 440,240 700,240 700,272 400,292 300,200" fill={METAL_DARK} />
        <rect x="430" y="58" width="230" height="175" rx="30" fill={METAL} />
        {[100, 145, 190].map((y) => (
          <line key={y} x1="450" x2="640" y1={y} y2={y} stroke={METAL_DARK} strokeWidth="6" />
        ))}
        <path d="M335 98L290 58L312 46L365 86Z" fill={METAL_DARK} />
        <circle cx="535" cy="330" r="78" stroke={METAL} strokeWidth="20" fill="none" />
        <path d="M505 262Q485 330 545 352" stroke={METAL_DARK} strokeWidth="16" fill="none" strokeLinecap="round" />
        <path d="M300 190L445 262Q425 332 335 382L255 560Q170 602 70 542Q150 382 228 228Z" fill={GRIP} />
      </g>
    </svg>
  );
}

export function FlashFallback() {
  const id = useId();
  return (
    <svg viewBox="0 0 275 344" {...svgProps}>
      <defs>
        <radialGradient id={`${id}-glow`} cx="0.25" cy="0.54" r="0.6">
          <stop offset="0" stopColor="#ffe66b" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffe66b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="275" height="344" fill={`url(#${id}-glow)`} />
      <polygon points="30,185 125,80 112,150 182,100 145,165 250,185 145,205 182,270 112,220 125,295" fill="#ffd93b" />
      <polygon points="40,185 105,135 98,170 170,185 98,200 105,235" fill="#fff6c4" />
    </svg>
  );
}

export function CylinderFallback() {
  const r = CYLINDER_GEOMETRY.holeRadius * 352;
  const hole = (CYLINDER_GEOMETRY.holeSize * 352) / 2;
  return (
    <svg viewBox="0 0 352 353" {...svgProps}>
      <circle cx="176" cy="176" r="168" fill="#2b3132" stroke="#1b1f20" strokeWidth="6" />
      {Array.from({ length: CHAMBERS }, (_, k) => {
        // Notches between the holes.
        const a = ((k + 0.5) * 2 * Math.PI) / CHAMBERS;
        return <circle key={`n${k}`} cx={176 + Math.sin(a) * 176} cy={176 - Math.cos(a) * 176} r="22" fill="#151a1b" />;
      })}
      {Array.from({ length: CHAMBERS }, (_, k) => {
        const a = (k * 2 * Math.PI) / CHAMBERS;
        return (
          <circle
            key={k}
            cx={176 + Math.sin(a) * r}
            cy={176 - Math.cos(a) * r}
            r={hole}
            fill="#0d0f10"
            stroke="#3c4446"
            strokeWidth="4"
          />
        );
      })}
      <circle cx="176" cy="176" r="40" fill="#3a4143" stroke="#232829" strokeWidth="4" />
    </svg>
  );
}

export function BulletFallback() {
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" {...svgProps}>
      <defs>
        <radialGradient id={`${id}-brass`} cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffe29a" />
          <stop offset="0.6" stopColor="#d9a441" />
          <stop offset="1" stopColor="#8f6420" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill={`url(#${id}-brass)`} stroke="#6f4c16" strokeWidth="3" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#a87a2c" strokeWidth="3" />
      <circle cx="50" cy="50" r="15" fill="#c9cdd0" stroke="#7c8186" strokeWidth="3" />
    </svg>
  );
}

/**
 * Your arm, seen through your eyes, in the frame of the `hand_right` art:
 * sleeve from the bottom-right corner, curled fist at the top left. The left
 * arm is the mirror image, pinned to the top right of its box.
 */
export function HandFallback({ side }: { side: 'left' | 'right' }) {
  const sleeve = '#1e2422';
  const skin = '#2e3836';
  const edge = '#3d4a47';
  return (
    <svg
      viewBox="0 0 817 758"
      preserveAspectRatio={side === 'left' ? 'xMaxYMin meet' : 'xMinYMin meet'}
      className="block h-full w-full"
      aria-hidden
    >
      <g transform={side === 'left' ? 'translate(817 0) scale(-1 1)' : undefined}>
        <path d="M172 196L292 148L817 628V758H720L208 300Z" fill={sleeve} />
        <path d="M172 196L292 148L817 628" stroke={edge} strokeWidth="8" fill="none" />
        {/* Curled fist, open towards the top left: HAND_FIST in layout.ts sits in the curl. */}
        <path
          d="M40 40Q70 6 130 10Q196 18 220 80Q236 132 200 176Q160 214 104 192Q66 176 50 138Q78 140 96 124Q112 104 98 84Q80 66 50 74Q28 66 40 40Z"
          fill={skin}
          stroke={edge}
          strokeWidth="6"
        />
        <path d="M120 40Q160 52 176 96M100 22Q150 30 196 70" stroke={edge} strokeWidth="6" fill="none" />
      </g>
    </svg>
  );
}

/** Blood splatter: a blot with spray to the upper right and drips running down. */
export function BloodSplatterFallback() {
  const red = '#9b0d0d';
  return (
    <svg viewBox="0 0 631 521" {...svgProps}>
      <g fill={red}>
        <path d="M70 340Q120 300 190 270Q260 230 330 250Q420 200 470 190Q400 240 350 290Q290 340 220 370Q150 400 90 380Q50 365 70 340Z" />
        {[
          [480, 150, 10],
          [520, 120, 7],
          [430, 120, 6],
          [390, 160, 8],
          [560, 210, 6],
          [300, 180, 7],
          [250, 140, 5],
          [600, 160, 4],
          [40, 300, 6],
          [120, 260, 5],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
        {[
          [110, 360, 470],
          [180, 370, 500],
          [230, 340, 420],
          [270, 320, 490],
          [350, 290, 360],
          [470, 200, 260],
        ].map(([x, y1, y2]) => (
          <g key={x}>
            <rect x={(x ?? 0) - 4} y={y1} width="8" height={(y2 ?? 0) - (y1 ?? 0)} rx="4" />
            <circle cx={x} cy={y2} r="8" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Coin piles per frame: the height of each stack, front stacks last. */
const PILES: number[][] = [[2], [4], [3, 2], [4, 3], [5, 4], [6, 5, 3], [8, 6, 5]];
const STACK_X = [130, 230, 180];

export function CoinsFallback({ frame }: { frame: number }) {
  const pile = PILES[Math.max(0, Math.min(PILES.length - 1, frame))] ?? [];
  return (
    <svg viewBox="0 0 355 300" {...svgProps}>
      {pile.map((height, s) => {
        const x = STACK_X[s] ?? 180;
        const base = s === 2 ? 285 : 265;
        return (
          <g key={s}>
            {Array.from({ length: height }, (_, j) => {
              const y = base - j * 20;
              return (
                <g key={j}>
                  <rect x={x - 48} y={y - 4} width="96" height="18" rx="4" fill="#d0891a" />
                  <ellipse cx={x} cy={y - 4} rx="48" ry="15" fill="#f7c948" />
                  <ellipse cx={x} cy={y - 4} rx="34" ry="9" fill="#e5a52a" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
