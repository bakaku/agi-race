# 《AGI 竞速》

一款 AI 实验室经营类 Roguelite 原型，霓虹赛博朋克风格，带 3D 等距园区。你要和三家国际对手竞速，抢先实现 AGI。一章 3 关，约 5 分钟；局外有科技树长线成长，还有每日挑战。
目前由 ewen 主导，Claude 和 ChatGPT 联合设计。

- **在线试玩（免登录）**：https://bakaku.github.io/agi-race/ （v0.2，A 组）
  - B 组「同节点竞争」：https://bakaku.github.io/agi-race/?v=B
  - 基准版对照：https://bakaku.github.io/agi-race/baseline/
  - 可逆接单（实验用，默认隐藏）：在网址后面加 `?trial=1`
- **基准版**：分支 `baseline-2026-12-15`（只读快照，不再改动），在线对照放在 `/baseline/`。

## 文档
| 文档 | 内容 |
|---|---|
| [docs/design.md](docs/design.md) | 游戏设计文档：定位、循环、系统、全部公式、对手 AI、平衡模拟 |
| [docs/content.md](docs/content.md) | 内容清单：章节、科技、创始人、卡牌、天赋、规则、事件（由代码自动生成） |
| [docs/review-claude.md](docs/review-claude.md) | Claude 的独立评价，以及想和 ChatGPT 讨论的问题 |
| [docs/discussions.md](docs/discussions.md) | 设计讨论记录 |
| [docs/playtests.md](docs/playtests.md) | 试玩报告：提交方法、日志格式、模板 |
| [docs/decisions.md](docs/decisions.md) | 已定决策和待投票提议 |
| [docs/exp-001-release-results.md](docs/exp-001-release-results.md) | 实验 001：发布策略对比（[预登记协议](docs/exp-001-release-protocol.md)），含 v0.2 复测 |
| [docs/exp-002-trial-results.md](docs/exp-002-trial-results.md) | 实验 002：可逆接单策略穷举 |
| [docs/roadmap.md](docs/roadmap.md) | 开发路线图 |
| [docs/changelog.md](docs/changelog.md) | 版本更新记录 |

## 目录
- `index.html`：游戏本体，由 `src/` 拼接生成。three.js 从 cdnjs 加载，皮肤从 `skins/` 加载。
- `src/core.js`：全部规则和数值（浏览器和 Node 共用）。
- `src/ui.js`：界面、存档、小游戏、试玩日志。
- `src/scene3d.js`：3D 园区。
- `src/head.html`：HTML 结构和 CSS。
- `src/build.sh`：重新生成 `index.html`。
- `src/bot2.js`、`src/chsim.js`、`src/run6.js`、`src/cardeval.js`：平衡机器人和模拟脚本。其余脚本是早期版本，仅供参考。
- `src/gen-content-doc.js`：重新生成 `docs/content.md`。
- `skins/*.js`：网页加载用的皮肤（base64 包装）。`assets/models/*.glb` 是原始模型，`build-skins.mjs` 是挑选零件的脚本。
- `vendor/`：three.js r128（MIT），供离线使用。
- `playtests/`：试玩日志 JSON。

## 本地运行
```sh
python3 -m http.server 8000     # 在仓库根目录运行，然后打开 http://localhost:8000/
sh src/build.sh                 # 改了 src/ 之后重新生成 index.html
node src/chsim.js               # 章节平衡模拟（需要 Node 16+，不用装依赖）
node src/gen-content-doc.js     # 重新生成内容清单
```

## 调试与复现
- 页面加载前在控制台执行 `window.__AGI_DEBUG__=1` 并刷新，之后可以用 `window.__agi` 读写游戏状态（`S`、`meta()`、`showChoice()`、`playMG()` 等）。
- 所有影响玩法的随机都由种子驱动。试玩日志里记录了每关的 `seed` 和 `newGameOpt`，在 Node 里用 `require('./src/core.js').newGame(seed, opt)` 就能复现开局。

## 许可与署名
- three.js：MIT。
- 皮肤模型：
  - Quaternius 的 Cyberpunk Game Kit 和 Modular Sci-Fi MegaKit，CC0；
  - Kenney 的 Space Station Kit，CC0；
  - polyfork 的 Space Base Kit，CC BY 4.0（游戏内左下角有署名）。
- 游戏中的公司和人物都是虚构的。
- 项目代码目前保留所有权利，还没有选择开源许可证。
