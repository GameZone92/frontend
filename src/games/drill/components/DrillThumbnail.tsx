import { memo } from 'react';
import drillImg from '@/assets/games/drill.png';

interface DrillThumbnailProps {
  className?: string;
}

export const DrillThumbnail = memo(function DrillThumbnail({
  className = '',
}: DrillThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#06241b] ${className}`}
    >
      <img
        src={drillImg}
        alt="Drill Rig"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
