"""TapTap H5 包：V=0.4.0 OUT=<目录> python3 tools/taptap/build.py。只生成 zip，不上传。"""
from pathlib import Path
import os, re, shutil, zipfile

root = Path(__file__).resolve().parents[2]
version = os.environ.get('V', '0.4.0')
out = Path(os.environ.get('OUT', root / 'tools/taptap/out')).resolve()
dist = root / 'tools/taptap/dist'
shutil.rmtree(dist, ignore_errors=True)
for name in ('vendor', 'skins', 'assets/art'):
    shutil.copytree(root / name, dist / name)

files = ('head.html', 'core.js', 'exp/warning.js', 'art.js', 'kit3d.js', 'scene3d.js', 'ui.js')
html = '\n'.join((root / 'src' / f).read_text() for f in files) + '\n</script></body></html>\n'
html = re.sub(r'(?m)^if\(typeof module!==.*module\.exports.*\n', '', html)
# 平台包离线运行，不带外部字体和站外搜索标记
html = ''.join(l for l in html.splitlines(True) if 'fonts.googleapis.com' not in l and 'claude:search' not in l)


def patch(old, new, count=1):
    global html
    if html.count(old) != count:
        raise RuntimeError(f'{html.count(old)} matches (expected {count}): {old}')
    html = html.replace(old, new)


html, n = re.subn(r"'rc[0-9.]+-mobile'", f"'tap-h5-{version}'", html)
if n != 1:
    raise RuntimeError('build label not found')
patch("ua:navigator.userAgent,screen:innerWidth+'x'+innerHeight,", '')
patch("JSON.parse(localStorage.getItem(logStore)||'[]')", 'readPlayLog()', 2)
patch('const PL={sess:null,', (root / 'tools/taptap/privacy.js').read_text() + 'const PL={sess:null,')
(dist / 'index.html').write_text(html)
(dist / 'CREDITS.txt').write_text(re.sub(r'\A.*', f'AGI 竞速 · H5 {version}', (root / 'tools/itch/CREDITS.txt').read_text()))

out.mkdir(parents=True, exist_ok=True)
target = out / f'AGI-Race-H5-{version}.zip'
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(dist.rglob('*')):
        if f.is_file():
            z.write(f, f.relative_to(dist))
print(target, target.stat().st_size)
