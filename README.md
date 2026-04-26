<p align="center">
  <h1 align="center">Guandan Visual Guide</h1>
  <p align="center">
    <strong>An interactive visual tutorial for the Chinese card game Guandan (掼蛋) — World 2025 Rules</strong>
  </p>
  <p align="center">
    <a href="./README.md">English</a> · <a href="./README_zh-CN.md">中文</a>
  </p>
</p>

<p align="center">
  <a href="https://github.com/hash-panda/guandan-guide/stargazers"><img src="https://img.shields.io/github/stars/hash-panda/guandan-guide?style=flat&color=FFD700" alt="GitHub Stars" /></a>
  <a href="https://github.com/hash-panda/guandan-guide/network/members"><img src="https://img.shields.io/github/forks/hash-panda/guandan-guide?style=flat" alt="GitHub Forks" /></a>
  <a href="https://github.com/hash-panda/guandan-guide/commits"><img src="https://img.shields.io/github/last-commit/hash-panda/guandan-guide" alt="Last Commit" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB.svg" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6.svg" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF.svg" alt="Vite" />
</p>

---

## What is this?

An interactive web application that teaches the **World 2025 Rules** of Guandan (掼蛋) through hands-on visual tools. Guandan is a popular Chinese card game played with two decks (108 cards) by four players in two teams.

## Features

- **Double-Deck Browser** — Visualize all 108 cards with dealing simulation
- **Level Rank Selector** — Interactive tool to understand the current "level rank" mechanic
- **Wild Card Sandbox** — Demonstrate the "逢人配" wild card rule where hearts of the current level can substitute for other cards
- **Pattern Recognizer** — Analyze card combinations and identify valid play patterns (singles, pairs, triples, straights, bombs, and more)
- **Bomb Comparator** — Visualize the hierarchy of bomb patterns and which combinations beat others
- **Tribute Simulator** — Step through the tribute/return mechanics between players
- **Promotion Calculator** — See how teams level up based on game results
- **3 Themes** — Paper (classic), Table (green felt), Lacquer (dark mode)
- **Bilingual** — Full English/Chinese language switching

## Quick Start

```bash
# Clone the repo
git clone https://github.com/hash-panda/guandan-guide.git
cd guandan-guide

# Install dependencies
npm install

# Start dev server
npm run dev
# Visit http://localhost:5173
```

**Prerequisites:** Node.js >= 18 · npm >= 9

## Project Structure

```
guandan-guide/
├── src/
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # React entry point
│   ├── styles.css           # Global styles & theming
│   └── rules/               # Game rule engine
│       ├── types.ts         # TypeScript type definitions
│       ├── cards.ts         # Card utilities & deck generation
│       ├── patterns.ts      # Pattern recognition logic
│       ├── flow.ts          # Game flow mechanics
│       ├── preset.ts        # Rule presets (World 2025)
│       ├── index.ts         # Rule engine exports
│       └── guandan.test.ts  # Unit tests
├── public/
│   └── favicon.svg          # Card-themed logo
├── index.html               # HTML entry point
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies & scripts
```

## Tech Stack

**Frontend:** React 19 · TypeScript 5.9 · Vite 7 · Lucide Icons

**Testing:** Vitest

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build |
| `npm run test` | Run unit tests |

## Game Rules

This guide implements the **World 2025 Guandan Rules** which include:

- **108 cards** (2 standard decks) dealt to 4 players (2 teams)
- **Level rank system** — teams progress through ranks from 2 to Ace
- **Wild cards (逢人配)** — hearts matching the current level rank act as wild cards
- **11 pattern types** — single, pair, triple, straight, three pairs, two triples, full house, bomb, straight flush, joker bomb
- **Bomb hierarchy** — 4-card → 5-card → straight flush → 6+ card → joker bomb
- **Tribute system** — losing players give cards to winners

## Star History

<a href="https://star-history.com/#hash-panda/guandan-guide&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date" />
 </picture>
</a>

## About Me

|                            Xiaohongshu (小红书)                            |
| :--------------------------------------------------------: |
| <img src=".github/xiaohongshu.jpg" width="128" /> |

Follow me on Xiaohongshu for more content about coding and tech.

## License

[MIT](./LICENSE) © [hash-panda](https://github.com/hash-panda)
