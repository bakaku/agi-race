from pathlib import Path as P
import re,shutil,zipfile,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src=P('../../src')
dist=P('dist')
out=P(os.environ.get('OUT','out'))
out.mkdir(exist_ok=True)
dist.mkdir(exist_ok=True)
for n in ['vendor','skins','assets/art']:shutil.copytree('../../'+n,dist/n,dirs_exist_ok=True)
(dist/'CREDITS.txt').write_text(re.sub(r'\A.*','AGI Race · itch.io '+os.environ.get('V','dev'),P('CREDITS.txt').read_text()))
a=P('ui.js.terms').read_text().strip().split('|')
D={}
for line in P('words').read_text().splitlines():
 k,v=line.split(' ',1)
 for i,t in enumerate(v.split('|')):D[a[int(k)+i]]=t
D.update(dict(zip(P('scene3d.js.terms').read_text().strip().split('|'),'Neon|Procedural|Cyber City|Sci-Fi Base|Free|Station|Moonbase'.split('|'))))
D.update(dict(竞速='Race',研发竞速='Research race',自动发布='Auto',关='Off',开='On',菜单='Menu',建造说明='Building guide',购买数量='Buy',最大='Max',建设='Build',关闭音效='Mute',园区皮肤='Skins',安全='Safe',关注='Watch',警戒='Alert',危险='Danger',无尽='Endless',数据泄露='Data breach',模型事故='Model failure',服务宕机='Outage',首次失控='First crisis',本关第='Shutdown at crisis',次将被叫停='',最后警告='Final warning',再失控将被监管叫停='Next crisis ends the run',资金='Cash',研发进度='Progress',失去='Lose',条产品线='product'))
D.update(dict(音效设置='Sound settings'))
D.update(dict(种子轮='Seed',打到='Reach ',你走到了='Reached ',下滑查看更多='Scroll for more',张=' cards',回到选择='Back',对手蓄力='Rival charge',技术路线='Path',速度='Speed',事件小游戏='Mini-games',同路线='Same path',卡牌预览='Preview',解锁=' to unlock',风格='Style',全息='Hologram',补到下一个里程碑='Next milestone'))
# V0.4.0 新增文案
D.update(dict(未来园区='Future Campus',原创低多边形='original low-poly',四种建筑逐座扩建='Four building types grow one by one',逐级升级='upgrade by level',周围环境随章节变化='with scenery that changes by chapter',挑战最高关数='Highest stage',反超了你='overtook you',图鉴='Codex',关于与署名='About & credits',玩法='How to play',更多='More',抢先达成='First to ',事故='Incident ',已建='Built ',登顶领跑='In the lead',反超='Overtake',名='',升级='Upgrade',核心第='Core stage ',阶段='',本次='This time: ',完美发布='Perfect release',你现在跑在最前面='You are ahead of everyone',反超至第='Up to #',升至第='now #',公司='Companies',下一节点='Next milestone',事件小游戏热身='Mini-game warm-up',半分钟学会建造和发布='Learn to build and release in 30 seconds',卡面怎么看='How to read cards',选项怎么看='How to read options',可选园区皮肤='Optional campus skins',均衡='Balance',导出对局记录='Export play log',技术='Technology',画面='Visuals',抢在所有人之前='Beat everyone',点亮通用人工智能='to AGI',素材来源和许可='Asset sources and licenses',累计='Total',节点已全部决出='All milestones claimed',你拿下='You took ',选择一张战略卡='Choose a strategy card',剩='left:',新纪录='New best',短板='Low',当前='Now'))
def tr(s):
 s=re.sub(r'第 ([^\n<>]{1,22}?) 关',r'Stage \1',s)
 s=re.sub(r'第 ([^\n<>]{1,22}?) 章',r'Chapter \1',s)
 return re.sub('[一-龥]+',lambda m:D.get(m[0],m[0]),s).replace('，',', ').replace('。','. ').replace('：',': ').replace('；','; ').replace('（',' (').replace('）',')').replace('、',', ').replace('！','!').replace('？','?')
