#!/bin/sh
# 把源文件拼成 index.html（和线上试玩版逐字节一致的拼法）：head.html + core.js（去掉最后一行 module.exports）+ scene3d.js + ui.js
cd "$(dirname "$0")"
{ cat head.html; grep -v "^if(typeof module!=='undefined')module.exports" core.js; grep -v "^if(typeof module!=='undefined')module.exports" exp/warning.js; cat scene3d.js ui.js; echo '</script></body></html>'; } > ../index.html
echo "已生成 ../index.html"
