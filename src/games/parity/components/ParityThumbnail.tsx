import { memo } from 'react';
import parityImg from '@/assets/games/parity.png';

interface ParityThumbnailProps {
  className?: string;
}

export const ParityThumbnail = memo(function ParityThumbnail({
  className = '',
}: ParityThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={parityImg}
        alt="Parity Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
