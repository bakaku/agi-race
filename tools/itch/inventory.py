import re,pathlib
for f in ['core.js','ui.js','head.html','scene3d.js']:
 s=pathlib.Path('../repo/src/'+f).read_text()
 words=list(dict.fromkeys(re.findall(r'[\u3400-\u9fff]+',re.sub(r'(?m)^\s*//.*','',s))))
 print(f,len(words))
 pathlib.Path(f+'.terms').write_text('|'.join(words))
