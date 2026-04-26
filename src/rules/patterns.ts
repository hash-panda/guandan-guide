import {
  BASE_STRENGTH,
  cardLabel,
  isJoker,
  isWildcard,
  naturalRankValue,
  rankStrength,
  sequenceWindows,
} from './cards';
import type { Card, CardRank, CompareResult, HandPattern, LevelRank, PatternKind, Rank, Suit } from './types';

const PATTERN_LABEL: Record<PatternKind, string> = {
  single: '单张',
  pair: '对子',
  triple: '三张',
  straight: '顺子',
  threePairs: '三连对',
  twoTriples: '二连三',
  fullHouse: '三带二',
  bomb: '炸弹',
  flushStraight: '同花顺',
  jokerBomb: '王炸',
  invalid: '不成牌型',
};

interface AnalyzeContext {
  cards: Card[];
  levelRank: LevelRank;
  wildcards: Card[];
  naturals: Card[];
}

function invalid(cards: Card[], reason: string): HandPattern {
  return {
    kind: 'invalid',
    label: PATTERN_LABEL.invalid,
    cards,
    rankValue: -1,
    length: cards.length,
    isBomb: false,
    wildcardCount: 0,
    normalized: 'invalid',
    reason,
  };
}

function makePattern(
  ctx: AnalyzeContext,
  kind: PatternKind,
  mainRank: Rank | CardRank,
  normalized: string,
): HandPattern {
  return {
    kind,
    label: PATTERN_LABEL[kind],
    cards: ctx.cards,
    mainRank,
    rankValue: rankStrength(mainRank, ctx.levelRank),
    length: ctx.cards.length,
    isBomb: ['bomb', 'flushStraight', 'jokerBomb'].includes(kind),
    wildcardCount: ctx.wildcards.length,
    normalized,
  };
}

function rankCounts(cards: Card[]): Map<Rank, number> {
  const counts = new Map<Rank, number>();
  for (const card of cards) {
    if (isJoker(card)) continue;
    counts.set(card.rank as Rank, (counts.get(card.rank as Rank) ?? 0) + 1);
  }
  return counts;
}

function allSameRank(ctx: AnalyzeContext, size: number): Rank | undefined {
  if (ctx.cards.length !== size || ctx.naturals.some(isJoker)) return undefined;
  const counts = rankCounts(ctx.naturals);
  if (counts.size > 1) return undefined;
  const rank = counts.keys().next().value as Rank | undefined;
  if (rank) return rank;
  return ctx.levelRank;
}

function canMakeMultiples(ctx: AnalyzeContext, groupSizes: number[], consecutive: boolean): Rank[] | undefined {
  if (ctx.naturals.some(isJoker)) return undefined;
  const total = groupSizes.reduce((sum, n) => sum + n, 0);
  if (ctx.cards.length !== total) return undefined;

  const counts = rankCounts(ctx.naturals);
  const candidates = consecutive ? sequenceWindows(groupSizes.length) : permutations(BASE_STRENGTH, groupSizes.length);

  for (const ranks of candidates) {
    if (new Set(ranks).size !== ranks.length) continue;
    let neededWildcards = 0;
    let ok = true;
    for (let i = 0; i < ranks.length; i += 1) {
      const rank = ranks[i];
      const count = counts.get(rank) ?? 0;
      const needed = groupSizes[i] - count;
      if (needed < 0) {
        ok = false;
        break;
      }
      neededWildcards += needed;
    }
    for (const rank of counts.keys()) {
      if (!ranks.includes(rank)) {
        ok = false;
        break;
      }
    }
    if (ok && neededWildcards === ctx.wildcards.length) return ranks;
  }
  return undefined;
}

function permutations<T>(items: T[], length: number): T[][] {
  if (length === 1) return items.map((item) => [item]);
  const out: T[][] = [];
  for (const item of items) {
    for (const rest of permutations(items.filter((x) => x !== item), length - 1)) {
      out.push([item, ...rest]);
    }
  }
  return out;
}