for en in [True,False]:
 h,c,w,art,kit,g,u=[(src/n).read_text() for n in ('head.html','core.js','exp/warning.js','art.js','kit3d.js','scene3d.js','ui.js')]
 h=''.join(x for x in h.splitlines(True) if 'fonts.googleapis' not in x and 'claude:search' not in x)
 u,nv=re.subn(r"'rc[34]\.[0-9.]*-mobile'","'itch-"+os.environ.get('V','0.3.8')+'-'+('en' if en else 'zh')+"'",u)
 if nv!=1:raise RuntimeError('build label not found')
 if en:
  h=re.sub(r'/\*.*?\*/','',h,flags=re.S)
  h=tr(re.sub('研发力 =.*?</p>','Balance compute, data and talent to maximize power. Products use compute, even with Max.</p>',h.replace('zh-CN','en')))
  g=tr(g)
  c=''.join(tr(l) if l.startswith(('function riskTier','function levelName',' s.lastIncident','    s.lastIncident')) else l for l in c.splitlines(True))
  c+='\n;'+P('en.js').read_text()+'\n'
  u=re.sub('<summary>效果说明</summary><p>.*?</p>','<summary>Effects</summary><p>Red text affects rivals. Other effects apply to your lab.</p>',u)
  u=u[:u.index('function helpDlg(')]+'''function helpDlg(from){helpFrom=from;meta.seenHelp=1;saveMeta();dlg(`<h2>How to play</h2><p>Balance clusters, data hubs and labs to train faster. Products earn money but use compute.</p><p>Stripes show unpublished work. Tap Release or press Space to turn it into public progress. Release first at each milestone to earn a bonus. Reach 100% before your rivals.</p><p>Watch cash and risk. A quarter in debt or three crises ends the race. Choices pause time. Spend patents on permanent upgrades between runs.</p><button id="helpok" class="big">Got it</button>`)}
'''+u[u.index('let helpFrom=null'):]
  sc=u[u.index('function scaleTxt'):].splitlines()[0].replace("'融资：资金 +'", "'Funding +'").replace("'资金 -'", "'Cash -'")[:-1]
  effects=dict(研发进度='Progress',免费获得='Gain',所研究院='lab(s)',条产品线='product(s)',最领先的那家对手进度='Leading rival',获得='Gain',算力集群维护费='Cluster upkeep',你的数据产出='Data output',数据产出='Data output',风险='Risk',否则='otherwise',无事发生='No change',台算力集群和='clusters and',台算力集群='cluster(s)',你失去='Lose',失去='Lose',所有对手进度='All rivals',座数据工厂='data hub',算力产出='Compute',全部维护费='All upkeep')
  sc+=''.join(".replaceAll('%s','%s')"%(k,v) for k,v in effects.items())+".replaceAll('：',': ').replaceAll('；','; ').replaceAll('，',', ')}"
  u=tr(u[:u.index('function big(n)')]+'''function compactNum(n){for(let [v,t] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K'],[1,'']])if(Math.abs(n)>=v||v===1)return Number((n/v).toFixed(2))+t}
const big=n=>compactNum(Math.abs(n)*1e6),fmt=n=>(n<0?'-':'')+'¥'+big(n),fmtR=n=>(n>0?'+':'')+fmt(n)+'/s',fmtP=compactNum;
'''+u[u.index('const metaStats='):])
  u=re.sub('function sj.*?\nfunction scaleTxt.*?\n',lambda m:'''function sj(t){return String(t).replace(/(All rivals|The leading rival|Rivals)/gi,'<span class="rv">$1</span>')}
'''+sc+'\n',u)
  u=u.replace(" Off"," stages").replace("1 stages","1 stage").replace("Practice starts at  20% Start, Your save is safe.","Practice starts at 20%. Your save is safe.").replace("Cleared「","Clear 「")
  for old,new in [('StartChapter','Start chapter'),('Start endless','Play endless mode'),('Difficulty${','Difficulty: ${'),('Now, Release your model','Release your first model'),('Buy one cluster, watch research power rise.','Build a cluster to boost research power.'),('stays at  20%', 'stays at 20%'),('press Space, turn stripes into solid progress','press Space to turn training into progress'),('Choose a release mode, Switch anytime.', 'Choose a release mode. You can switch anytime.'),('First multimodal model · Earn  25 s revenue','First to release! Bonus: 25 seconds of revenue'),('Tap Release or press Space, publish your training.', 'Tap Release or press Space to publish.'),(' · total  ',' · '),(' Year Q',' Q')]:u=u.replace(old,new)
  import sys;sys.path.insert(0,os.getcwd());from copy_en import polish
  u=polish(u)
  from en_fixes import fix_ui,fix_core
  u=fix_ui(u);c=fix_core(c)
  print(set(re.findall('[一-龥]+',re.sub('//.*','',h+u.replace(sc,'')+g))))
 h=h.replace('</style>','.language{display:block;text-align:right;color:#66eee8;font-size:14px;padding:6px}html[lang=en] button{letter-spacing:normal;white-space:normal}html[lang=en] .bld{overflow-wrap:anywhere}.hub .language{position:absolute;right:16px;top:10px;padding:10px 4px}html[lang=en] .hub .launch{letter-spacing:0;font-size:19px}html[lang=en] .hub .launch small{white-space:nowrap}@media(max-width:600px){html[lang=en] #crunch,html[lang=en] #assist{font-size:12px}} </style>',1)
 link='<a class="language" href="'+('zh.html">简体中文' if en else 'index.html">English')+'</a>'
 lang='en' if en else 'zh'
 switch='zh' if en else 'en'
 link=link.replace('class="language"', 'class="language" lang="'+switch+'" data-lang="'+switch+'"')
 h=h.replace('</head>', '''<script>
try {
 const pref=localStorage.getItem('agi-itch-lang');
 if(pref==='zh' && document.documentElement.lang==='en')location.replace('zh.html'+location.search+location.hash);
} catch {}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-lang]');
 if(link)try{localStorage.setItem('agi-itch-lang',link.dataset.lang)}catch{}
});
</script></head>''')
 for k in ['<section class="lesson">','<section class="hub">','if(r){dlg(`<h2>AGI']:
  u=u.replace(k,k.replace('<h2>AGI','')+link+('<h2>AGI' if 'if(r)' in k else ''))
 s=re.sub("^if\\(typeof module!==.*module.exports.*","",'\n'.join([h,c,w,art,kit,g,u,'</script></body></html>']),flags=re.M)
 (dist/('index.html' if en else 'zh.html')).write_text(s)
with zipfile.ZipFile(out/'AGI-Race-web.zip','w',8) as z:
 for p in dist.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(dist))
