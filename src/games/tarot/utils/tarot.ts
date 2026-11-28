import type { MinorSuit, TarotCardData, TarotDifficulty } from '../types';

export interface MajorArcanaArchetype {
  id: string;
  name: string;
  roman: string;
  weight: number;
  multipliers: Record<TarotDifficulty, number>;
  icon: string;
}

export interface MinorArcanaArchetype {
  id: string;
  name: string;
  suit: MinorSuit;
  multipliers: Record<TarotDifficulty, number>;
  isBust: boolean;
  weight: number;
}

export const MAJOR_ARCANA: MajorArcanaArchetype[] = [
  { id: 'sun', name: 'The Sun', roman: 'XIX', weight: 6, multipliers: { easy: 4.0, medium: 6.0, hard: 8.0, expert: 16.0 }, icon: 'sun' },
  { id: 'world', name: 'The World', roman: 'XXI', weight: 8, multipliers: { easy: 3.5, medium: 5.0, hard: 6.8, expert: 13.0 }, icon: 'world' },
  { id: 'star', name: 'The Star', roman: 'XVII', weight: 12, multipliers: { easy: 3.0, medium: 4.2, hard: 5.5, expert: 10.5 }, icon: 'star' },
  { id: 'wheel', name: 'Wheel of Fortune', roman: 'X', weight: 16, multipliers: { easy: 2.6, medium: 3.6, hard: 4.8, expert: 8.5 }, icon: 'wheel' },
  { id: 'magician', name: 'The Magician', roman: 'I', weight: 20, multipliers: { easy: 2.4, medium: 3.2, hard: 4.0, expert: 7.0 }, icon: 'magician' },
  { id: 'empress', name: 'The Empress', roman: 'III', weight: 25, multipliers: { easy: 2.2, medium: 2.8, hard: 3.5, expert: 6.0 }, icon: 'empress' },
  { id: 'emperor', name: 'The Emperor', roman: 'IV', weight: 30, multipliers: { easy: 2.0, medium: 2.5, hard: 3.0, expert: 5.2 }, icon: 'emperor' },
  { id: 'chariot', name: 'The Chariot', roman: 'VII', weight: 35, multipliers: { easy: 1.9, medium: 2.3, hard: 2.7, expert: 4.5 }, icon: 'chariot' },
  { id: 'strength', name: 'Strength', roman: 'VIII', weight: 40, multipliers: { easy: 1.8, medium: 2.1, hard: 2.5, expert: 4.0 }, icon: 'strength' },
  { id: 'hierophant', name: 'The Hierophant', roman: 'V', weight: 45, multipliers: { easy: 1.7, medium: 2.0, hard: 2.3, expert: 3.5 }, icon: 'hierophant' },
  { id: 'priestess', name: 'The High Priestess', roman: 'II', weight: 50, multipliers: { easy: 1.6, medium: 1.9, hard: 2.1, expert: 3.2 }, icon: 'priestess' },
  { id: 'lovers', name: 'The Lovers', roman: 'VI', weight: 60, multipliers: { easy: 1.5, medium: 1.8, hard: 1.9, expert: 2.8 }, icon: 'lovers' },
  { id: 'justice', name: 'Justice', roman: 'XI', weight: 70, multipliers: { easy: 1.4, medium: 1.7, hard: 1.8, expert: 2.6 }, icon: 'justice' },
  { id: 'temperance', name: 'Temperance', roman: 'XIV', weight: 80, multipliers: { easy: 1.35, medium: 1.6, hard: 1.7, expert: 2.4 }, icon: 'temperance' },
  { id: 'hermit', name: 'The Hermit', roman: 'IX', weight: 90, multipliers: { easy: 1.3, medium: 1.5, hard: 1.6, expert: 2.2 }, icon: 'hermit' },
  { id: 'moon', name: 'The Moon', roman: 'XVIII', weight: 100, multipliers: { easy: 1.25, medium: 1.4, hard: 1.5, expert: 2.0 }, icon: 'moon' },
  { id: 'judgement', name: 'Judgement', roman: 'XX', weight: 110, multipliers: { easy: 1.2, medium: 1.3, hard: 1.4, expert: 1.85 }, icon: 'judgement' },
  { id: 'hanged', name: 'The Hanged Man', roman: 'XII', weight: 120, multipliers: { easy: 1.15, medium: 1.25, hard: 1.35, expert: 1.75 }, icon: 'hanged' },
  { id: 'devil', name: 'The Devil', roman: 'XV', weight: 130, multipliers: { easy: 1.1, medium: 1.2, hard: 1.3, expert: 1.65 }, icon: 'devil' },
  { id: 'tower', name: 'The Tower', roman: 'XVI', weight: 140, multipliers: { easy: 1.08, medium: 1.15, hard: 1.25, expert: 1.55 }, icon: 'tower' },
  { id: 'death', name: 'Death', roman: 'XIII', weight: 150, multipliers: { easy: 1.05, medium: 1.1, hard: 1.2, expert: 1.45 }, icon: 'death' },
  { id: 'fool', name: 'The Fool', roman: '0', weight: 160, multipliers: { easy: 1.0, medium: 1.05, hard: 1.15, expert: 1.35 }, icon: 'fool' },
];