function canMakeSequence(ctx: AnalyzeContext, size: number, suit?: Exclude<Suit, 'joker'>): Rank[] | undefined {
  if (ctx.cards.length !== size || ctx.naturals.some(isJoker)) return undefined;
  if (suit && ctx.naturals.some((card) => card.suit !== suit)) return undefined;

  const counts = rankCounts(ctx.naturals);
  if ([...counts.values()].some((count) => count > 1)) return undefined;

  for (const ranks of sequenceWindows(size)) {
    const uniqueRanks = new Set(ranks);
    if (uniqueRanks.size !== size) continue;
    let ok = true;
    for (const rank of counts.keys()) {
      if (!uniqueRanks.has(rank)) {
        ok = false;
        break;
      }
    }
    if (ok && size - counts.size === ctx.wildcards.length) return ranks;
  }
  return undefined;
}

function detectJokerBomb(ctx: AnalyzeContext): HandPattern | undefined {
  if (ctx.cards.length === 4 && ctx.cards.every(isJoker)) {
    return {
      kind: 'jokerBomb',
      label: PATTERN_LABEL.jokerBomb,
      cards: ctx.cards,
      mainRank: 'RJ',
      rankValue: 1000,
      length: 4,
      isBomb: true,
      wildcardCount: 0,
      normalized: 'joker-bomb',
    };
  }
  return undefined;
}

function detectBomb(ctx: AnalyzeContext): HandPattern | undefined {
  if (ctx.cards.length < 4 || ctx.cards.length > 8 || ctx.naturals.some(isJoker)) return undefined;
  const rank = allSameRank(ctx, ctx.cards.length);
  if (!rank) return undefined;
  return makePattern(ctx, 'bomb', rank, `${ctx.cards.length}-bomb-${rank}`);
}

function detectFlushStraight(ctx: AnalyzeContext): HandPattern | undefined {
  if (ctx.cards.length !== 5) return undefined;
  const suits = [...new Set(ctx.naturals.filter((card) => !isJoker(card)).map((card) => card.suit))] as Exclude<
    Suit,
    'joker'
  >[];
  const candidateSuits = suits.length === 0 ? (['spades', 'hearts', 'clubs', 'diamonds'] as const) : suits;
  for (const suit of candidateSuits) {
    const seq = canMakeSequence(ctx, 5, suit);
    if (seq) return makePattern(ctx, 'flushStraight', seq[seq.length - 1], `flush-${suit}-${seq.join('')}`);
  }
  return undefined;
}

function detectFullHouse(ctx: AnalyzeContext): HandPattern | undefined {
  if (ctx.cards.length !== 5 || ctx.naturals.some(isJoker)) return undefined;
  const counts = rankCounts(ctx.naturals);
  for (const tripleRank of BASE_STRENGTH) {
    for (const pairRank of BASE_STRENGTH) {
      if (tripleRank === pairRank) continue;
      const tripleCount = counts.get(tripleRank) ?? 0;
      const pairCount = counts.get(pairRank) ?? 0;
      let ok = true;
      for (const rank of counts.keys()) {
        if (rank !== tripleRank && rank !== pairRank) ok = false;
      }
      if (!ok || tripleCount > 3 || pairCount > 2) continue;
      if (3 - tripleCount + 2 - pairCount === ctx.wildcards.length) {
        return makePattern(ctx, 'fullHouse', tripleRank, `full-${tripleRank}-${pairRank}`);
      }
    }
  }
  return undefined;
}

