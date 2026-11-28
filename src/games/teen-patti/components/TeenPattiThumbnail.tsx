import { memo } from 'react';
import teenPattiImg from '@/assets/games/teen-patti.png';

interface TeenPattiThumbnailProps {
  className?: string;
}

export const TeenPattiThumbnail = memo(function TeenPattiThumbnail({
  className = '',
}: TeenPattiThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={teenPattiImg}
        alt="Teen Patti Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});
