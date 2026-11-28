/**
 * Cartoon art for the card games (baccarat, blackjack, hi-lo, video poker):
 * suit glyphs, court characters, the blackjack shoe and the hi-lo deck. The
 * lead registers `cardsAssets` with the cartoon skin; `card-back` is defined
 * there, not here.
 *
 * Conventions: thick #1a1a1a outlines, flat saturated fills, round joins.
 * Component assets receive `{ slot, className, style, data }`.
 *   - card-suit-*   square (viewBox 64x64), data { suit, size }
 *   - card-court-*  1:2 (viewBox 100x200), data { suit, size, rank }; a mirrored
 *                   double-ended figure like a real court card
 *   - blackjack-shoe  5:6 (viewBox 80x96)
 *   - hilo-deck       11:16 (viewBox 110x160)
 */
import type { GameAssetMap, GameAssetRenderProps } from '../../skin';

const INK = '#1a1a1a';
const SKIN = '#ffd2a1';
const CREAM = '#fff3c4';
const GOLD = '#ffc400';

const RED = 'var(--g-danger, #ff4d6d)';
const DARK = '#3b3b4f';

type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
const suitOf = (data?: Record<string, unknown>): Suit => (data?.suit as Suit | undefined) ?? 'spades';
const isRed = (s: Suit) => s === 'hearts' || s === 'diamonds';
const suitFill = (s: Suit) => (isRed(s) ? RED : DARK);

const stroke = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

// ---- suits -----------------------------------------------------------------

