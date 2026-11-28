import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GameAsset, GroundShadow } from '../../core';
import '../skin.css';

export type OrbTone = 'idle' | 'rolling' | 'win' | 'loss';

const TONE_COLOR: Record<OrbTone, string> = {
  idle: 'var(--g-accent)',
  rolling: 'var(--g-info)',
  win: 'var(--g-success)',
  loss: 'var(--g-danger)',
};

/**
 * Concentric 3D orb: extruded metallic bezel, recessed groove with a state ring,
 * a thin inner bezel and a glass dome tinted by state. Children sit on the dome.
 */
export function LimboOrb({ tone, children }: { tone: OrbTone; children: ReactNode }) {
  const reduce = useReducedMotion();
  const c = TONE_COLOR[tone];
  const rolling = tone === 'rolling';

  return (
    <div className="relative mx-auto w-[min(196px,54vw)] pb-3 frame-sm:w-[min(264px,100%)]">
      <div
        className="relative aspect-square w-full"
        style={{ containerType: 'inline-size', ['--orb-c' as string]: c }}
      >
        {/* pulse halo (transform + opacity only) */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{ boxShadow: `0 0 0 3px ${c}` }}
          animate={
            rolling && !reduce
              ? { scale: [1, 1.14], opacity: [0.55, 0] }
              : { scale: 1, opacity: tone === 'idle' ? 0 : 0.35 }
          }
          transition={
            rolling && !reduce
              ? { duration: 0.9, repeat: Infinity, ease: 'easeOut' }
              : { duration: 0.3 }
          }
        />

        <GameAsset
          slot="limbo-orb"
          data={{ tone, color: c }}
          className="absolute inset-0 size-full"
          fallback={
            <>
              {/* outer bezel */}
              <div className="g-limbo-bezel absolute inset-0 rounded-full" />
              {/* groove with state ring */}
              <div className="g-limbo-groove absolute inset-[6%] rounded-full bg-(--g-bg) transition-[box-shadow] duration-300" />
              {/* inner bezel */}
              <div className="g-limbo-bezel-in absolute inset-[12%] rounded-full" />
              {/* glass dome */}
              <div className="g-limbo-dome absolute inset-[16%] overflow-hidden rounded-full transition-[background] duration-300">
                {/* top-left gloss */}
                <span
                  aria-hidden
                  className="g-limbo-gloss absolute left-[10%] top-[4%] h-[34%] w-[62%] -rotate-12 rounded-[50%]"
                />
              </div>
            </>
          }
        />

        <div className="absolute inset-[16%] flex flex-col items-center justify-center">
          {children}
        </div>
      </div>
      <div className="g-deco">
        <GroundShadow className="!bottom-0 !h-[7%] !w-[84%]" />
      </div>
    </div>
  );
}