export function analyzeHand(cards: Card[], levelRank: LevelRank): HandPattern {
  if (cards.length === 0) return invalid(cards, '请选择至少一张牌。');
  const wildcards = cards.filter((card) => isWildcard(card, levelRank));
  const naturals = cards.filter((card) => !isWildcard(card, levelRank));
  const ctx: AnalyzeContext = { cards, levelRank, wildcards, naturals };

  const jokerBomb = detectJokerBomb(ctx);
  if (jokerBomb) return jokerBomb;

  const bomb = detectBomb(ctx);
  if (bomb) return bomb;

  const flushStraight = detectFlushStraight(ctx);
  if (flushStraight) return flushStraight;

  if (cards.length === 1) {
    const card = cards[0];
    return makePattern(ctx, 'single', card.rank, `single-${card.rank}`);
  }

  const pairRank = allSameRank(ctx, 2);
  if (pairRank) return makePattern(ctx, 'pair', pairRank, `pair-${pairRank}`);

  const tripleRank = allSameRank(ctx, 3);
  if (tripleRank) return makePattern(ctx, 'triple', tripleRank, `triple-${tripleRank}`);

  const straight = canMakeSequence(ctx, 5);
  if (straight) return makePattern(ctx, 'straight', straight[straight.length - 1], `straight-${straight.join('')}`);

  const fullHouse = detectFullHouse(ctx);
  if (fullHouse) return fullHouse;

  const threePairs = canMakeMultiples(ctx, [2, 2, 2], true);
  if (threePairs) {
    return makePattern(ctx, 'threePairs', threePairs[threePairs.length - 1], `three-pairs-${threePairs.join('')}`);
  }

  const twoTriples = canMakeMultiples(ctx, [3, 3], true);
  if (twoTriples) {
    return makePattern(ctx, 'twoTriples', twoTriples[twoTriples.length - 1], `two-triples-${twoTriples.join('')}`);
  }

  return invalid(
    cards,
    `这 ${cards.length} 张牌暂时不能组成 2025 世界规则教程里的基础牌型：${cards.map(cardLabel).join('、')}。`,
  );
}

function bombPower(pattern: HandPattern): number {
  if (pattern.kind === 'jokerBomb') return 900;
  if (pattern.kind === 'bomb') return pattern.length >= 6 ? 500 + pattern.length * 20 : 100 + pattern.length * 20;
  if (pattern.kind === 'flushStraight') return 450;
  return 0;
}

export function compareHands(challengerCards: Card[], targetCards: Card[], levelRank: LevelRank): CompareResult {
  const challenger = analyzeHand(challengerCards, levelRank);
  const target = analyzeHand(targetCards, levelRank);

  if (challenger.kind === 'invalid') {
    return { canBeat: false, label: '不能压', reason: challenger.reason ?? '挑战牌型无效。', challenger, target };
  }
  if (target.kind === 'invalid') {
    return { canBeat: true, label: '可出', reason: '桌面目标不是有效牌型，当前牌可作为首出。', challenger, target };
  }

  if (challenger.isBomb || target.isBomb) {
    const cPower = bombPower(challenger);
    const tPower = bombPower(target);
    if (cPower !== tPower) {
      return {
        canBeat: cPower > tPower,
        label: cPower > tPower ? '可以压过' : '不能压过',
        reason: cPower > tPower ? `${challenger.label}优先级更高。` : `${target.label}优先级更高。`,
        challenger,
        target,
      };
    }
    const canBeat = challenger.rankValue > target.rankValue;
    return {
      canBeat,
      label: canBeat ? '可以压过' : '不能压过',
      reason: canBeat ? '同级炸弹按主值比较。' : '同级炸弹需要更大的主值。',
      challenger,
      target,
    };
  }

  if (challenger.kind !== target.kind || challenger.length !== target.length) {
    return {
      canBeat: false,
      label: '不能压过',
      reason: '非炸弹牌必须同牌型、同张数才能比较。',
      challenger,
      target,
    };
  }

  const canBeat = challenger.rankValue > target.rankValue;
  return {
    canBeat,
    label: canBeat ? '可以压过' : '不能压过',
    reason: canBeat ? '同牌型按关键牌点数比较。' : '同牌型需要关键牌更大。',
    challenger,
    target,
  };
}

export function patternSummary(pattern: HandPattern): string {
  if (pattern.kind === 'invalid') return pattern.reason ?? '不成牌型';
  const wildcardText = pattern.wildcardCount > 0 ? `，含 ${pattern.wildcardCount} 张逢人配` : '';
  const rankText = pattern.mainRank ? `，关键牌 ${pattern.mainRank}` : '';
  return `${pattern.label}${rankText}${wildcardText}`;
}

export function nextLevel(current: LevelRank, steps: number): LevelRank {
  const order: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const idx = order.indexOf(current);
  return order[Math.min(order.length - 1, idx + steps)];
}

export function displayRankValue(rank: CardRank, levelRank: LevelRank): number {
  return rank === 'BJ' || rank === 'RJ' ? rankStrength(rank, levelRank) : naturalRankValue(rank);
}
