import { memo } from 'react';
import tarotImg from '@/assets/games/tarot.png';

interface TarotThumbnailProps {
  className?: string;
}

export const TarotThumbnail = memo(function TarotThumbnail({
  className = '',
}: TarotThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#090d16] ${className}`}
    >
      <img
        src={tarotImg}
        alt="Tarot Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