export const MINOR_ARCANA: MinorArcanaArchetype[] = [
  // Swords (Busts & Sharp Multipliers)
  { id: 'sw_10', name: 'Ten of Swords', suit: 'swords', isBust: true, weight: 75, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },
  { id: 'sw_3', name: 'Three of Swords', suit: 'swords', isBust: true, weight: 70, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },
  { id: 'sw_9', name: 'Nine of Swords', suit: 'swords', isBust: true, weight: 65, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },
  { id: 'sw_5', name: 'Five of Swords', suit: 'swords', isBust: true, weight: 60, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },
  { id: 'sw_ace', name: 'Ace of Swords', suit: 'swords', isBust: false, weight: 15, multipliers: { easy: 1.8, medium: 2.4, hard: 2.8, expert: 3.8 } },
  { id: 'sw_king', name: 'King of Swords', suit: 'swords', isBust: false, weight: 20, multipliers: { easy: 1.6, medium: 2.0, hard: 2.3, expert: 3.2 } },
  { id: 'sw_queen', name: 'Queen of Swords', suit: 'swords', isBust: false, weight: 25, multipliers: { easy: 1.4, medium: 1.75, hard: 2.0, expert: 2.7 } },
  { id: 'sw_knight', name: 'Knight of Swords', suit: 'swords', isBust: false, weight: 35, multipliers: { easy: 1.25, medium: 1.45, hard: 1.7, expert: 2.2 } },

  // Pentacles (Earth / Material Wealth)
  { id: 'pe_ace', name: 'Ace of Pentacles', suit: 'pentacles', isBust: false, weight: 15, multipliers: { easy: 1.8, medium: 2.5, hard: 3.0, expert: 4.0 } },
  { id: 'pe_king', name: 'King of Pentacles', suit: 'pentacles', isBust: false, weight: 20, multipliers: { easy: 1.6, medium: 2.1, hard: 2.4, expert: 3.3 } },
  { id: 'pe_queen', name: 'Queen of Pentacles', suit: 'pentacles', isBust: false, weight: 30, multipliers: { easy: 1.4, medium: 1.75, hard: 2.0, expert: 2.7 } },
  { id: 'pe_knight', name: 'Knight of Pentacles', suit: 'pentacles', isBust: false, weight: 40, multipliers: { easy: 1.25, medium: 1.45, hard: 1.7, expert: 2.2 } },
  { id: 'pe_10', name: 'Ten of Pentacles', suit: 'pentacles', isBust: false, weight: 50, multipliers: { easy: 1.15, medium: 1.3, hard: 1.45, expert: 1.8 } },
  { id: 'pe_7', name: 'Seven of Pentacles', suit: 'pentacles', isBust: false, weight: 65, multipliers: { easy: 1.05, medium: 1.15, hard: 1.25, expert: 1.5 } },
  { id: 'pe_5', name: 'Five of Pentacles', suit: 'pentacles', isBust: true, weight: 55, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },

  // Wands (Fire & Energy)
  { id: 'wa_ace', name: 'Ace of Wands', suit: 'wands', isBust: false, weight: 15, multipliers: { easy: 1.8, medium: 2.4, hard: 2.8, expert: 3.8 } },
  { id: 'wa_king', name: 'King of Wands', suit: 'wands', isBust: false, weight: 20, multipliers: { easy: 1.5, medium: 1.9, hard: 2.2, expert: 3.0 } },
  { id: 'wa_queen', name: 'Queen of Wands', suit: 'wands', isBust: false, weight: 30, multipliers: { easy: 1.35, medium: 1.65, hard: 1.9, expert: 2.5 } },
  { id: 'wa_8', name: 'Eight of Wands', suit: 'wands', isBust: false, weight: 45, multipliers: { easy: 1.2, medium: 1.4, hard: 1.6, expert: 2.0 } },
  { id: 'wa_4', name: 'Four of Wands', suit: 'wands', isBust: false, weight: 65, multipliers: { easy: 1.05, medium: 1.15, hard: 1.25, expert: 1.5 } },
  { id: 'wa_10', name: 'Ten of Wands', suit: 'wands', isBust: true, weight: 50, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },

  // Cups (Water & Intuition)
  { id: 'cu_ace', name: 'Ace of Cups', suit: 'cups', isBust: false, weight: 15, multipliers: { easy: 1.8, medium: 2.4, hard: 2.8, expert: 3.8 } },
  { id: 'cu_king', name: 'King of Cups', suit: 'cups', isBust: false, weight: 20, multipliers: { easy: 1.5, medium: 1.9, hard: 2.2, expert: 3.0 } },
  { id: 'cu_queen', name: 'Queen of Cups', suit: 'cups', isBust: false, weight: 30, multipliers: { easy: 1.35, medium: 1.6, hard: 1.85, expert: 2.4 } },
  { id: 'cu_knight', name: 'Knight of Cups', suit: 'cups', isBust: false, weight: 40, multipliers: { easy: 1.2, medium: 1.4, hard: 1.55, expert: 1.9 } },
  { id: 'cu_10', name: 'Ten of Cups', suit: 'cups', isBust: false, weight: 60, multipliers: { easy: 1.05, medium: 1.15, hard: 1.25, expert: 1.5 } },
  { id: 'cu_5', name: 'Five of Cups', suit: 'cups', isBust: true, weight: 55, multipliers: { easy: 0, medium: 0, hard: 0, expert: 0 } },
];

