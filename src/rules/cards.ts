import type { Card, CardRank, LevelRank, Rank, Suit } from './types';

export const SUITS: Exclude<Suit, 'joker'>[] = ['spades', 'hearts', 'clubs', 'diamonds'];
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const JOKERS: CardRank[] = ['BJ', 'RJ'];

export const SUIT_LABEL: Record<Suit, string> = {
  spades: '黑桃',
  hearts: '红桃',
  clubs: '梅花',
  diamonds: '方片',
  joker: '王',
};

export const SUIT_GLYPH: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  clubs: '♣',
  diamonds: '♦',
  joker: '',
};

export const RANK_LABEL: Record<CardRank, string> = {
  A: 'A',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  '10': '10',
  J: 'J',
  Q: 'Q',
  K: 'K',
  BJ: '小王',
  RJ: '大王',
};

export const NATURAL_SEQUENCE: Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
  'A',
];

export const BASE_STRENGTH: Rank[] = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];

export function makeCard(suit: Suit, rank: CardRank, deck: 1 | 2 = 1): Card {
  return {
    id: `${suit}-${rank}-${deck}`,
    suit,
    rank,
    deck,
  };
}

export function generateDoubleDeck(): Card[] {
  const cards: Card[] = [];
  for (const deck of [1, 2] as const) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        cards.push(makeCard(suit, rank, deck));
      }
    }
    cards.push(makeCard('joker', 'BJ', deck));
    cards.push(makeCard('joker', 'RJ', deck));
  }
  return cards;
}

export function cardFromCode(code: string, deck: 1 | 2 = 1): Card {
  if (code === 'BJ' || code === 'RJ') return makeCard('joker', code, deck);
  const suitCode = code[0];
  const rank = code.slice(1) as Rank;
  const suitMap: Record<string, Suit> = {
    S: 'spades',
    H: 'hearts',
    C: 'clubs',
    D: 'diamonds',
  };
  const suit = suitMap[suitCode];
  if (!suit || !RANKS.includes(rank)) {
    throw new Error(`Unknown card code: ${code}`);
  }
  return makeCard(suit, rank, deck);
}

export function cardsFromCodes(codes: string[]): Card[] {
  const seen = new Map<string, number>();
  return codes.map((code) => {
    const n = (seen.get(code) ?? 0) + 1;
    seen.set(code, n);
    return cardFromCode(code, n > 1 ? 2 : 1);
  });
}

export function isJoker(card: Card): boolean {
  return card.suit === 'joker';
}

export function isWildcard(card: Card, levelRank: LevelRank): boolean {
  return card.suit === 'hearts' && card.rank === levelRank;
}

export function rankStrength(rank: CardRank, levelRank: LevelRank): number {
  if (rank === 'RJ') return 16;
  if (rank === 'BJ') return 15;
  if (rank === levelRank) return 14;
  return BASE_STRENGTH.indexOf(rank) + 1;
}

export function naturalRankValue(rank: Rank): number {
  return BASE_STRENGTH.indexOf(rank) + 1;
}

export function cardLabel(card: Card): string {
  if (card.suit === 'joker') return RANK_LABEL[card.rank];
  return `${SUIT_LABEL[card.suit]}${RANK_LABEL[card.rank]}`;
}

export function sortCards(cards: Card[], levelRank: LevelRank): Card[] {
  return [...cards].sort((a, b) => {
    const d = rankStrength(a.rank, levelRank) - rankStrength(b.rank, levelRank);
    if (d !== 0) return d;
    return a.suit.localeCompare(b.suit);
  });
}

export function sequenceWindows(size: number): Rank[][] {
  const windows: Rank[][] = [];
  for (let i = 0; i <= NATURAL_SEQUENCE.length - size; i += 1) {
    windows.push(NATURAL_SEQUENCE.slice(i, i + size));
  }
  return windows;
}
