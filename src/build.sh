#!/bin/sh
# 生成正式版根目录 index.html：head.html + core.js（去掉最后一行 module.exports）+ exp/warning.js + scene3d.js + ui.js
# 用法：sh src/build.sh 1.0   （版本号写进试玩日志的 build 字段；不以 rc 开头时不显示“重置本地存档”测试工具）
# 存档键沿用 agi-race-v3 等，与现有正式版存档兼容。手机试玩页请用 build-rc3.sh。
set -e
cd "$(dirname "$0")"
V=${1:?需要正式版本号，例如 1.0}
{ cat head.html; grep -v "^if(typeof module!=='undefined')module.exports" core.js; grep -v "^if(typeof module!=='undefined')module.exports" exp/warning.js; cat art.js kit3d.js scene3d.js ui.js; echo '</script></body></html>'; } |
sed -e "s#'rc[0-9.]*-mobile'#'$V'#" > ../index.html
echo "已生成 ../index.html（正式版 $V）"
