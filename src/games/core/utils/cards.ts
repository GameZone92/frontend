export function parseCardStr(card: any): { rank: number; suit: string } {
  if (!card) return { rank: 2, suit: 'spades' };
  if (typeof card === 'object' && card.rank !== undefined && card.suit !== undefined) {
    let r = Number(card.rank);
    if (isNaN(r)) {
      const s = String(card.rank).toUpperCase();
      if (s === 'A') r = 14;
      else if (s === 'K') r = 13;
      else if (s === 'Q') r = 12;
      else if (s === 'J') r = 11;
      else r = parseInt(s, 10) || 2;
    }
    return { rank: r, suit: String(card.suit).toLowerCase() };
  }
  const str = String(card).toLowerCase();
  const parts = str.split(' of ');
  const rStr = parts[0]?.trim();
  const sStr = parts[1]?.trim() || 'spades';
  let rank = 2;
  if (rStr === 'a' || rStr === '14' || rStr === '1') rank = 14;
  else if (rStr === 'k' || rStr === '13') rank = 13;
  else if (rStr === 'q' || rStr === '12') rank = 12;
  else if (rStr === 'j' || rStr === '11') rank = 11;
  else rank = parseInt(rStr || '2', 10) || 2;
  return { rank, suit: sStr };
}
