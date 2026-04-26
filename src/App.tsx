import {
  ArrowRightLeft,
  CheckCircle2,
  ChevronDown,
  Gauge,
  Menu,
  RotateCcw,
  Shuffle,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  RANKS,
  RANK_LABEL,
  SEAT_LABEL,
  SUIT_GLYPH,
  SUIT_LABEL,
  WORLD_2025_PRESET,
  analyzeHand,
  cardLabel,
  cardsFromCodes,
  compareHands,
  computeUpgrade,
  generateDoubleDeck,
  isWildcard,
  nextLevel,
  patternSummary,
  sortCards,
  tributeForMode,
} from './rules';
import type { Card, LevelRank, Seat } from './rules';

type Theme = 'paper' | 'lacquer' | 'table';
type Lang = 'en' | 'zh';

const SECTIONS = [
  { id: 'section-table', num: '01', key: 'table' },
  { id: 'section-level', num: '02', key: 'level' },
  { id: 'section-patterns', num: '03', key: 'patterns' },
  { id: 'section-tribute', num: '04', key: 'tribute' },
  { id: 'section-score', num: '05', key: 'score' },
] as const;

const LEVELS: LevelRank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const ALL_CARDS = generateDoubleDeck();
const UNIQUE_CARDS = ALL_CARDS.filter((card) => card.deck === 1);

