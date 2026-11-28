import { memo } from 'react';
import barsImg from '@/assets/games/bars.png';

interface BarsThumbnailProps {
  className?: string;
}

export const BarsThumbnail = memo(function BarsThumbnail({
  className = '',
}: BarsThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#061626] ${className}`}
    >
      <img
        src={barsImg}
        alt="Bars Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
