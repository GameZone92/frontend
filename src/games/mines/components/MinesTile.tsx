import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Bomb3D, GameAsset, Gem3D, Tile3D, cn, useSkinVar } from '../../core';
import '../skin.css';

export type TileVisual =
  | 'hidden'
  | 'safe'
  | 'mine-detonated'
  | 'mine-revealed'
  | 'safe-faded';

interface MinesTileProps {
  index: number;
  visual: TileVisual;
  disabled: boolean;
  delay?: number;
  onClick: (index: number) => void;
}

const FACE_STYLE = {
  position: 'absolute',
  inset: 0,
  backfaceVisibility: 'hidden',
} as const;

const FADE = 'opacity 0.3s ease, transform 0.14s ease, box-shadow 0.14s ease, filter 0.14s ease';

/**
 * One cell of the 5x5 board: an extruded tile that flips in 3D (with a short
 * anticipation) to a sunk tile holding a gem or a bomb.
 */
export function MinesTile({ index, visual, disabled, delay = 0, onClick }: MinesTileProps) {
  const revealed = visual !== 'hidden';
  const isDetonated = visual === 'mine-detonated';
  const isMine = visual === 'mine-revealed' || isDetonated;
  const faded = visual === 'safe-faded' || visual === 'mine-revealed';
  // --g-flip-mode: 'fade' cross-fades the two faces instead of rotating them in 3D
  const fade = useSkinVar('--g-flip-mode', 'flip') === 'fade';

  return (
    <div className="g-mines-cell relative aspect-square w-full">
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: fade ? 'flat' : 'preserve-3d' }}
        initial={{ opacity: 0, y: 8, rotateY: 0 }}
        animate={{
          opacity: 1,
          y: 0,
          rotateY: revealed && !fade ? [0, -14, 180] : 0,
        }}
        transition={{
          opacity: { duration: 0.3, delay },
          y: { duration: 0.3, delay },
          rotateY: revealed && !fade
            ? { duration: 0.5, delay, times: [0, 0.25, 1], ease: 'easeOut' }
            : { duration: 0.3 },
        }}
      >
        <Tile3D
          style={
            fade
              ? { ...FACE_STYLE, backfaceVisibility: 'visible' as const, opacity: revealed ? 0 : 1, transition: FADE }
              : FACE_STYLE
          }
          lift={6}
          onClick={() => !disabled && !revealed && onClick(index)}
          disabled={disabled || revealed}
          tabIndex={revealed ? -1 : 0}
          aria-hidden={revealed}
          aria-label={`Reveal tile ${index + 1}`}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-(--g-accent)/70 disabled:cursor-not-allowed"
        >
          <GameAsset
            slot="mines-tile-hidden"
            data={{ index, row: Math.floor(index / 5), col: index % 5 }}
            className="pointer-events-none absolute inset-0 size-full"
            fallback={null}
          />
        </Tile3D>
        <Tile3D
          as="div"
          state={faded ? 'dim' : 'sunk'}
          lift={6}
          role="img"
          aria-label={isMine ? 'Mine' : 'Safe tile'}
          style={{
            ...FACE_STYLE,
            ...(fade
              ? { backfaceVisibility: 'visible' as const, opacity: revealed ? 1 : 0, transition: FADE }
              : { transform: 'rotateY(180deg)' }),
            '--tile': isDetonated
              ? 'color-mix(in oklab, var(--g-mines-danger, var(--g-danger)) 62%, var(--g-surface-3))'
              : isMine
                ? 'color-mix(in oklab, var(--g-mines-danger, var(--g-danger)) 28%, var(--g-surface-3))'
                : 'color-mix(in oklab, var(--g-mines-safe, var(--g-success)) 26%, var(--g-surface-3))',
          } as unknown as CSSProperties}
          // In `fade` mode both faces overlap and this one (later in the DOM) would sit over the
          // button even at opacity 0, so it must not take pointer events until it is revealed.
          className={cn('flex items-center justify-center', !revealed && 'pointer-events-none')}
        >
          {revealed ? (
            <motion.span
              key={visual}
              className="relative flex items-center justify-center"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{
                scale: isDetonated ? [0.3, 1.3, 1] : [0.3, 1.15, 1],
                opacity: isDetonated ? 1 : visual === 'mine-revealed' ? 0.92 : faded ? 0.55 : 1,
              }}
              transition={{ duration: 0.45, delay: delay + 0.28, ease: 'easeOut' }}
            >
              {isMine ? (
                <Bomb3D
                  size={40}
                  lit={isDetonated}
                  className={cn(
                    'size-8 frame-sm:size-11',
                    visual === 'mine-revealed' && 'drop-shadow-[0_0_8px_var(--g-mines-glow,rgba(244,63,94,0.6))]',
                  )}
                />
              ) : (
                <Gem3D tone="success" size={40} className="size-8 frame-sm:size-11" />
              )}
            </motion.span>
          ) : null}
        </Tile3D>
      </motion.div>

      {isDetonated ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 size-full -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0.4, opacity: 0.9 }}
          animate={{ scale: 5, opacity: 0 }}
          transition={{ duration: 0.65, delay: delay + 0.3, ease: 'easeOut' }}
        >
          <GameAsset
            slot="mines-shockwave"
            className="size-full"
            fallback={
              <span className="block size-full rounded-full border-4 border-[color:var(--g-mines-danger,var(--g-danger))]" />
            }
          />
        </motion.span>
      ) : null}
    </div>
  );
}
