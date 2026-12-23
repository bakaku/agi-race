#!/bin/sh
# 生成 RC 手机试玩页 rc3/index.html，不碰根目录正式版 index.html。
# 用法：sh src/build-rc3.sh 3.5
# 和 build.sh 拼法相同，然后做 RC 专用替换：标题加版本和 noindex、资源路径改为 ../、localStorage 键加 rc3- 前缀。
set -e
cd "$(dirname "$0")"
V=${1:?需要版本号，例如 3.5}
{ cat head.html; grep -v "^if(typeof module!=='undefined')module.exports" core.js; grep -v "^if(typeof module!=='undefined')module.exports" exp/warning.js; cat art.js kit3d.js scene3d.js ui.js; echo '</script></body></html>'; } |
sed -e "s#<title>AGI 竞速</title>#<title>AGI 竞速 · RC$V 试玩</title>\n<meta name=\"robots\" content=\"noindex\">#" \
    -e "s#src=\"vendor/#src=\"../vendor/#g" \
    -e "s#assets/art/#../assets/art/#g" \
    -e "s#file:'skins/#file:'../skins/#g" \
    -e "s#'agi-race-v3'#'rc3-agi-race-v3'#g" \
    -e "s#'agi-race-endings'#'rc3-agi-race-endings'#g" \
    -e "s#'agi-race-lb-'#'rc3-agi-race-lb-'#g" \
    -e "s#'agi-race-playlog'#'rc3-agi-race-playlog'#g" \
    -e "s#'agi-study-003'#'rc3-agi-study-003'#g" \
    -e "s#'rc[0-9.]*-mobile'#'rc$V-mobile'#" > ../rc3/index.html
echo "已生成 ../rc3/index.html（RC$V）"
