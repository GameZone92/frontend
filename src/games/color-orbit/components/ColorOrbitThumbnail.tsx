import { memo } from 'react';
import ringOfFortuneImg from '@/assets/games/ring-of-fortune.png';

interface ColorOrbitThumbnailProps {
  className?: string;
}

export const ColorOrbitThumbnail = memo(function ColorOrbitThumbnail({
  className = '',
}: ColorOrbitThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={ringOfFortuneImg}
        alt="Ring of Fortune Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
