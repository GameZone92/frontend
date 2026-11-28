import { motion, type Transition } from 'framer-motion';
import { cn } from '../../core';
import { BulletFallback, CylinderFallback } from '../art/fallbacks';
import { CYLINDER_GEOMETRY } from '../art/layout';
import { ROULETTE_ART } from '../art/manifest';
import { RouletteArt } from '../art/RouletteArt';
import type { ShotMark } from '../types';
import { CHAMBERS, MAX_BULLETS, bulletsLabel } from '../utils/russianRoulette';

export interface RouletteCylinderProps {
  bullets: number;
  /** Clockwise turn in degrees; chamber `k` is at the top when it is a multiple of 360 minus k × 60. */
  rotation: number;
  /** Duration of the turn to `rotation`; 0 jumps there. */
  spinMs: number;
  /** Shots fired so far in the round, by chamber: who pulled the trigger and what came up. */
  marks: readonly ShotMark[];
  /** Every chamber, once the round is over (`true` = loaded). */
  revealed?: readonly boolean[] | null;
  /** Before a round: the bullets as cartridges in the first holes (the real cylinder is drawn at the bet). */
  preview?: boolean;
  /** Clicking a hole loads the cylinder up to it. */
  onPick?: (bullets: number) => void;
  disabled?: boolean;
  className?: string;
}

const RATIO = ROULETTE_ART['revolver-cylinder'].ratio;

/**
 * Back view of the cylinder. During a round the holes you have not fired stay
 * dark (the bullets are hidden); fired holes carry their shot number, ringed
 * green for your shots and gold for the enemy's. The hammer marks the top hole.
 */
export function RouletteCylinder({
  bullets,
  rotation,
  spinMs,
  marks,
  revealed,
  preview,
  onPick,
  disabled,
  className,
}: RouletteCylinderProps) {
  const { holeRadius, holeSize } = CYLINDER_GEOMETRY;
  const turn: Transition = spinMs > 0 ? { duration: spinMs / 1000, ease: [0.18, 0.62, 0.22, 1] } : { duration: 0 };

  return (
    <div className={cn('relative', className)} style={{ aspectRatio: String(RATIO) }}>
      <motion.div className="absolute inset-0" initial={false} animate={{ rotate: rotation }} transition={turn}>
        <RouletteArt piece="revolver-cylinder" fallback={<CylinderFallback />} />
        {Array.from({ length: CHAMBERS }, (_, k) => {
          const a = (k * 2 * Math.PI) / CHAMBERS;
          const mark = marks[k];
          const loaded = mark ? mark.fired : revealed ? !!revealed[k] : !!preview && k < bullets;
          const canPick = !!onPick && !disabled && k < MAX_BULLETS;
          const style = {
            left: `${50 + Math.sin(a) * holeRadius * 100}%`,
            top: `${50 - Math.cos(a) * holeRadius * 100 * RATIO}%`,
            width: `${holeSize * 100}%`,
          };
          const ring = mark
            ? mark.fired
              ? mark.shooter === 'player'
                ? 'border-(--g-danger) shadow-[0_0_12px_var(--g-danger)]'
                : 'border-(--g-gold) shadow-[0_0_12px_var(--g-gold)]'
              : mark.shooter === 'player'
                ? 'border-(--g-success)/80'
                : 'border-(--g-gold)/80'
            : null;
          const hole = (
            <>
              {loaded ? (
                <span className="absolute inset-[8%]">
                  <RouletteArt piece="bullet" fallback={<BulletFallback />} />
                </span>
              ) : null}
              {ring ? <span className={cn('absolute -inset-[10%] rounded-full border-2', ring)} /> : null}
              {mark && !mark.fired ? (
                // Counter-turned with the cylinder, so the number stays upright.
                <motion.span
                  className="absolute inset-0 grid place-items-center text-[max(8px,1.5cqw)] font-bold leading-none tabular-nums text-(--g-fg) drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]"
                  initial={false}
                  animate={{ rotate: -rotation }}
                  transition={turn}
                >
                  {k + 1}
                </motion.span>
              ) : null}
            </>
          );
          const title = mark
            ? `Shot ${k + 1}: ${mark.shooter === 'player' ? 'you' : 'the enemy'}, ${mark.fired ? 'bang' : 'click'}`
            : undefined;
          return canPick ? (
            <button
              key={k}
              type="button"
              onClick={() => onPick(k + 1)}
              aria-label={`Load ${bulletsLabel(k + 1)}`}
              title={`Load ${bulletsLabel(k + 1)}`}
              className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full outline-none transition-shadow hover:shadow-[0_0_0_2px_var(--g-control-accent)] focus-visible:shadow-[0_0_0_2px_var(--g-control-accent)]"
              style={style}
            >
              {hole}
            </button>
          ) : (
            <span
              key={k}
              title={title}
              className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={style}
            >
              {hole}
            </span>
          );
        })}
      </motion.div>
      {/* Hammer: the hole under it is the one that fires. */}
      <span className="absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 -translate-y-[85%] border-x-[7px] border-t-[10px] border-x-transparent border-t-(--g-gold) drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
    </div>
  );
}
