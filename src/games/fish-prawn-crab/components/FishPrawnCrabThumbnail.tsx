import { memo } from 'react';
import fishPrawnCrabImg from '@/assets/games/fish-prawn-crab.png';

interface FishPrawnCrabThumbnailProps {
  className?: string;
}

export const FishPrawnCrabThumbnail = memo(function FishPrawnCrabThumbnail({
  className = '',
}: FishPrawnCrabThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={fishPrawnCrabImg}
        alt="Fish Prawn Crab Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
