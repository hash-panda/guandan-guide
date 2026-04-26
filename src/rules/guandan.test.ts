import { describe, expect, it } from 'vitest';
import {
  analyzeHand,
  cardsFromCodes,
  compareHands,
  computeUpgrade,
  generateDoubleDeck,
  isWildcard,
  nextLevel,
  tributeForMode,
} from './index';

describe('Guandan world-2025 rule helpers', () => {
  it('generates a complete double deck', () => {
    const deck = generateDoubleDeck();
    expect(deck).toHaveLength(108);
    expect(deck.filter((card) => card.rank === 'RJ')).toHaveLength(2);
    expect(deck.filter((card) => card.suit === 'hearts' && card.rank === '5')).toHaveLength(2);
  });

  it('marks only heart level cards as wildcards', () => {
    const [heartFive, spadeFive] = cardsFromCodes(['H5', 'S5']);
    expect(isWildcard(heartFive, '5')).toBe(true);
    expect(isWildcard(spadeFive, '5')).toBe(false);
  });

  it('recognizes basic hand patterns', () => {
    expect(analyzeHand(cardsFromCodes(['S8']), '5').kind).toBe('single');
    expect(analyzeHand(cardsFromCodes(['S8', 'H8']), '5').kind).toBe('pair');
    expect(analyzeHand(cardsFromCodes(['S8', 'H8', 'C8']), '5').kind).toBe('triple');
    expect(analyzeHand(cardsFromCodes(['S6', 'H7', 'C8', 'D9', 'S10']), '5').kind).toBe('straight');
    expect(analyzeHand(cardsFromCodes(['S6', 'H6', 'C7', 'D7', 'S8', 'H8']), '5').kind).toBe('threePairs');
    expect(analyzeHand(cardsFromCodes(['S6', 'H6', 'C6', 'D7', 'S7', 'H7']), '5').kind).toBe('twoTriples');
    expect(analyzeHand(cardsFromCodes(['S6', 'H6', 'C6', 'D9', 'S9']), '5').kind).toBe('fullHouse');
  });

  it('uses heart level cards to complete legal patterns', () => {
    const wildPair = analyzeHand(cardsFromCodes(['S8', 'H5']), '5');
    expect(wildPair.kind).toBe('pair');
    expect(wildPair.wildcardCount).toBe(1);

    const wildStraight = analyzeHand(cardsFromCodes(['S6', 'H7', 'H5', 'D9', 'S10']), '5');
    expect(wildStraight.kind).toBe('straight');
  });

  it('recognizes bomb hierarchy patterns', () => {
    expect(analyzeHand(cardsFromCodes(['S8', 'H8', 'C8', 'D8']), '5').kind).toBe('bomb');
    expect(analyzeHand(cardsFromCodes(['S8', 'S9', 'S10', 'SJ', 'SQ']), '5').kind).toBe('flushStraight');
    expect(analyzeHand(cardsFromCodes(['BJ', 'BJ', 'RJ', 'RJ']), '5').kind).toBe('jokerBomb');
  });

  it('compares non-bombs by matching pattern and key rank', () => {
    const result = compareHands(cardsFromCodes(['S9', 'H9']), cardsFromCodes(['S8', 'H8']), '5');
    expect(result.canBeat).toBe(true);
    expect(compareHands(cardsFromCodes(['S9']), cardsFromCodes(['S8', 'H8']), '5').canBeat).toBe(false);
  });

  it('lets bombs beat ordinary patterns and respects larger bomb classes', () => {
    expect(compareHands(cardsFromCodes(['S8', 'H8', 'C8', 'D8']), cardsFromCodes(['S9', 'H9']), '5').canBeat).toBe(
      true,
    );
    expect(
      compareHands(
        cardsFromCodes(['S8', 'H8', 'C8', 'D8', 'S8', 'H5']),
        cardsFromCodes(['S9', 'S10', 'SJ', 'SQ', 'SK']),
        '5',
      ).canBeat,
    ).toBe(true);
  });

  it('computes tribute modes and upgrade results', () => {
    expect(tributeForMode('resist').resisted).toBe(true);
    expect(tributeForMode('double').tributeFrom).toHaveLength(2);

    const result = computeUpgrade(['east', 'west', 'south', 'north']);
    expect(result.steps).toBe(3);
    expect(result.label).toContain('升 3 级');
    expect(nextLevel('8', result.steps)).toBe('J');
  });
});
