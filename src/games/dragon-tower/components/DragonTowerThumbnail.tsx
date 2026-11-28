import dragonTowerImg from '../../../assets/games/dragon-tower.png';

export function DragonTowerThumbnail({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full h-full overflow-hidden rounded-xl ${className}`}>
      <img
        src={dragonTowerImg}
        alt="Dragon Tower"
        className="w-full h-full object-cover select-none"
        loading="lazy"
      />
    </div>
  );
}
