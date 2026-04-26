<p align="center">
  <h1 align="center">掼蛋可视化教程</h1>
  <p align="center">
    <strong>掼蛋世界 2025 规则交互式可视化教学工具</strong>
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

## 这是什么？

一个交互式 Web 应用，通过可视化工具教你学习掼蛋的**世界 2025 规则**。掼蛋是一款流行的中国扑克牌游戏，使用两副牌（108 张），四名玩家分为两队进行对抗。

## 功能特性

- **双副牌浏览器** — 可视化全部 108 张牌，支持发牌模拟
- **级牌选择器** — 交互式理解当前"级牌"机制
- **逢人配沙盒** — 演示逢人配万能牌规则，当前级牌的红心可以替代其他牌
- **牌型识别器** — 分析手牌组合，识别合法出牌牌型（单张、对子、三条、顺子、炸弹等）
- **炸弹比较器** — 可视化炸弹层级关系，直观展示哪些组合能压过其他组合
- **进贡模拟器** — 演示玩家之间的进贡与还贡机制
- **升级计算器** — 展示团队如何根据游戏结果升级
- **3 套主题** — 纸张（经典）、牌桌（绿色绒面）、大漆（暗色模式）
- **双语支持** — 完整的中英文切换

## 快速开始

```bash
# 克隆项目
git clone https://github.com/hash-panda/guandan-guide.git
cd guandan-guide

# 安装依赖
npm install

# 启动开发服务器
npm run dev
# 访问 http://localhost:5173
```

**前置要求：** Node.js >= 18 · npm >= 9

## 项目结构

```
guandan-guide/
├── src/
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # React 入口
│   ├── styles.css           # 全局样式与主题
│   └── rules/               # 游戏规则引擎
│       ├── types.ts         # TypeScript 类型定义
│       ├── cards.ts         # 牌工具函数与牌组生成
│       ├── patterns.ts      # 牌型识别逻辑
│       ├── flow.ts          # 游戏流程机制
│       ├── preset.ts        # 规则预设（世界 2025）
│       ├── index.ts         # 规则引擎导出
│       └── guandan.test.ts  # 单元测试
├── public/
│   └── favicon.svg          # 扑克主题 Logo
├── index.html               # HTML 入口
├── vite.config.ts           # Vite 配置
├── tsconfig.json            # TypeScript 配置
└── package.json             # 依赖与脚本
```

## 技术栈

**前端：** React 19 · TypeScript 5.9 · Vite 7 · Lucide Icons

**测试：** Vitest

## 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热更新） |
| `npm run build` | 类型检查并构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npm run test` | 运行单元测试 |

## 游戏规则

本教程实现了**掼蛋世界 2025 规则**，包含：

- **108 张牌**（2 副标准扑克牌）发给 4 名玩家（2 支队伍）
- **级牌系统** — 队伍从 2 到 A 逐级晋升
- **逢人配** — 当前级牌的红心可以作为万能牌使用
- **11 种牌型** — 单张、对子、三条、顺子、三连对、钢板、三带二、炸弹、同花顺、天王炸弹
- **炸弹层级** — 4 张 → 5 张 → 同花顺 → 6+ 张 → 天王炸弹
- **进贡系统** — 负方向胜方进贡

## Star History

<a href="https://star-history.com/#hash-panda/guandan-guide&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=hash-panda/guandan-guide&type=Date" />
 </picture>
</a>

## 关于我

|                            小红书                            |
| :--------------------------------------------------------: |
| <img src=".github/xiaohongshu.jpg" width="128" /> |

欢迎在小红书关注我，获取更多编程与技术相关内容。

## 许可证

[MIT](./LICENSE) © [hash-panda](https://github.com/hash-panda)
