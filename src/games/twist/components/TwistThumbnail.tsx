import { memo } from 'react';
import twistImg from '@/assets/games/twist.png';

interface TwistThumbnailProps {
  className?: string;
}

export const TwistThumbnail = memo(function TwistThumbnail({
  className = '',
}: TwistThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#090d16] ${className}`}
    >
      <img
        src={twistImg}
        alt="Twist Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});

