import chickenImg from '../assets/images/chicken-cross.png';

export function ChickenThumbnail({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative size-full overflow-hidden rounded-(--g-radius) bg-blue-600 ${className}`}
    >
      <img
        src={chickenImg}
        alt="Chicken Road"
        className="size-full object-cover transition-transform duration-300 hover:scale-105"
        loading="lazy"
      />
    </div>
  );
}