function SuitShape({ suit }: { suit: Suit }) {
  const fill = suitFill(suit);
  const shine = <path d="M17 20q3-5 8-5" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />;
  switch (suit) {
    case 'hearts':
      return (
        <>
          <path d="M32 56C10 40 6 28 6 20 6 11 13 6 20 6c6 0 10 3 12 8 2-5 6-8 12-8 7 0 14 5 14 14 0 8-4 20-26 36z" fill={fill} {...stroke} />
          {shine}
        </>
      );
    case 'diamonds':
      return (
        <>
          <path d="M32 4 55 32 32 60 9 32z" fill={fill} {...stroke} />
          <path d="M20 28 28 16" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
    case 'clubs':
      return (
        <>
          <path d="M28 40c0 8-2 14-6 18h20c-4-4-6-10-6-18z" fill={fill} {...stroke} />
          <circle cx="32" cy="16" r="11" fill={fill} {...stroke} />
          <circle cx="17" cy="38" r="11" fill={fill} {...stroke} />
          <circle cx="47" cy="38" r="11" fill={fill} {...stroke} />
          <circle cx="32" cy="32" r="9" fill={fill} />
          <path d="M26 12q2-4 6-4" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
    default:
      return (
        <>
          <path d="M32 4C14 22 6 30 6 40c0 8 6 13 13 13 5 0 9-2 11-6-1 6-3 10-7 13h18c-4-3-6-7-7-13 2 4 6 6 11 6 7 0 13-5 13-13C58 30 50 22 32 4z" fill={fill} {...stroke} />
          <path d="M18 34q2-5 7-7" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
  }
}

function CartoonSuit({ className, style, data }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden>
      <SuitShape suit={suitOf(data)} />
    </svg>
  );
}

// ---- court cards -----------------------------------------------------------

/** Top half of a court figure inside a 100x100 box (mirrored for the bottom). */
function Bust({ rank, robe }: { rank: 'J' | 'Q' | 'K'; robe: string }) {
  const eyes = (
    <>
      <circle cx="42" cy="58" r="3.4" fill={INK} />
      <circle cx="58" cy="58" r="3.4" fill={INK} />
      <circle cx="43" cy="57" r="1.1" fill="#fff" />
      <circle cx="59" cy="57" r="1.1" fill="#fff" />
    </>
  );
  return (
    <g>
      {/* shoulders and robe */}
      <path d="M14 100c0-18 14-26 36-26s36 8 36 26z" fill={robe} {...stroke} />
      <path d="M50 74v26" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="90" r="2.6" fill={GOLD} stroke={INK} strokeWidth="1.8" />
      <circle cx="60" cy="90" r="2.6" fill={GOLD} stroke={INK} strokeWidth="1.8" />

      {rank === 'K' ? (
        <>
          {/* beard */}
          <path d="M26 58c0 22 10 30 24 30s24-8 24-30z" fill="#fff" {...stroke} />
          <ellipse cx="50" cy="55" rx="22" ry="20" fill={SKIN} {...stroke} />
          {eyes}
          <path d="M38 67q6-5 12 0 6-5 12 0-6 7-12 3-6 4-12-3z" fill="#fff" {...stroke} strokeWidth={3} />
          <ellipse cx="50" cy="63" rx="3.4" ry="2.6" fill="#ff9d7a" stroke={INK} strokeWidth="2" />
          {/* crown */}
          <path d="M28 38 24 14l13 10 13-16 13 16 13-10-4 24z" fill={GOLD} {...stroke} />
          <circle cx="24" cy="13" r="3.2" fill={RED} stroke={INK} strokeWidth="2" />
          <circle cx="50" cy="8" r="3.2" fill={RED} stroke={INK} strokeWidth="2" />
          <circle cx="76" cy="13" r="3.2" fill={RED} stroke={INK} strokeWidth="2" />
        </>
      ) : null}

      {rank === 'Q' ? (
        <>
          {/* long hair behind the head */}
          <path d="M24 44c-6 22-6 36 4 44l8-12-2-30zm52 0c6 22 6 36-4 44l-8-12 2-30z" fill="#e0742d" {...stroke} />
          <ellipse cx="50" cy="56" rx="21" ry="20" fill={SKIN} {...stroke} />
          <path d="M29 48c8-2 16-8 21-16 5 8 13 14 21 16-2-14-10-22-21-22S31 34 29 48z" fill="#e0742d" {...stroke} />
          {eyes}
          <path d="M38 53l-4-2M62 53l4-2" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="35" cy="66" r="4" fill="#ff8fa8" opacity="0.8" />
          <circle cx="65" cy="66" r="4" fill="#ff8fa8" opacity="0.8" />
          <path d="M44 68q6 6 12 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* crown with jewel */}
          <path d="M32 32 30 14l10 8 10-12 10 12 10-8-2 18z" fill={GOLD} {...stroke} />
          <circle cx="50" cy="26" r="4.2" fill="#2d9cff" stroke={INK} strokeWidth="2.4" />
        </>
      ) : null}

      {rank === 'J' ? (
        <>
          <ellipse cx="50" cy="58" rx="21" ry="20" fill={SKIN} {...stroke} />
          {/* floppy cap with feather */}
          <path d="M26 50c0-18 10-28 26-28 12 0 22 8 22 28-8-6-14-8-24-8s-16 2-24 8z" fill="#2ecc71" {...stroke} />
          <path d="M22 50c8-6 18-8 28-8s20 2 28 8" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M66 26c10-14 22-14 28-8-6-2-10 2-14 8 6-4 10-4 14-2-8 2-12 8-16 12z" fill={RED} {...stroke} strokeWidth={3} />
          {eyes}
          <circle cx="36" cy="67" r="3.6" fill="#ff8fa8" opacity="0.8" />
          <circle cx="64" cy="67" r="3.6" fill="#ff8fa8" opacity="0.8" />
          <path d="M42 68q8 8 16 0" fill="#fff" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </g>
  );
}

function CartoonCourt({ className, style, data }: GameAssetRenderProps) {
  const suit = suitOf(data);
  const rank = ((data?.rank as string | undefined) ?? 'K') as 'J' | 'Q' | 'K';
  const robe = isRed(suit) ? RED : '#2d9cff';
  return (
    <svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <rect width="100" height="200" fill={CREAM} />
      <path d="M0 100h100" stroke={INK} strokeWidth="3" />
      <Bust rank={rank} robe={robe} />
      <g transform="rotate(180 50 100)">
        <Bust rank={rank} robe={robe} />
      </g>
      {/* suit badge on the dividing line */}
      <circle cx="50" cy="100" r="13" fill={CREAM} stroke={INK} strokeWidth="3.5" />
      <svg x="38" y="88" width="24" height="24" viewBox="0 0 64 64">
        <SuitShape suit={suit} />
      </svg>
    </svg>
  );
}

// ---- blackjack shoe --------------------------------------------------------

function CartoonShoe({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 80 96" className={className} style={style} aria-hidden>
      {/* cards fanning out of the slot */}
      <g transform="rotate(-10 40 30)">
        <rect x="22" y="6" width="30" height="42" rx="4" fill="#fff" {...stroke} strokeWidth={3} />
        <rect x="28" y="12" width="18" height="30" rx="2" fill="none" stroke="#ff4d6d" strokeWidth="2.5" strokeDasharray="4 3" />
      </g>
      <g transform="rotate(4 44 30)">
        <rect x="26" y="4" width="30" height="42" rx="4" fill="#fff" {...stroke} strokeWidth={3} />
        <rect x="32" y="10" width="18" height="30" rx="2" fill="none" stroke="#2d9cff" strokeWidth="2.5" strokeDasharray="4 3" />
      </g>
      {/* shoe body */}
      <path d="M8 40h58l8 10v36a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#ff5a36" {...stroke} />
      <path d="M8 40h58l8 10H8z" fill="#ff9a7a" {...stroke} />
      <rect x="16" y="58" width="42" height="20" rx="5" fill={GOLD} {...stroke} strokeWidth={3} />
      <path d="m37 62 2.4 5 5.4.8-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.8z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 82h50" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

// ---- hi-lo deck ------------------------------------------------------------

function DeckBack({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="86" height="124" rx="10" fill="#fff" {...stroke} />
      <rect x="8" y="8" width="70" height="108" rx="6" fill={fill} stroke={INK} strokeWidth="3" />
      <path d="M43 22 66 62 43 102 20 62z" fill="#fff" fillOpacity="0.9" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="43" cy="62" r="9" fill={GOLD} stroke={INK} strokeWidth="3" />
      <circle cx="18" cy="20" r="3" fill="#fff" />
      <circle cx="68" cy="104" r="3" fill="#fff" />
    </g>
  );
}

function CartoonDeck({ className, style }: GameAssetRenderProps) {
  return (
    <svg viewBox="0 0 110 160" className={className} style={style} aria-hidden>
      <DeckBack x={2} y={30} fill="#ff4d6d" />
      <DeckBack x={11} y={18} fill="#2ecc71" />
      <DeckBack x={22} y={4} fill="#9b5cff" />
    </svg>
  );
}

export const cardsAssets: Partial<GameAssetMap> = {
  'card-suit-spades': CartoonSuit,
  'card-suit-hearts': CartoonSuit,
  'card-suit-diamonds': CartoonSuit,
  'card-suit-clubs': CartoonSuit,
  'card-court-J': CartoonCourt,
  'card-court-Q': CartoonCourt,
  'card-court-K': CartoonCourt,
  'blackjack-shoe': CartoonShoe,
  'hilo-deck': CartoonDeck,
};
