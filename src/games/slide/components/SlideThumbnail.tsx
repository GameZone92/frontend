import { memo } from 'react';
import slideImg from '@/assets/games/slide.png';

interface SlideThumbnailProps {
  className?: string;
}

export const SlideThumbnail = memo(function SlideThumbnail({
  className = '',
}: SlideThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={slideImg}
        alt="Slide Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
