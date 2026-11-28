import { memo } from 'react';
import colorDiceImg from '@/assets/games/color-dice.png';

interface ColorDiceThumbnailProps {
  className?: string;
}

export const ColorDiceThumbnail = memo(function ColorDiceThumbnail({
  className = '',
}: ColorDiceThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={colorDiceImg}
        alt="Color Dice Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