const COPY = {
  en: {
    brand: 'Guandan',
    brandSub: 'Visual Guide',
    navAria: 'Tutorial sections',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    theme: 'Theme',
    language: 'Language',
    level: 'Level rank',
    themes: { paper: 'Paper', table: 'Table', lacquer: 'Night' },
    sections: {
      table: { label: 'The table', eyebrow: 'Section 01 · Where the deal begins', title: 'The table' },
      level: { label: 'Level & wild', eyebrow: 'Section 02 · The rank that changes everything', title: 'Level rank & wild cards' },
      patterns: { label: 'Patterns', eyebrow: 'Section 03 · You cannot beat what you cannot name', title: 'Patterns & power' },
      tribute: { label: 'Tribute', eyebrow: 'Section 04 · The exchange before the next deal', title: 'Tribute & return' },
      score: { label: 'Scoring up', eyebrow: 'Section 05 · How far the winners climb', title: 'Finish & level up' },
    },
    hero: {
      kicker: 'WORLD 2025 RULES · 2 TEAMS · DOUBLE DECK',
      eyebrow: 'Guandan Visual Guide',
      titleA: 'Guandan',
      titleB: 'Visual Guide',
      desc: 'Start with 108 cards, 27-card hands, the level rank and the heart wild card, then watch patterns, pressure, tribute and promotion become a living table.',
      deck: 'cards',
      hand: 'per hand',
      currentLevel: 'level rank',
      levelAria: 'Choose level rank',
      seats: { north: 'N', west: 'W', east: 'E', south: 'S' },
    },
    deck: {
      title: 'Double-deck browser',
      desc: 'Two standard decks: 8 copies of every ordinary rank and 2 copies of each joker. After the deal, every player holds 27 cards.',
      deal: 'Deal',
      reset: 'Reset deal',
      filters: { all: 'All', spades: 'Spades', hearts: 'Hearts', clubs: 'Clubs', diamonds: 'Diamonds', joker: 'Jokers' },
      selected: 'Inspecting',
      jokerDesc: 'Jokers are the highest single cards and can form the unbeatable joker bomb.',
      cardDesc: (suit: string, rank: string) => `${suit} ${rank}: 2 physical copies across the two decks.`,
      note: 'The deal animation shows tempo and distribution, not random shuffling.',
    },
    levelBox: {
      title: 'Level selector',
      desc: 'The current level rank rises above ordinary ranks; the heart of that rank becomes the flexible wild card.',
      levelCard: 'Level',
      wildCard: 'Wild',
      lab: 'Wild-card sandbox',
      labTitle: (rank: string) => `Heart ${rank} can stand in for the missing card`,
      labDesc: 'This sample is one card short of a straight. The rule engine identifies the result instead of relying on hard-coded copy.',
      imagine: (rank: string) => `as ${rank}`,
      replace: (rank: string) => `Use as ${rank}`,
      banner: 'The wild card does not change the whole game; it changes how this play can be interpreted.',
    },
    patterns: {
      title: 'Pattern recognizer',
      desc: 'Pick an example. The engine returns a unified pattern: name, key rank, length, bomb class and failure reason.',
      compareTitle: 'Bomb comparator',
      compareDesc: 'Bombs beat ordinary plays. A straight flush beats bombs up to five cards; six-card and larger bombs climb above it.',
      tableCards: 'On table',
      myPlay: 'My play',
      ladderTitle: 'Bomb ladder',
      ladder: ['4-card bomb', '5-card bomb', 'Straight flush', '6-card bomb', '7-card bomb', '8-card bomb', 'Joker bomb'],
      note: 'Bombs in the same class compare by key rank. Ordinary plays must match both pattern and card count.',
    },
    tribute: {
      title: 'Tribute simulator',
      desc: 'The last finisher pays tribute to the first finisher. In a double-last result, both losing players tribute. Resistance skips the exchange.',
      modes: { single: 'Single', double: 'Double', resist: 'Resist' },
      flow: 'Current flow',
      flowTitle: {
        single: 'Single tribute: last to first',
        double: 'Double tribute: both last players pay',
        resist: 'Resist: skip the exchange',
      },
      bullets: [
        'Tribute usually gives the strongest eligible card; the receiver returns one card.',
        'Double tribute behaves like two simultaneous exchange lines.',
        'Resistance prevents a runaway opening advantage. This first version demonstrates the flow, not every local variant.',
      ],
    },
    score: {
      title: 'Promotion calculator',
      desc: 'After a hand ends, the first finisher’s team promotes according to the partner’s finish. Try each result to see the level move.',
      result: 'Result',
      next: (rank: string) => `Next hand: ${rank}`,
      note: 'After A the endgame context begins; this guide shows the base promotion path.',
      explain: (first: string, partner: string, place: number, steps: number) =>
        `${first} finished first; partner ${partner} finished ${place}, so the team advances ${steps} level${steps > 1 ? 's' : ''}.`,
    },
  },
  zh: {
    brand: '掼蛋',
    brandSub: '可视化教程',
    navAria: '教程章节',
    menuOpen: '打开菜单',
    menuClose: '关闭菜单',
    theme: '主题',
    language: '语言',
    level: '当前级牌',
    themes: { paper: '宣纸', table: '牌桌', lacquer: '夜局' },
    sections: {
      table: { label: '认识牌局', eyebrow: 'Section 01 · 牌桌从哪里开始', title: '认识牌局' },
      level: { label: '级牌与逢人配', eyebrow: 'Section 02 · 整局都围绕它变化', title: '级牌与逢人配' },
      patterns: { label: '牌型与大小', eyebrow: 'Section 03 · 能不能压，要先认牌型', title: '牌型与大小' },
      tribute: { label: '进贡还贡', eyebrow: 'Section 04 · 下一局开局前的交换', title: '进贡还贡' },
      score: { label: '胜负与升级', eyebrow: 'Section 05 · 一局结束后升几级', title: '胜负与升级' },
    },
    hero: {
      kicker: 'WORLD 2025 RULES · 四人两队 · 双副牌',
      eyebrow: 'Guandan Visual Guide',
      titleA: '掼蛋',
      titleB: '可视化教程',
      desc: '从 108 张牌、27 张手牌、级牌与逢人配出发，把牌型、压制、贡还牌和升级做成一张会呼吸的牌桌。',
      deck: '张牌',
      hand: '张手牌',
      currentLevel: '当前级牌',
      levelAria: '选择当前级牌',
      seats: { north: '北', west: '西', east: '东', south: '南' },
    },
    deck: {
      title: '双副牌浏览器',
      desc: '每种普通牌有 8 张，大小王各 2 张；发完后每人 27 张。',
      deal: '发牌',
      reset: '重置发牌',
      filters: { all: '全部', spades: '黑桃', hearts: '红桃', clubs: '梅花', diamonds: '方片', joker: '王' },
      selected: '当前查看',
      jokerDesc: '大小王是最高的单张，也能组成王炸。',
      cardDesc: (suit: string, rank: string) => `${suit} ${rank} 在两副牌里共有 2 张。`,
      note: '发牌顺序在这里只做可视化节奏，不模拟真实洗牌随机性。',
    },
    levelBox: {
      title: '级牌选择器',
      desc: '当前级牌会被抬到普通牌最高；其中红桃级牌成为逢人配。',
      levelCard: '级牌',
      wildCard: '逢人配',
      lab: '逢人配沙盘',
      labTitle: (rank: string) => `红桃${rank}可以临时当作缺的牌`,
      labDesc: '下面这组牌缺一张 8 时可以成为顺子。规则引擎会按牌型自动识别，不需要把替代结果写死。',
      imagine: (rank: string) => `想象成 ${rank}`,
      replace: (rank: string) => `替作 ${rank}`,
      banner: '逢人配不改变牌局的主线，改变的是这一次出牌能被解释成什么牌型。',
    },
    patterns: {
      title: '牌型识别器',
      desc: '点一个示例，规则引擎会返回统一牌型结构：名称、关键牌、张数、炸弹属性和失败原因。',
      compareTitle: '炸弹比较器',
      compareDesc: '炸弹可以压普通牌；同花顺高于五张内炸弹，六张及以上炸弹再往上。',
      tableCards: '桌面牌',
      myPlay: '我要出',
      ladderTitle: '炸弹阶梯',
      ladder: ['四张炸弹', '五张炸弹', '同花顺', '六张炸弹', '七张炸弹', '八张炸弹', '王炸'],
      note: '同级炸弹再按关键牌大小比较；普通牌型之间必须同牌型、同张数。',
    },
    tribute: {
      title: '贡还牌模拟器',
      desc: '末游向头游进贡；双下时两名落后玩家分别进贡；满足抗贡条件时直接跳过。',
      modes: { single: '单贡', double: '双贡', resist: '抗贡' },
      flow: '当前流程',
      flowTitle: {
        single: '单贡：末游进贡给头游',
        double: '双贡：双下同时进贡',
        resist: '抗贡：满足条件则免贡',
      },
      bullets: [
        '进贡通常交出手里最大的可进贡牌，头游收到后还一张牌。',
        '双下时贡牌流程更像两条同时发生的交换线。',
        '抗贡是为了避免牌局开局劣势过大，首版教程只演示流程，不展开地方变体。',
      ],
    },
    score: {
      title: '升级计算器',
      desc: '一局结束后，头游所在队按搭档名次升级。点不同结果，看级牌怎么推进。',
      result: '计算结果',
      next: (rank: string) => `下一局打 ${rank}`,
      note: '到 A 后进入收官语境；首版只呈现基础升级路线。',
      explain: (first: string, partner: string, place: number, steps: number) =>
        `${first}先走完，搭档${partner}是第 ${place} 名，所以本队升 ${steps} 级。`,
    },
  },
} as const;

