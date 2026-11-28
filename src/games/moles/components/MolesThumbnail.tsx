import { memo } from 'react';
import molesImg from '@/assets/games/moles.png';

interface MolesThumbnailProps {
  className?: string;
}

export const MolesThumbnail = memo(function MolesThumbnail({
  className = '',
}: MolesThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#1a1405] ${className}`}
    >
      <img
        src={molesImg}
        alt="Moles"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
