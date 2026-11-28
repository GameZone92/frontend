import { memo } from 'react';
import stellarRushImg from '@/assets/games/stellar-rush.png';

interface StellarRushThumbnailProps {
  className?: string;
}

export const StellarRushThumbnail = memo(function StellarRushThumbnail({
  className = '',
}: StellarRushThumbnailProps) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-[#0b0e14] ${className}`}
    >
      <img
        src={stellarRushImg}
        alt="Stellar Rush Original Game"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
});