const PATTERN_LABELS = {
  en: {
    single: 'Single',
    pair: 'Pair',
    triple: 'Triple',
    straight: 'Straight',
    threePairs: 'Three consecutive pairs',
    twoTriples: 'Two consecutive triples',
    fullHouse: 'Triple with pair',
    bomb: 'Bomb',
    flushStraight: 'Straight flush',
    jokerBomb: 'Joker bomb',
    invalid: 'Invalid pattern',
  },
  zh: {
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
  },
} as const;

const SUIT_NAMES = {
  en: { spades: 'Spades', hearts: 'Hearts', clubs: 'Clubs', diamonds: 'Diamonds', joker: 'Joker' },
  zh: SUIT_LABEL,
} as const;

const SEAT_NAMES = {
  en: { east: 'East', south: 'South', west: 'West', north: 'North' },
  zh: SEAT_LABEL,
} as const;

const TEAM_NAMES = {
  en: { red: 'Red team', blue: 'Blue team' },
  zh: { red: '红队', blue: '蓝队' },
} as const;

function cardName(card: Card, lang: Lang): string {
  if (lang === 'zh') return cardLabel(card);
  if (card.suit === 'joker') return card.rank === 'RJ' ? 'Red Joker' : 'Black Joker';
  return `${RANK_LABEL[card.rank]} of ${SUIT_NAMES.en[card.suit]}`;
}

function formatPattern(pattern: ReturnType<typeof analyzeHand>, lang: Lang): string {
  if (pattern.kind === 'invalid') return lang === 'en' ? 'Invalid pattern' : pattern.reason ?? '不成牌型';
  const label = PATTERN_LABELS[lang][pattern.kind];
  const rankText = pattern.mainRank ? (lang === 'en' ? `, key ${pattern.mainRank}` : `，关键牌 ${pattern.mainRank}`) : '';
  const wildText =
    pattern.wildcardCount > 0
      ? lang === 'en'
        ? `, ${pattern.wildcardCount} wild`
        : `，含 ${pattern.wildcardCount} 张逢人配`
      : '';
  return `${label}${rankText}${wildText}`;
}

function formatCompareReason(reason: string, lang: Lang): string {
  if (lang === 'zh') return reason;
  if (reason.includes('优先级更高')) return 'The higher bomb class wins.';
  if (reason.includes('同级炸弹按主值比较')) return 'Bombs in the same class compare by key rank.';
  if (reason.includes('同级炸弹需要更大的主值')) return 'A bomb in the same class needs a higher key rank.';
  if (reason.includes('非炸弹牌必须同牌型')) return 'Non-bomb plays must match both pattern and card count.';
  if (reason.includes('同牌型按关键牌')) return 'Matching patterns compare by key rank.';
  if (reason.includes('同牌型需要关键牌更大')) return 'The key rank must be higher.';
  if (reason.includes('挑战牌型无效')) return 'The challenger is not a valid pattern.';
  return 'This play follows the rule engine result.';
}

function formatUpgradeLabel(steps: number, lang: Lang): string {
  if (lang === 'zh') return steps === 3 ? '双下，升 3 级' : steps === 2 ? '头游三游，升 2 级' : '头游末游，升 1 级';
  return steps === 3 ? 'Sweep: advance 3 levels' : steps === 2 ? 'First and third: advance 2 levels' : 'First and last: advance 1 level';
}