export function getDifficultyMaxWin(difficulty: TarotDifficulty): number {
  switch (difficulty) {
    case 'easy':
      return 20.0;
    case 'medium':
      return 160.0;
    case 'hard':
      return 1176.0;
    case 'expert':
      return 5000.0;
  }
}

/**
 * Weighted random draw for Major Arcana card
 */
export function drawMajorArcana(difficulty: TarotDifficulty, randFloat?: number): TarotCardData {
  const totalWeight = MAJOR_ARCANA.reduce((sum, c) => sum + c.weight, 0);
  const rnd = (randFloat ?? Math.random()) * totalWeight;

  let current = 0;
  let selected = MAJOR_ARCANA[MAJOR_ARCANA.length - 1]!;
  for (const card of MAJOR_ARCANA) {
    current += card.weight;
    if (rnd <= current) {
      selected = card;
      break;
    }
  }

  const multiplier = selected.multipliers[difficulty];

  return {
    id: `major_${selected.id}_${Date.now()}`,
    name: selected.name,
    arcana: 'major',
    roman: selected.roman,
    multiplier,
    isBust: false,
    themeColor: '#fbbf24',
  };
}

/**
 * Weighted random draw for Minor Arcana card based on difficulty bust rates
 */
export function drawMinorArcana(difficulty: TarotDifficulty, randFloat?: number): TarotCardData {
  // Calibrated bust weights:
  // Easy: ~39.5% win (60.5% bust) | Medium: ~26.3% win (73.7% bust) | Hard: ~15.8% win (84.2% bust) | Expert: ~8.8% win (91.2% bust)
  const bustMultiplier =
    difficulty === 'easy'
      ? 0.9
      : difficulty === 'medium'
        ? 1.45
        : difficulty === 'hard'
          ? 2.3
          : 3.6;

  const adjustedCards = MINOR_ARCANA.map((card) => ({
    ...card,
    effectiveWeight: card.isBust ? card.weight * bustMultiplier : card.weight,
  }));

  const totalWeight = adjustedCards.reduce((sum, c) => sum + c.effectiveWeight, 0);
  const rnd = (randFloat ?? Math.random()) * totalWeight;

  let current = 0;
  let selected = adjustedCards[adjustedCards.length - 1]!;
  for (const card of adjustedCards) {
    current += card.effectiveWeight;
    if (rnd <= current) {
      selected = card;
      break;
    }
  }

  const multiplier = selected.isBust ? 0 : selected.multipliers[difficulty];

  const suitColors: Record<MinorSuit, string> = {
    swords: '#60a5fa', // Air / Sky Blue
    cups: '#a78bfa',   // Water / Violet
    wands: '#f87171',  // Fire / Red Orange
    pentacles: '#34d399', // Earth / Emerald
  };

  return {
    id: `minor_${selected.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: selected.name,
    arcana: 'minor',
    suit: selected.suit,
    multiplier,
    isBust: selected.isBust,
    themeColor: selected.isBust ? '#ef4444' : suitColors[selected.suit],
  };
}

/**
 * Calculates the total multiplier cap based on difficulty
 */
export function calculateTarotMultiplier(
  left: TarotCardData,
  middle: TarotCardData,
  right: TarotCardData,
  difficulty: TarotDifficulty,
): number {
  if (left.isBust || right.isBust || left.multiplier === 0 || right.multiplier === 0) {
    return 0;
  }

  const raw = left.multiplier * middle.multiplier * right.multiplier;
  const maxWin = getDifficultyMaxWin(difficulty);
  const capped = Math.min(raw, maxWin);
  return Number(capped.toFixed(2));
}

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}
