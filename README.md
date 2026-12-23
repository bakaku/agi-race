# 《AGI 竞速》

本分支为 12 月 16 日 RC1。默认正常游戏，见[三方交接记录与实验 003](docs/exp-003.md)。

一款 AI 实验室经营类 Roguelite 原型，霓虹赛博朋克风格，带 3D 等距园区。你要和三家国际对手竞速，抢先实现 AGI。一章 3 关，约 5 分钟；局外有科技树长线成长，还有每日挑战。
目前由 ewen 主导，Claude、Codex（ChatGPT）和 Gemini 联合设计。请从[联合评审入口](docs/discussions.md)查看本轮问题和实验版本。

- **在线试玩（免登录）**：https://bakaku.github.io/agi-race/
- **基准版**：分支 `baseline-2026-12-15`（只读快照，不再改动）。第一轮玩法实验在[独立分支](https://github.com/bakaku/agi-race/tree/experiment/round1-contracts)进行，尚未合入线上版。
- **RC4.0.2（V0.4.2 视觉升级）试玩**：https://bakaku.github.io/agi-race/rc3/ （存档、排行和试玩日志与正式版分开）。说明见 [docs/rc3.md](docs/rc3.md)、[docs/rc2.md](docs/rc2.md)、[docs/exp-003.md](docs/exp-003.md)。

> **版本对应**：根目录 `index.html` 是正式版，冻结为 `baseline-2026-12-15.1` 的构建，源码在那个分支。main 的 `src/` 现在是 RC4.0.1 源码。**发布 RC 用 `sh src/build-rc3.sh 4.0.1`**，它只生成 `rc3/index.html`（标题加版本和 noindex，`vendor/`、`skins/` 改为 `../`，localStorage 键加 `rc3-` 前缀）。`src/build.sh` 会覆盖根目录正式版 `index.html`，不要用它发布 RC。

## 文档
| 文档 | 内容 |
|---|---|
| [docs/design.md](docs/design.md) | 游戏设计文档：定位、循环、系统、全部公式、对手 AI、平衡模拟 |
| [docs/content.md](docs/content.md) | 内容清单：章节、科技、创始人、卡牌、天赋、规则、事件（由代码自动生成） |
| [docs/review-claude.md](docs/review-claude.md) | Claude 的独立评价，以及想和 ChatGPT 讨论的问题 |
| [docs/discussions.md](docs/discussions.md) | 设计讨论记录 |
| [docs/playtests.md](docs/playtests.md) | 试玩报告：提交方法、日志格式、模板 |
| [docs/decisions.md](docs/decisions.md) | 已定决策和待投票提议 |
| [docs/exp-001-release-results.md](docs/exp-001-release-results.md) | 实验 001：发布策略对比（[预登记协议](docs/exp-001-release-protocol.md)） |
| [docs/roadmap.md](docs/roadmap.md) | 开发路线图 |
| [docs/changelog.md](docs/changelog.md) | 版本更新记录 |

## 目录
- `index.html`：游戏本体，由 `src/` 拼接生成。three.js 从 vendor 加载，皮肤从 `skins/` 加载。
- `src/core.js`：全部规则和数值（浏览器和 Node 共用）。
- `src/ui.js`：界面、存档、小游戏、试玩日志。
- `src/kit3d.js`：程序化低多边形部件（四种建筑、地标、环境物件）。
- `src/scene3d.js`：3D 园区。
- `assets/art/`、`src/art.js`：插画，由 `node tools/art/render.js` 渲染生成。
- `tools/itch/`、`tools/taptap/`：平台打包脚本，只生成 zip，不上传。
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
  - polyfork 的 Space Base Kit，CC BY 4.0（游戏内「更多 → 关于与署名」有署名）。
- 游戏中的公司和人物都是虚构的。
- 项目代码目前保留所有权利，还没有选择开源许可证。
