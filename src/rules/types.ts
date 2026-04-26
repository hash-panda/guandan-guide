export type Suit = 'spades' | 'hearts' | 'clubs' | 'diamonds' | 'joker';

export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export type JokerRank = 'BJ' | 'RJ';
export type CardRank = Rank | JokerRank;
export type LevelRank = Rank;

export interface Card {
  id: string;
  suit: Suit;
  rank: CardRank;
  deck: 1 | 2;
}

export type PatternKind =
  | 'single'
  | 'pair'
  | 'triple'
  | 'straight'
  | 'threePairs'
  | 'twoTriples'
  | 'fullHouse'
  | 'bomb'
  | 'flushStraight'
  | 'jokerBomb'
  | 'invalid';

export interface HandPattern {
  kind: PatternKind;
  label: string;
  cards: Card[];
  mainRank?: Rank | JokerRank;
  rankValue: number;
  length: number;
  isBomb: boolean;
  wildcardCount: number;
  normalized: string;
  reason?: string;
}

export interface CompareResult {
  canBeat: boolean;
  label: string;
  reason: string;
  challenger: HandPattern;
  target: HandPattern;
}

export interface RulePreset {
  id: 'world-2025';
  name: string;
  deckSize: number;
  handSize: number;
  description: string;
}

export type Seat = 'east' | 'south' | 'west' | 'north';
export type Team = 'red' | 'blue';

export interface TrickState {
  levelRank: LevelRank;
  leadSeat: Seat;
  target?: Card[];
  challenger: Card[];
}

export interface TributeState {
  mode: 'single' | 'double' | 'resist';
  tributeFrom: Seat[];
  tributeTo: Seat[];
  resisted: boolean;
}

export interface UpgradeResult {
  winningTeam: Team;
  firstSeat: Seat;
  partnerSeat: Seat;
  partnerPlace: 2 | 3 | 4;
  steps: 1 | 2 | 3;
  label: string;
}
