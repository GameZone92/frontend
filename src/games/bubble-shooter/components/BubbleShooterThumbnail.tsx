import { memo } from 'react';
import bubbleShooterImg from '@/assets/games/bubble-shooter.png';

interface BubbleShooterThumbnailProps {
  className?: string;
}

export const BubbleShooterThumbnail = memo(function BubbleShooterThumbnail({
  className = '',
}: BubbleShooterThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={bubbleShooterImg}
        alt="Bubble Shooter Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
