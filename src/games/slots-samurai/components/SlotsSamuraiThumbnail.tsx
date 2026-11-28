import { memo } from 'react';
import slotsSamuraiImg from '@/assets/games/slots-samurai/images/slots-samurai-cover.png';

interface SlotsSamuraiThumbnailProps {
  className?: string;
}

export const SlotsSamuraiThumbnail = memo(function SlotsSamuraiThumbnail({
  className = '',
}: SlotsSamuraiThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={slotsSamuraiImg}
        alt="Slots Samurai Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