function App() {
  const [theme, setTheme] = useState<Theme>('paper');
  const [lang, setLang] = useState<Lang>('en');
  const [levelRank, setLevelRank] = useState<LevelRank>('5');
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = COPY[lang];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.title = lang === 'en' ? 'Guandan: A Visual Guide' : '掼蛋：可视化教程';
  }, [lang]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-34% 0px -58% 0px', threshold: 0.05 },
    );
    for (const section of SECTIONS) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMobileOpen(false);
  };

  return (
    <>
      <aside className="side-nav" aria-label={copy.navAria}>
        <Brand copy={copy} />
        <NavList active={active} onGo={go} copy={copy} />
        <ControlPanel
          theme={theme}
          setTheme={setTheme}
          lang={lang}
          setLang={setLang}
          levelRank={levelRank}
          setLevelRank={setLevelRank}
          copy={copy}
          compact={false}
        />
      </aside>

      <header className="mobile-bar">
        <Brand copy={copy} />
        <button className="icon-btn" onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? copy.menuClose : copy.menuOpen}>
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      {mobileOpen && (
        <div className="mobile-menu">
          <NavList active={active} onGo={go} copy={copy} />
          <ControlPanel
            theme={theme}
            setTheme={setTheme}
            lang={lang}
            setLang={setLang}
            levelRank={levelRank}
            setLevelRank={setLevelRank}
            copy={copy}
            compact
          />
        </div>
      )}

      <main className="site-main">
        <Hero levelRank={levelRank} setLevelRank={setLevelRank} copy={copy} lang={lang} />
        <TutorialSection id="section-table" copy={copy}>
          <DeckBrowser levelRank={levelRank} copy={copy} lang={lang} />
        </TutorialSection>
        <TutorialSection id="section-level" copy={copy}>
          <LevelSandbox levelRank={levelRank} setLevelRank={setLevelRank} copy={copy} lang={lang} />
        </TutorialSection>
        <TutorialSection id="section-patterns" copy={copy}>
          <PatternLab levelRank={levelRank} copy={copy} lang={lang} />
        </TutorialSection>
        <TutorialSection id="section-tribute" copy={copy}>
          <TributeSimulator copy={copy} lang={lang} />
        </TutorialSection>
        <TutorialSection id="section-score" copy={copy}>
          <UpgradeCalculator levelRank={levelRank} copy={copy} lang={lang} />
        </TutorialSection>
      </main>
    </>
  );
}

function Brand({ copy }: { copy: (typeof COPY)[Lang] }) {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        G
      </span>
      <span>
        {copy.brand}
        <small>{copy.brandSub}</small>
      </span>
    </div>
  );
}

function NavList({ active, onGo, copy }: { active: string; onGo: (id: string) => void; copy: (typeof COPY)[Lang] }) {
  return (
    <nav className="nav-list">
      {SECTIONS.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className={active === section.id ? 'is-active' : ''}
          onClick={(event) => {
            event.preventDefault();
            onGo(section.id);
          }}
        >
          <span>{section.num}</span>
          {copy.sections[section.key].label}
        </a>
      ))}
    </nav>
  );
}

