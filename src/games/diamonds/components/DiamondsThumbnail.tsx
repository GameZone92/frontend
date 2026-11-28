import { memo } from 'react';
import diamondsImg from '@/assets/games/diamonds.png';

interface DiamondsThumbnailProps {
  className?: string;
}

export const DiamondsThumbnail = memo(function DiamondsThumbnail({
  className = '',
}: DiamondsThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#061626] ${className}`}
    >
      <img
        src={diamondsImg}
        alt="Diamonds Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
