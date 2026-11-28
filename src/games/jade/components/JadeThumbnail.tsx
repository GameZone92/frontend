import { memo } from 'react';
import jadeImg from '@/assets/games/jade.png';

interface JadeThumbnailProps {
  className?: string;
}

export const JadeThumbnail = memo(function JadeThumbnail({
  className = '',
}: JadeThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={jadeImg}
        alt="Jade Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