function ControlPanel({
  theme,
  setTheme,
  lang,
  setLang,
  levelRank,
  setLevelRank,
  copy,
  compact,
}: {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  levelRank: LevelRank;
  setLevelRank: (rank: LevelRank) => void;
  copy: (typeof COPY)[Lang];
  compact: boolean;
}) {
  return (
    <div className={compact ? 'controls compact' : 'controls'}>
      <div>
        <div className="control-label">{copy.theme}</div>
        <div className="segmented">
          {[
            ['paper', copy.themes.paper],
            ['table', copy.themes.table],
            ['lacquer', copy.themes.lacquer],
          ].map(([id, label]) => (
            <button key={id} className={theme === id ? 'is-active' : ''} onClick={() => setTheme(id as Theme)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="control-label">{copy.language}</div>
        <div className="segmented">
          <button className={lang === 'en' ? 'is-active' : ''} onClick={() => setLang('en')}>
            EN
          </button>
          <button className={lang === 'zh' ? 'is-active' : ''} onClick={() => setLang('zh')}>
            中文
          </button>
        </div>
      </div>
      <div>
        <div className="control-label">{copy.level}</div>
        <select value={levelRank} onChange={(event) => setLevelRank(event.target.value as LevelRank)}>
          {LEVELS.map((rank) => (
            <option key={rank} value={rank}>
              {rank}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function Hero({
  levelRank,
  setLevelRank,
  copy,
  lang,
}: {
  levelRank: LevelRank;
  setLevelRank: (rank: LevelRank) => void;
  copy: (typeof COPY)[Lang];
  lang: Lang;
}) {
  return (
    <section className="hero">
      <div className="hero-orbit" aria-hidden="true" />
      <div className="hero-copy">
        <div className="hero-kicker-row">
          <div className="kicker">{copy.hero.kicker}</div>
          <span>{copy.hero.eyebrow}</span>
        </div>
        <h1>
          <span>{copy.hero.titleA}</span>
          <em>{copy.hero.titleB}</em>
        </h1>
        <p>{copy.hero.desc}</p>
        <div className="hero-stats">
          <span>
            <strong>{WORLD_2025_PRESET.deckSize}</strong> {copy.hero.deck}
          </span>
          <span>
            <strong>{WORLD_2025_PRESET.handSize}</strong> {copy.hero.hand}
          </span>
          <span>
            <strong>{levelRank}</strong> {copy.hero.currentLevel}
          </span>
        </div>
        <div className="level-strip" aria-label={copy.hero.levelAria}>
          {LEVELS.map((rank) => (
            <button key={rank} className={rank === levelRank ? 'is-active' : ''} onClick={() => setLevelRank(rank)}>
              {rank}
            </button>
          ))}
        </div>
      </div>
      <div className="hero-table" aria-hidden="true">
        <div className="table-rim" />
        <div className="felt-grid">
          {Array.from({ length: 40 }, (_, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
        <div className="table-seat seat-top">{copy.hero.seats.north}</div>
        <div className="table-seat seat-left">{copy.hero.seats.west}</div>
        <div className="table-seat seat-right">{copy.hero.seats.east}</div>
        <div className="table-seat seat-bottom">{copy.hero.seats.south}</div>
        <div className="deck-stack-hero">
          <i />
          <i />
          <i />
        </div>
        <div className="hero-cards">
          {cardsFromCodes(['S5', 'H5', 'C5', 'D5', 'BJ', 'RJ']).map((card, index) => (
            <PlayingCard
              key={card.id}
              card={card}
              levelRank={levelRank}
              lang={lang}
              size="lg"
              style={{ '--fan': index - 2.5, '--lift': Math.abs(index - 2.5) * -6 } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TutorialSection({
  id,
  copy,
  children,
}: {
  id: string;
  copy: (typeof COPY)[Lang];
  children: ReactNode;
}) {
  const section = SECTIONS.find((item) => item.id === id);
  const sectionCopy = section ? copy.sections[section.key] : undefined;
  return (
    <section id={id} className="tutorial-section">
      <div className="section-index" aria-hidden="true">
        {section?.num}
      </div>
      <div className="section-head">
        <div className="kicker">{sectionCopy?.eyebrow}</div>
        <h2>{sectionCopy?.title}</h2>
      </div>
      {children}
    </section>
  );
}

function PlayingCard({
  card,
  levelRank,
  lang = 'en',
  size = 'md',
  selected = false,
  subdued = false,
  onClick,
  style,
}: {
  card: Card;
  levelRank: LevelRank;
  lang?: Lang;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selected?: boolean;
  subdued?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  const joker = card.suit === 'joker';
  const red = card.suit === 'hearts' || card.suit === 'diamonds' || card.rank === 'RJ';
  const wild = isWildcard(card, levelRank);
  const cornerFace = lang === 'en' && joker ? (card.rank === 'RJ' ? 'RED' : 'BLACK') : RANK_LABEL[card.rank];
  const centerFace = lang === 'en' && joker ? 'JOKER' : joker ? RANK_LABEL[card.rank] : SUIT_GLYPH[card.suit];
  return (
    <button
      className={`playing-card card-${size} ${red ? 'is-red' : 'is-black'} ${joker ? 'is-joker' : ''} ${wild ? 'is-wild' : ''} ${selected ? 'is-selected' : ''} ${subdued ? 'is-subdued' : ''}`}
      onClick={onClick}
      disabled={!onClick}
      aria-label={cardName(card, lang)}
      style={style}
    >
      <span className="card-corner">
        {cornerFace}
        <i>{SUIT_GLYPH[card.suit]}</i>
      </span>
      <span className="card-center">{centerFace}</span>
      {!joker && (
        <span className="card-corner card-corner-bottom">
          {RANK_LABEL[card.rank]}
          <i>{SUIT_GLYPH[card.suit]}</i>
        </span>
      )}
      {wild && <span className="wild-ribbon">{lang === 'en' ? 'W' : '逢'}</span>}
    </button>
  );
}

function CardRow({
  cards,
  levelRank,
  lang = 'en',
  size = 'sm',
  selectedIds = [],
}: {
  cards: Card[];
  levelRank: LevelRank;
  lang?: Lang;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selectedIds?: string[];
}) {
  return (
    <div className="card-row">
      {sortCards(cards, levelRank).map((card) => (
        <PlayingCard key={card.id} card={card} levelRank={levelRank} lang={lang} size={size} selected={selectedIds.includes(card.id)} />
      ))}
    </div>
  );
}

function DeckBrowser({ levelRank, copy, lang }: { levelRank: LevelRank; copy: (typeof COPY)[Lang]; lang: Lang }) {
  const [filter, setFilter] = useState<'all' | 'spades' | 'hearts' | 'clubs' | 'diamonds' | 'joker'>('all');
  const [selected, setSelected] = useState<Card>(UNIQUE_CARDS[0]);
  const [dealt, setDealt] = useState(0);
  const [dealing, setDealing] = useState(false);

  useEffect(() => {
    if (!dealing) return undefined;
    const timer = window.setInterval(() => {
      setDealt((value) => {
        if (value >= 108) {
          setDealing(false);
          return 108;
        }
        return value + 4;
      });
    }, 70);
    return () => window.clearInterval(timer);
  }, [dealing]);

  const visibleCards = UNIQUE_CARDS.filter((card) => filter === 'all' || card.suit === filter);
  const seatCounts = (['east', 'south', 'west', 'north'] as Seat[]).map((seat, index) => ({
    seat: SEAT_NAMES[lang][seat],
    count: Math.min(27, Math.max(0, Math.ceil((dealt - index) / 4))),
  }));

  return (
    <div className="two-col">
      <div className="panel">
        <div className="tool-head">
          <div>
            <h3>{copy.deck.title}</h3>
            <p>{copy.deck.desc}</p>
          </div>
          <div className="tool-actions">
            <button className="icon-text-btn" onClick={() => setDealing(true)}>
              <Shuffle size={16} />
              {copy.deck.deal}
            </button>
            <button className="icon-btn" aria-label={copy.deck.reset} onClick={() => { setDealing(false); setDealt(0); }}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
        <div className="filters">
          {[
            ['all', copy.deck.filters.all],
            ['spades', copy.deck.filters.spades],
            ['hearts', copy.deck.filters.hearts],
            ['clubs', copy.deck.filters.clubs],
            ['diamonds', copy.deck.filters.diamonds],
            ['joker', copy.deck.filters.joker],
          ].map(([id, label]) => (
            <button key={id} className={filter === id ? 'is-active' : ''} onClick={() => setFilter(id as typeof filter)}>
              {label}
            </button>
          ))}
        </div>
        <div className="deck-grid">
          {visibleCards.map((card) => (
            <PlayingCard
              key={card.id}
              card={card}
              levelRank={levelRank}
              lang={lang}
              size="xs"
              selected={selected.suit === card.suit && selected.rank === card.rank}
              onClick={() => setSelected(card)}
            />
          ))}
        </div>
      </div>
      <div className="panel info-panel">
        <div className="selected-card-stage">
          <PlayingCard card={selected} levelRank={levelRank} lang={lang} size="lg" />
          <div>
            <div className="overline">{copy.deck.selected}</div>
            <h3>{cardName(selected, lang)}</h3>
            <p>
              {selected.suit === 'joker'
                ? copy.deck.jokerDesc
                : copy.deck.cardDesc(SUIT_NAMES[lang][selected.suit], RANK_LABEL[selected.rank])}
            </p>
          </div>
        </div>
        <div className="deal-board">
          {seatCounts.map((item) => (
            <div key={item.seat}>
              <span>{item.seat}</span>
              <strong>{item.count}</strong>
              <i style={{ width: `${(item.count / 27) * 100}%` }} />
            </div>
          ))}
        </div>
        <p className="note">{copy.deck.note}</p>
      </div>
    </div>
  );
}

function LevelSandbox({
  levelRank,
  setLevelRank,
  copy,
  lang,
}: {
  levelRank: LevelRank;
  setLevelRank: (rank: LevelRank) => void;
  copy: (typeof COPY)[Lang];
  lang: Lang;
}) {
  const [targetRank, setTargetRank] = useState<LevelRank>('8');
  const sample = useMemo(() => cardsFromCodes([`S6`, `D7`, `H${levelRank}`, `C9`, `S10`]), [levelRank]);
  const interpreted = analyzeHand(sample, levelRank);
  const wild = sample.find((card) => isWildcard(card, levelRank));

  return (
    <div className="stacked">
      <div className="panel">
        <div className="tool-head">
          <div>
            <h3>{copy.levelBox.title}</h3>
            <p>{copy.levelBox.desc}</p>
          </div>
          <Gauge size={22} className="muted-icon" />
        </div>
        <div className="level-buttons">
          {LEVELS.map((rank) => (
            <button key={rank} className={rank === levelRank ? 'is-active' : ''} onClick={() => setLevelRank(rank)}>
              {rank}
            </button>
          ))}
        </div>
        <div className="level-showcase">
          {cardsFromCodes([`S${levelRank}`, `H${levelRank}`, `C${levelRank}`, `D${levelRank}`]).map((card) => (
            <div key={card.id} className={isWildcard(card, levelRank) ? 'wild-card-shell' : ''}>
              <PlayingCard card={card} levelRank={levelRank} lang={lang} size="md" />
              <span>{isWildcard(card, levelRank) ? copy.levelBox.wildCard : copy.levelBox.levelCard}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="panel wildcard-lab">
        <div>
          <div className="overline">{copy.levelBox.lab}</div>
          <h3>{copy.levelBox.labTitle(levelRank)}</h3>
          <p>{copy.levelBox.labDesc}</p>
        </div>
        <div className="replacement-stage">
          <CardRow cards={sample} levelRank={levelRank} lang={lang} size="md" selectedIds={wild ? [wild.id] : []} />
          <ArrowRightLeft size={22} />
          <div className="replacement-card">
            <PlayingCard card={cardsFromCodes([`H${targetRank}`])[0]} levelRank={targetRank} lang={lang} size="md" selected />
            <span>{copy.levelBox.imagine(targetRank)}</span>
          </div>
        </div>
        <div className="filters">
          {(['6', '8', 'J', 'A'] as LevelRank[]).map((rank) => (
            <button key={rank} className={targetRank === rank ? 'is-active' : ''} onClick={() => setTargetRank(rank)}>
              {copy.levelBox.replace(rank)}
            </button>
          ))}
        </div>
        <ResultBanner ok={interpreted.kind !== 'invalid'} title={formatPattern(interpreted, lang)} text={copy.levelBox.banner} />
      </div>
    </div>
  );
}

const PATTERN_EXAMPLES = [
  { id: 'single', labelEn: 'Single', labelZh: '单张', cards: ['S9'] },
  { id: 'pair', labelEn: 'Pair', labelZh: '对子', cards: ['S9', 'H9'] },
  { id: 'triple', labelEn: 'Triple', labelZh: '三张', cards: ['S9', 'H9', 'C9'] },
  { id: 'straight', labelEn: 'Straight', labelZh: '顺子', cards: ['S6', 'H7', 'C8', 'D9', 'S10'] },
  { id: 'threePairs', labelEn: '3 pairs', labelZh: '三连对', cards: ['S6', 'H6', 'C7', 'D7', 'S8', 'H8'] },
  { id: 'twoTriples', labelEn: '2 triples', labelZh: '二连三', cards: ['S6', 'H6', 'C6', 'D7', 'S7', 'H7'] },
  { id: 'fullHouse', labelEn: 'Triple + pair', labelZh: '三带二', cards: ['S6', 'H6', 'C6', 'D9', 'S9'] },
  { id: 'bomb', labelEn: 'Bomb', labelZh: '炸弹', cards: ['S8', 'H8', 'C8', 'D8'] },
  { id: 'flush', labelEn: 'Straight flush', labelZh: '同花顺', cards: ['S8', 'S9', 'S10', 'SJ', 'SQ'] },
  { id: 'jokerBomb', labelEn: 'Joker bomb', labelZh: '王炸', cards: ['BJ', 'BJ', 'RJ', 'RJ'] },
];

const COMPARES = [
  {
    id: 'normal',
    labelEn: 'Pair beats pair',
    labelZh: '对子压对子',
    target: ['S8', 'H8'],
    challenger: ['S9', 'H9'],
  },
  {
    id: 'shape',
    labelEn: 'Shape mismatch',
    labelZh: '牌型不合',
    target: ['S8', 'H8'],
    challenger: ['S9'],
  },
  {
    id: 'bomb',
    labelEn: 'Bomb beats ordinary',
    labelZh: '炸弹压普通牌',
    target: ['S9', 'H9'],
    challenger: ['S8', 'H8', 'C8', 'D8'],
  },
  {
    id: 'flush',
    labelEn: 'Straight flush beats small bomb',
    labelZh: '同花顺压五张内炸弹',
    target: ['S8', 'H8', 'C8', 'D8', 'S8'],
    challenger: ['S9', 'S10', 'SJ', 'SQ', 'SK'],
  },
  {
    id: 'king',
    labelEn: 'Joker bomb tops all',
    labelZh: '王炸封顶',
    target: ['S8', 'H8', 'C8', 'D8', 'S8', 'H8'],
    challenger: ['BJ', 'BJ', 'RJ', 'RJ'],
  },
];

function PatternLab({ levelRank, copy, lang }: { levelRank: LevelRank; copy: (typeof COPY)[Lang]; lang: Lang }) {
  const [exampleId, setExampleId] = useState(PATTERN_EXAMPLES[3].id);
  const [compareId, setCompareId] = useState(COMPARES[0].id);
  const example = PATTERN_EXAMPLES.find((item) => item.id === exampleId)!;
  const cards = cardsFromCodes(example.cards);
  const pattern = analyzeHand(cards, levelRank);
  const compare = COMPARES.find((item) => item.id === compareId)!;
  const compareResult = compareHands(cardsFromCodes(compare.challenger), cardsFromCodes(compare.target), levelRank);

  return (
    <div className="stacked">
      <div className="panel">
        <div className="tool-head">
          <div>
            <h3>{copy.patterns.title}</h3>
            <p>{copy.patterns.desc}</p>
          </div>
          <CheckCircle2 size={22} className="muted-icon" />
        </div>
        <div className="tabs">
          {PATTERN_EXAMPLES.map((item) => (
            <button key={item.id} className={item.id === exampleId ? 'is-active' : ''} onClick={() => setExampleId(item.id)}>
              {lang === 'en' ? item.labelEn : item.labelZh}
            </button>
          ))}
        </div>
        <div className="pattern-stage">
          <CardRow cards={cards} levelRank={levelRank} lang={lang} size="md" />
          <ResultBanner
            ok={pattern.kind !== 'invalid'}
            title={formatPattern(pattern, lang)}
            text={
              pattern.kind === 'invalid'
                ? lang === 'en'
                  ? 'These cards do not form a supported base pattern.'
                  : pattern.reason ?? ''
                : lang === 'en'
                  ? `${pattern.length} cards, ${pattern.isBomb ? 'bomb-class play' : 'ordinary pattern'}.`
                  : `${pattern.length} 张牌，${pattern.isBomb ? '属于炸弹序列' : '属于普通牌型'}。`
            }
          />
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="tool-head">
            <div>
              <h3>{copy.patterns.compareTitle}</h3>
              <p>{copy.patterns.compareDesc}</p>
            </div>
            <Trophy size={22} className="muted-icon" />
          </div>
          <div className="tabs">
            {COMPARES.map((item) => (
              <button key={item.id} className={item.id === compareId ? 'is-active' : ''} onClick={() => setCompareId(item.id)}>
                {lang === 'en' ? item.labelEn : item.labelZh}
              </button>
            ))}
          </div>
          <div className="compare-board">
            <div>
              <span className="overline">{copy.patterns.tableCards}</span>
              <CardRow cards={cardsFromCodes(compare.target)} levelRank={levelRank} lang={lang} size="sm" />
              <strong>{formatPattern(compareResult.target, lang)}</strong>
            </div>
            <ArrowRightLeft size={22} />
            <div>
              <span className="overline">{copy.patterns.myPlay}</span>
              <CardRow cards={cardsFromCodes(compare.challenger)} levelRank={levelRank} lang={lang} size="sm" />
              <strong>{formatPattern(compareResult.challenger, lang)}</strong>
            </div>
          </div>
          <ResultBanner
            ok={compareResult.canBeat}
            title={lang === 'en' ? (compareResult.canBeat ? 'Can beat' : 'Cannot beat') : compareResult.label}
            text={formatCompareReason(compareResult.reason, lang)}
          />
        </div>
        <div className="panel ladder-panel">
          <h3>{copy.patterns.ladderTitle}</h3>
          <div className="bomb-ladder">
            {copy.patterns.ladder.map((item, index) => (
              <div key={item} style={{ '--step': index } as CSSProperties}>
                <span>{index + 1}</span>
                {item}
              </div>
            ))}
          </div>
          <p className="note">{copy.patterns.note}</p>
        </div>
      </div>
    </div>
  );
}

function ResultBanner({ ok, title, text }: { ok: boolean; title: string; text: string }) {
  return (
    <div className={`result-banner ${ok ? 'is-ok' : 'is-bad'}`}>
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}

function TributeSimulator({ copy, lang }: { copy: (typeof COPY)[Lang]; lang: Lang }) {
  const [mode, setMode] = useState<'single' | 'double' | 'resist'>('single');
  const tribute = tributeForMode(mode);
  const cards = mode === 'resist' ? cardsFromCodes(['RJ', 'RJ']) : cardsFromCodes(['SA', 'H10']);

  return (
    <div className="two-col">
      <div className="panel">
        <div className="tool-head">
          <div>
            <h3>{copy.tribute.title}</h3>
            <p>{copy.tribute.desc}</p>
          </div>
          <ArrowRightLeft size={22} className="muted-icon" />
        </div>
        <div className="tabs">
          {[
            ['single', copy.tribute.modes.single],
            ['double', copy.tribute.modes.double],
            ['resist', copy.tribute.modes.resist],
          ].map(([id, label]) => (
            <button key={id} className={mode === id ? 'is-active' : ''} onClick={() => setMode(id as typeof mode)}>
              {label}
            </button>
          ))}
        </div>
        <div className={`tribute-table mode-${mode}`}>
          {(['north', 'west', 'east', 'south'] as Seat[]).map((seat) => (
            <div key={seat} className={`seat seat-${seat}`}>
              <span>{SEAT_NAMES[lang][seat]}</span>
              <b>{seat === 'east' || seat === 'west' ? TEAM_NAMES[lang].red : TEAM_NAMES[lang].blue}</b>
            </div>
          ))}
          {!tribute.resisted && tribute.tributeFrom.map((from, index) => <span key={from} className={`flow-line flow-${index + 1}`} />)}
          <div className="table-pot">
            <CardRow cards={cards} levelRank="5" lang={lang} size="xs" />
          </div>
        </div>
      </div>
      <div className="panel info-panel">
        <div className="overline">{copy.tribute.flow}</div>
        <h3>{copy.tribute.flowTitle[mode]}</h3>
        <ul className="rule-list">
          {copy.tribute.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const SCORE_PRESETS: { id: string; labelEn: string; labelZh: string; placements: Seat[] }[] = [
  { id: 'double', labelEn: 'First + second', labelZh: '头游二游', placements: ['east', 'west', 'south', 'north'] },
  { id: 'third', labelEn: 'First + third', labelZh: '头游三游', placements: ['east', 'south', 'west', 'north'] },
  { id: 'last', labelEn: 'First + last', labelZh: '头游末游', placements: ['east', 'south', 'north', 'west'] },
];

function UpgradeCalculator({ levelRank, copy, lang }: { levelRank: LevelRank; copy: (typeof COPY)[Lang]; lang: Lang }) {
  const [preset, setPreset] = useState(SCORE_PRESETS[0].id);
  const current = SCORE_PRESETS.find((item) => item.id === preset)!;
  const result = computeUpgrade(current.placements);
  const newLevel = nextLevel(levelRank, result.steps);

  return (
    <div className="two-col">
      <div className="panel">
        <div className="tool-head">
          <div>
            <h3>{copy.score.title}</h3>
            <p>{copy.score.desc}</p>
          </div>
          <Trophy size={22} className="muted-icon" />
        </div>
        <div className="tabs">
          {SCORE_PRESETS.map((item) => (
            <button key={item.id} className={item.id === preset ? 'is-active' : ''} onClick={() => setPreset(item.id)}>
              {lang === 'en' ? item.labelEn : item.labelZh}
            </button>
          ))}
        </div>
        <div className="finish-track">
          {current.placements.map((seat, index) => (
            <div key={seat} className={seat === result.firstSeat || seat === result.partnerSeat ? 'is-team' : ''}>
              <span>{index + 1}</span>
              <strong>{SEAT_NAMES[lang][seat]}</strong>
              <small>{seat === 'east' || seat === 'west' ? TEAM_NAMES[lang].red : TEAM_NAMES[lang].blue}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="panel score-card">
        <div className="overline">{copy.score.result}</div>
        <h3>{formatUpgradeLabel(result.steps, lang)}</h3>
        <div className="level-jump">
          <span>{levelRank}</span>
          <ChevronDown size={18} />
          <span>{newLevel}</span>
        </div>
        <p>
          {copy.score.explain(SEAT_NAMES[lang][result.firstSeat], SEAT_NAMES[lang][result.partnerSeat], result.partnerPlace, result.steps)}
        </p>
        <ResultBanner ok title={copy.score.next(newLevel)} text={copy.score.note} />
      </div>
    </div>
  );
}

export default App;
