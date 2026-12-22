# itch.io 中英双语包

线上 itch.io 版（AGI Race）由这里的脚本从 `src/` 生成：`index.html` 为英文，`zh.html` 为中文，右上角可切换语言，选择记在 `agi-itch-lang`。存档键与正式版相同（`agi-race-v3` 等），旧存档可以直接读回。

```
OUT=/tmp/itch V=0.3.8 python3 tools/itch/build.py   # 生成 dist/ 和 $OUT/AGI-Race-web.zip
```

- 原脚本由 Codex 于 2026-12-21 写在本地（work/global），2026-12-22 搬入仓库；按 2ddaabe 源码重建的结果与当时上传的 AGI-Race-web.zip 逐字节一致。
- 英文靠分词翻译：`ui.js.terms` + `words` 是中文片段到英文的映射，`en.js` 覆盖卡牌、事件等数据，`copy_en.py` 和 `en_fixes.py` 修整整句。`en_fixes.py` 的每条替换必须恰好匹配一次，源码改动导致匹配不到时构建直接报错，不会发出中英混杂的文字。
- 改了 `src/` 里的中文文案后，先跑一次构建：最后一行打印的集合应为空（`set()`），不为空就是有中文没翻译，需要补 `en_fixes.py` 或 `words`。
