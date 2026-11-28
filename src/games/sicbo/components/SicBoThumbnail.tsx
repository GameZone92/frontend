import { memo } from 'react';
import sicBoImg from '@/assets/games/sicbo.png';

interface SicBoThumbnailProps {
  className?: string;
}

export const SicBoThumbnail = memo(function SicBoThumbnail({
  className = '',
}: SicBoThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={sicBoImg}
        alt="Sic Bo Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
