import { memo } from 'react';
import inOutImg from '@/assets/games/in-out.png';

interface InOutThumbnailProps {
  className?: string;
}

export const InOutThumbnail = memo(function InOutThumbnail({
  className = '',
}: InOutThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={inOutImg}
        alt="In-Out Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
