/**
 * Art for the "shuffle" skin (see ./shuffle.css). Only the pieces the Shuffle
 * Originals draw differently are replaced; every other slot keeps the built-in
 * design. Colours are platform tokens only.
 */
import { registerGameSkin, type GameAssetMap, type GameAssetRenderProps } from '../skin';

/** Limbo: the multiplier sits in a flat dark box with a hairline border, not an orb. */
function ShuffleLimboBox({ className, style }: GameAssetRenderProps) {
  return (
    <div className={className} style={style} aria-hidden>
      <div className="absolute inset-x-0 top-[24%] bottom-[24%] rounded-(--g-radius-lg) border border-(--border) bg-(--background)" />
    </div>
  );
}

/** Wheel: a map-pin marker pointing down at the ring (drawn in a 40 x 54 box, tip at the bottom). */
function ShuffleWheelPin({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 40 54" className={className} style={style} aria-hidden>
      <path
        d="M20 52 C20 52 6 34 6 21 a14 14 0 0 1 28 0 C34 34 20 52 20 52 Z"
        style={{ fill: 'var(--primary)' }}
      />
      <path
        d="M20 13 l2.2 5.8 5.8 2.2 -5.8 2.2 -2.2 5.8 -2.2 -5.8 -5.8 -2.2 5.8 -2.2 Z"
        style={{ fill: 'var(--primary-hover)' }}
      />
    </svg>
  );
}

/** Wheel: no hub, the centre of the ring stays empty. */
function ShuffleWheelHub() {
  return null;
}

const assets: Partial<GameAssetMap> = {
  'limbo-orb': ShuffleLimboBox,
  'wheel-pointer': ShuffleWheelPin,
  'wheel-hub': ShuffleWheelHub,
};

registerGameSkin('shuffle', { assets });
