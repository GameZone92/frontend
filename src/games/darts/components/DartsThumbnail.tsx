import { memo } from 'react';
import dartsImg from '@/assets/games/darts.png';

interface DartsThumbnailProps {
  className?: string;
}

export const DartsThumbnail = memo(function DartsThumbnail({
  className = '',
}: DartsThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={dartsImg}
        alt="Darts Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
