{
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Inline line icons keep the offline edition independent of font glyphs.
const symbols={
 gpu:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 data:'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
 lab:'M8 3h8M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8M11 17h.1',
 prod:'M3 8l2-5h14l2 5a3 3 0 0 1-6 0a3 3 0 0 1-6 0a3 3 0 0 1-6 0M5 12v9h14v-9m-9 9v-6h4v6',
 map:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18q8-9 0-18',
 person:'M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M4 21q0-7 8-7t8 7',
 level:'M4 20v-5h3v5zm7 0V9h3v11zm7 0V3h3v17z',
 book:'M3 4q6-1 9 2q3-3 9-2v15q-6-1-9 2q-3-3-9-2z M12 6v15',
 play:'M7 3l14 9L7 21z',
 aim:'M19 12a7 7 0 1 1-14 0a7 7 0 1 1 14 0M2 12h5m10 0h5M12 2v5m0 10v5M12 12h.1',
 time:'M3 5h18v16H3z M3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 safe:'M12 2l8 4v6q0 6-8 10q-8-4-8-10V6zM8 12l3 3 5-6',
 eff:'M14 2L4 14h7l-1 8 10-12h-7z',
 open:'M12 17V9M4 7v4q0 2 3 2h10q3 0 3-2V7M2 3h4v4H2zm16 0h4v4h-4zm-8 14h4v4h-4z',
 sound:'M4 9v6h4l5 4V5L8 9zM16 9q3 3 0 6M18.500 6q6 6 0 12',
 award:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10'
};
function glyph(k){return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[k]||symbols[k==='scale'?'gpu':'prod']}"/></svg>`}
const TAGCOL={scale:'#0091ff',eff:'#12a66a',open:'#e06a00',safe:'#7a4dff',biz:'#e0187a'};
const ALLEND=['scale','eff','open','safe','biz','none','danger','rival','broke','risk'];
// 结局图鉴：未解锁格子显示的模糊提示（RC3.5，Gemini 反馈：全是 ？？？ 时不知道怎么凑全收集）
const ENDHINT={scale:'多押「规模」路线拿下胜利',eff:'多押「效率」路线拿下胜利',open:'多押「开源」路线拿下胜利',safe:'多押「安全」路线拿下胜利',biz:'多押「商业」路线拿下胜利',none:'不靠董事会的建议也能赢？',danger:'在风险红线边上冲线',rival:'有时候，输给对手也是一种结局',broke:'账上的钱撑不住了会怎样？',risk:'同一关里失控太多次'};
const ENDNAME={scale:'算力之王',eff:'以小博大',open:'开源之火',safe:'对齐先驱',biz:'商业帝国',none:'不忘初心',danger:'危险的胜利',rival:'被抢先一步',broke:'资金链断裂',risk:'监管叫停'};
const STAGES=[[0,'弱人工智能'],[25,'通用助手'],[50,'自主智能体'],[75,'超级智能前夜']];
const buildLabel='rc4.0-mobile';
const preview=/^rc/.test(buildLabel);
const params003=new URLSearchParams(preview?location.search:'');
const study=['A','B'].includes(params003.get('exp003'))?params003.get('exp003'):null;
const testSlot=!study&&params003.get('slot')==='test';
// 抢先体验（RC3.7）：只有试玩页带 ?early=1 才开放草稿章节，正式入口显示敬请期待
if(!study&&params003.get('early')==='1')CHAPTERS.forEach(c=>{if(c.draft)c.ready=1});
const slotKey=k=>testSlot?'test-'+k:k;
if(testSlot)document.title='[测试档] '+document.title;
function slotTools(){
 if(study||!preview)return '';
 const body=testSlot?
   '<p>当前为独立测试档。重置将删除测试进度、排行和日志，建议先导出。</p><div class="row"><button class="ghost" id="switchSlot">返回常用档</button><button class="ghost" id="wipe">重置测试档</button></div>':
   '<p>测试档单独保存进度和日志。切换会离开当前页面，未完成的关卡将重开。</p><button class="ghost" id="switchSlot">进入独立测试档</button>';
 return '<details class="fold"><summary>🧪 测试工具</summary>'+body+'</details>'
}

const seed003=Warning003.seeds[params003.get('pair')==='2'?1:0];
let probe=null,blocked003=null;
const GSPD=3.8;let pausedFrom=1;let lastInc=null,S=null,speed=1,started=false,log=[],acc=0,last=performance.now(),mode=1,marks={};
let meta={run:null,seen:{},best:0,bestEndless:0,diffOpen:1,patents:0,tech:{},chClear:{},daily:{}};
if(!study)try{const m=JSON.parse(localStorage.getItem(slotKey('agi-race-v3'))||'null');if(m)meta=Object.assign(meta,m);const old=JSON.parse(localStorage.getItem(slotKey('agi-race-endings'))||'null');if(old)Object.assign(meta.seen,old)}catch(e){}
const saveMeta=()=>{if(study)return;try{localStorage.setItem(slotKey('agi-race-v3'),JSON.stringify(meta))}catch(e){}};
let setup={endless:false,ch:'surface',founder:'f0',diff:0};
if(!meta.tech)meta.tech={};if(!meta.chClear)meta.chClear={};if(!meta.daily)meta.daily={};if(!meta.patents)meta.patents=0;
// Game units are millions of yuan. Promote after rounding, including just below a boundary.
function big(n){
 const yuan=Math.abs(n)*1e6;
 if(yuan===0)return '0';
 if(yuan<.01)return '不足0.01元';
 if(yuan<9999.995)return Number(yuan.toFixed(2))+'元';
 for(const [unit,name] of [[1e4,'万'],[1e8,'亿'],[1e12,'万亿']]){
   const value=yuan/unit;
   const label=value.toFixed(value<10?2:value<100?1:0);
   if(+label<10000||unit===1e12)return label+name;
 }
}
const fmt=n=>(n<0?'-':'')+'¥'+big(n);
const fmtR=n=>(n<0?'-':n>0?'+':'')+'¥'+big(n)+'/秒';
const fmtP=n=>{const a=Math.abs(n);return a>=1e8?(n/1e8).toFixed(2)+'亿':a>=1e4?(n/1e4).toFixed(a>=1e5?1:2)+'万':n.toFixed(0)};
const metaStats=()=>({best:meta.best||0,clears:meta.clears||0,seen:meta.seen||{},allNodes:meta.allNodes||0,maxRels:meta.maxRels||0,chClear:meta.chClear||{}});
function sj(t){return String(t).replace(/((?:所有|最领先的那家)?对手[^，；。<]*)/g,'<span class="rv">$1</span>').replace(/[+\-]?¥[\d.]+(?:万亿|亿|万|元)?(?:\/秒)?/g,'<span class="nb">$&</span>')}
function scaleTxt(t,c){const ec=econ(S),fm=(c&&(c.kw==='fund'||c.id==='k3'))?fundAmt(S,1)/(S.m.dFund||1):ec;return t.replace(/融资：资金 \+(\d+)|资金 -(\d+)|¥(\d+(?:\.\d+)?)/g,(m,f,c,y)=>f?'融资：资金 +'+fmt(fundAmt(S,+f)):c?'资金 -'+fmt(+c*ec):fmt(+y*fm))}
function addLog(t){log.unshift((START_YEAR+Math.floor(S.t/YEAR_SEC))+' '+t);log=log.slice(0,30)}
// ===== 音效（Web Audio 合成，无需素材）=====
let AC=null,muted=!!meta.muted;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
document.addEventListener('pointerdown',()=>ac(),{once:false,passive:true});
function tone(f,d,type,vol,t0,f2){const a=AC;if(!a||muted||a.state!=='running')return;const t=a.currentTime+(t0||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
const SFX={
 inc:(k)=>SFX._coin(k),
 rel:()=>{[392,523,784,1047].forEach((f,i)=>tone(f,.18,'square',.07,i*.05));tone(1568,.4,'triangle',.09,.2)},
 rrel:()=>{tone(660,.1,'square',.05);tone(495,.16,'square',.05,.09)},
 coin:(k)=>{const b=880*Math.pow(1.0595,Math.min(12,k||0));tone(b,.09,'square',.05);tone(b*1.5,.16,'square',.05,.06)},
 build:(k,n)=>{const base={gpu:196,data:262,lab:330,prod:392}[k]||262;tone(base,.12,'triangle',.16,0,base*2);tone(base*2,.18,'sine',.1,.07);if(n>1)tone(base*3,.22,'sine',.08,.14)},
 pick:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.11,i*.07))},
 alert:()=>{tone(440,.14,'sawtooth',.07);tone(330,.2,'sawtooth',.07,.15)},
 bad:()=>{tone(220,.35,'sawtooth',.08,0,110)},
 combo:()=>{[659,880,1175,1568].forEach((f,i)=>tone(f,.28,'square',.06,i*.06));tone(1568,.5,'triangle',.08,.26)},
 mile:()=>{[784,988,1175].forEach((f,i)=>tone(f,.3,'triangle',.1,i*.09))},
 win:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.45,'triangle',.12,i*.12))},
 lose:()=>{[392,330,262,196].forEach((f,i)=>tone(f,.4,'triangle',.1,i*.16))}
};
const SFXN=[['rel','发布模型','点「🚀 发布模型」时'],['rrel','对手发布','对手发布新模型时'],['inc','收入进账','产品线持续赚钱时，钱每涨一截“叮”一声（收入越高音越高）；新建产品线后也会响一声'],['build','建造','每次建造建筑时（四种建筑音高不同，批量多一声）'],['pick','选卡/天赋','选定战略卡或天赋时'],['alert','突发事件','突发事件弹出时'],['bad','风险事故','风险过高触发事故时'],['combo','连击触发','关键词效果（每年/建造时/融资/事件后/发布时）触发时'],['coin','返现入账','卡牌效果返还造价或给钱时（一次性，不是持续收入）'],['mile','里程碑','建筑数量达到里程碑、产出翻倍时'],['win','过关','赢下一关时'],['lose','失败','输掉一关时']];
if(!meta.sfxOff)meta.sfxOff={};
Object.keys(SFX).forEach(k=>{const f=SFX[k];SFX[k]=(...a)=>{if(!meta.sfxOff[k])f(...a)};SFX['_'+k]=f});
let coinAcc=0,coinStep=0;
function setMute(v){muted=v;meta.muted=v;saveMeta();const b=$('mute');if(b){b.textContent=v?'🔇':'🔊';b.setAttribute('aria-label','音效设置')}}
// Progress is floored so a near miss never looks like a captured node.
function racePct(p){
 if(p<=0)return '0';
 if(p>=100)return '100';
 if(p<.1)return '<0.1';
 return String(Math.floor(p*10)/10)
}
function gainText(n){return n>0&&n<.01?'不足 0.01':n>0&&n<.1?n.toFixed(2):n.toFixed(1)}
const portrait=matchMedia('(orientation:portrait) and (max-width:859px)');
function dockRelease(){
 const scene=$('scene3d'),panel=$('dispatch'),button=$('crunch');
 if(portrait.matches)$('phoneDock').append(panel,button);
 else{scene.before(panel);scene.append(button)}
 if(S)render()
}
portrait.addEventListener('change',dockRelease);
dockRelease();
function dispatchUI(){
 const panel=$('dispatch');
 panel.hidden=!!study||!started||!!S.over;
 if(panel.hidden)return;
 const active=!!S.assist,button=$('assist');
 button.setAttribute('aria-pressed',String(active));
 const caption='自动发布 · '+(active?'开':'关');if(button.textContent!==caption)button.textContent=caption;
 button.disabled=!!S.choice;
 const seconds=Math.max(0,Math.ceil((30.4-S.t+(S.lastRel||0))/GSPD));
 $('dispatchHint').textContent=active?
   (S.pend<=.01?'积累训练量中':seconds?'约 '+seconds+' 秒内发布（1×）':'等待可发布的训练量')+' · 蓄满或抢点时提前发':
   '点击发布或按空格，兑现训练量。';
}
$('assist').onclick=()=>{
 if(study||!started||!S||S.choice||S.over)return;
 S.assist=!S.assist;meta.assist=S.assist;saveMeta();
 PL.ev('assist_toggle',{enabled:S.assist});dispatchUI();
 $('assist').blur()
};
function relUI(){dispatchUI();const c=$('crunch');if(!c||!S)return;const on=started&&!S.over&&!S.choice&&speed>0&&S.pend>.01;c.disabled=!on;const b=relBonus(S),full=relFull(S);
 c.classList.toggle('full',on&&full);const mx=REL.max+(S.m.relMax||0);
 // 只改文字、不重建子节点：每 50ms 重写 innerHTML 会让按下和松开落在不同节点上，浏览器就不触发 click（2026-12-15.1 修正）
 if(!c._sp){c.innerHTML='<b>🚀 发布模型</b><span></span>';c._sp=c.querySelector('span')}const projected=S.p+S.pend*b;
 const target=NODES.find((n,i)=>S.nodes[i]==null&&projected>=n.at);
 const tx=S.pend<=.01?'训练中 · 等待训练量':`+${gainText(S.pend*b)} → ${racePct(projected)}% · 加成 +${((b-1)*100).toFixed(0)}%${full?'（满）':''}`;
 const title=projected>=100?'🚀 冲线':target?'🚀 抢 '+target.at+'% 节点':'🚀 发布模型';
 if(c.firstChild.textContent!==title)c.firstChild.textContent=title;
 c.setAttribute('aria-label',title+' '+tx);
 c.title='预计公开进度，未计卡牌额外效果';
 c.classList.toggle('readyNode',!!target&&on);
 if(c._sp.textContent!==tx)c._sp.textContent=tx;c.style.setProperty('--cd',Math.min(100,(b-1)/mx*100).toFixed(0)+'%')}
function note(t,cls,ms){const d=document.createElement('div');d.className='toast '+(cls||'');d.innerHTML=t;$('toasts').appendChild(d);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),ms||2900)}
// 对手横幅分级（RC3.7 收紧 RC3.6）：RC3.6 的“领跑或降低加成就播”在没有稳健节奏时几乎每次都成立（16,639 次里 14,817 次）。
// 现在只播 ① 领跑且在你前面的对手 ② 砍掉你 ≥10 个百分点发布加成；两类合计每 30 游戏秒（1× 约 8 秒）最多一条。其余只记大事记，赛道照常更新。实验 003 不走这里。
// 大字演出：同一瞬间的多件事（发布 + 抢节点 + 反超）合并成一条，不叠弹窗，也不挡操作
let fxBatch=[],fxTimer=0,fxEnd=0;
function bigFx(o){fxBatch.push(o);if(fxTimer)return;fxTimer=setTimeout(()=>{fxTimer=0;const l=fxBatch.sort((a,b)=>b.pri-a.pri);fxBatch=[];const m=l[0],rest=l.slice(1,3).map(x=>x.short||x.kick);
 const box=$('bigfx');box.innerHTML=`<div class="bf ${m.cls||''}">${m.img?`<img alt="" src="${m.img}">`:''}<div class="bt"><small>${m.kick}</small><b>${m.title}</b><span>${[m.sub,...rest].filter(Boolean).join(' · ')}</span></div></div>`;clearTimeout(fxEnd);fxEnd=setTimeout(()=>{box.innerHTML=''},m.ms||1700)},40)}
// 名次变化：反超和被反超
let lastRank=0,rankT=0;
function watchRank(){if(!started||!S||S.over)return;const k=rankOf(S.p),now=performance.now();if(!lastRank||S.t<2){lastRank=k;return}
 if(k<lastRank&&S.p>=3&&now-rankT>2500){rankT=now;const top=k===1;bigFx({pri:4,cls:'over',img:art(top?'k5':'r3'),kick:top?'登顶领跑':'反超',title:'第 '+k+' 名',sub:top?'你现在跑在最前面':'',short:'反超至第 '+k+' 名'});addLog('反超，升至第 '+k+' 名')}
 else if(k>lastRank&&lastRank===1&&now-rankT>2500){rankT=now;note(`<span class="rv">${esc(lead(S).name)} 反超了你</span>`,'rvt',2200)}
 lastRank=k}
let rvShowT=-99;
function rivalBanner(x){const r=S.rv[x.r];if(S.t-rvShowT<30)return false;if(x.lost>=.1||(x.leading&&r.p>S.p)){rvShowT=S.t;return true}return false}
function handleNews(){watchRank();if(!S||!S.news||!S.news.length)return;const ns=S.news.splice(0);ns.forEach(x=>{PL.ev(x.type==='rel'?'release':x.type==='rrel'?'rival_release':x.type,{...x,r:x.r!=null?S.rv[x.r].name:undefined});
 if(x.type==='rel'){SFX.rel();const pct=((x.b-1)*100).toFixed(0),big=x.b>=1.4;bigFx({pri:2,cls:big?'rel max':'rel',kick:x.auto?({node:'自动抢点',full:'蓄满发布',timer:'定时发布',finish:'冲线发布'}[x.reason]||'自动发布'):big?'完美发布':'模型发布',title:'+'+gainText(x.g)+'%',sub:'加成 +'+pct+'% · 收入 +'+fmt(x.cash),short:'发布 +'+gainText(x.g)+'%',ms:1500});addLog((x.auto?'自动':'手动')+'发布模型：进度 +'+gainText(x.g));S3&&S3.release(x.g,big);moneyPulse()}
 else if(x.type==='tide'){note(`🌊 潮汐发电：+${fmt(x.cash)}`,'',1600);SFX.coin(6);moneyPulse()}
 else if(x.type==='rrel'){const r=S.rv[x.r];if(!study&&!rivalBanner(x)){addLog(r.name+' 发布新模型');return}SFX.rrel();note(portrait.matches?`📢 <span class="rv">${esc(r.name)} 发布 +${gainText(x.g)}</span>${study?(x.steady?'':' · 你的加成减半'):(x.cut?' · 加成降低':'')}`:`📢 <span class="rv">${esc(r.name)} 发布新模型，进度 +${gainText(x.g)}</span>${study?(x.steady?'':'；你的发布加成被砍半'):(x.cut?'；你的发布加成降低':'')}`,'rvt',2000);addLog(r.name+' 发布新模型')}
 else if(x.type==='node'){const n=NODES[x.i];if(x.me){SFX.combo();S3&&S3.node(1);bigFx({pri:5,cls:'node',img:art(['b10','c10','c8'][x.i]),kick:'抢先达成 '+n.at+'%',title:n.name,sub:n.txt,ms:2400});addLog('抢先实现「'+n.name+'」')}else{SFX.bad();note(`🏁 <span class="rv">${esc(S.rv[x.r].name)} 抢先实现「${n.name}」：${NODE_RIVAL}</span>`,'rvt',3400);addLog(S.rv[x.r].name+' 抢先实现「'+n.name+'」')}}})}
function toast(t,q){if(!q)SFX.mile();const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').appendChild(d);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>d.remove(),2900)}
// build buttons: created once, updated in place so taps never land on a replaced element
$('blds').innerHTML=Object.keys(BLD).map(k=>`<button class="bld" id="b-${k}"><span class="ic" aria-hidden="true"><img alt="" width="72" height="72" src="${art('b-'+k+'1')}"></span><span class="lvb" aria-hidden="true"></span><span class="t"><span class="nm"></span><span class="c"></span><span class="q"></span></span><span class="d"></span><span class="miniBuy"></span><span class="forecast"></span><span class="ms"></span></button>`).join('');
const OUT={gpu:'算力',data:'数据',lab:'人才',prod:'收入'};
function howMany(k){if(mode===-1){const nm=nextMs(S.b[k]);return nm?nm-S.b[k]:1}if(mode!==0)return mode;return Math.max(1,maxBuy(S,k,true))}
// 与 3D 地标同一套里程碑：10/20/30/50/75/100
const mileLv=n=>[10,20,30,50,75,100].filter(x=>n>=x).length;
// Isolate on-build effects, including free buildings and maintenance milestones.
function afterPurchase(s,k,n){
 const copy={...s,b:{...s.b},m:{...s.m},fx:[],choice:null,over:null,money:Infinity};
 buyN(copy,k,n);
 return stats(copy)
}
// 三项里最低的那项拖低均衡度，标成短板
function weakest(st){return st.bal>=.85?'':[['gpu',st.C],['data',st.D],['lab',st.T]].sort((a,b)=>a[1]-b[1])[0][0]}
function blds(){const current=stats(S),weak=weakest(current);for(const k in BLD){const el=$('b-'+k),n=howMany(k),c=costN(S,k,n),ok=S.money>=c&&!S.over&&!S.choice;const nm=nextMs(S.b[k]);
  const name=el.querySelector('.nm'),price=el.querySelector('.c'),label=BLD[k].name+' ×'+S.b[k];
  if(name.textContent!==label)name.textContent=label;
  const lv=mileLv(S.b[k]),tier=lv>=3?3:lv>=1?2:1,img=el.querySelector('img'),lb=el.querySelector('.lvb');
  if(img.dataset.t!==String(tier)){img.dataset.t=tier;img.src=art('b-'+k+tier)}
  if(lb.textContent!=='Lv.'+(lv+1))lb.textContent='Lv.'+(lv+1);
  const cost=fmt(c),qty=el.querySelector('.q'),add=n>1?'+'+n:'';if(price.textContent!==cost)price.textContent=cost;if(qty.textContent!==add)qty.textContent=add;
  const next=afterPurchase(S,k,n),zero=k==='prod'&&next.C===0;
  const warn=next.net<0||zero;
  el.classList.toggle('warn',warn);
  const desc=el.querySelector('.d');
  const delta={gpu:'算力',data:'数据',lab:'人才',prod:'算力'}[k];
  const stat={gpu:'C',data:'D',lab:'T',prod:'C'}[k];
  const change=next[stat]-current[stat];
  desc.textContent=(n>1?'×'+n+' · ':'')+delta+' '+(change>0?'+':'')+change.toFixed(0)+(k==='lab'?' · 降风险':'');
  const forecast=el.querySelector('.forecast');
  forecast.innerHTML=(zero?(current.C?'⚠ 算力归零 · ':'⚠ 算力不足 · '):'')+(next.net<0?'⚠ 亏损 · ':'')+'研发 → '+fmtP(next.power)+' <span class="moneyNext">净收 '+fmtR(next.net)+'</span>';
  el.title='单座基础效果 · '+BLD[k].desc+'；本次 '+desc.textContent+'；'+forecast.textContent;
  {
    const warning=zero?(current.C?'算力归零':'算力不足'):next.net<0?'亏损':'';
    // 完整预估在 title 和暂停菜单里
    const mini=el.querySelector('.miniBuy');
    const preview=zero?'⚠ '+warning:next.net<0?'⚠ 亏损':weak===k?'↑ 短板':'';
    el.classList.toggle('weak',!warn&&weak===k);
    if(mini.textContent!==preview)mini.textContent=preview;
  }
  const ms=el.querySelector('.ms');if(ms){const lo=[0,...MSTEP].filter(x=>x<=S.b[k]).pop();ms.textContent=nm?`${S.b[k]}/${nm} 产出 ×2`:'已满级';ms.style.setProperty('--w',nm?(100*(S.b[k]-lo)/(nm-lo))+'%':'100%')}el.disabled=!ok;el.classList.toggle('can',ok)}}
$('blds').addEventListener('pointerdown',e=>{const b=e.target.closest('.bld');if(!b||b.disabled||portrait.matches)return;e.preventDefault();doBuy(b)});
$('blds').addEventListener('click',e=>{
 const b=e.target.closest('.bld');
 if(portrait.matches&&b&&!b.disabled)doBuy(b)
});
$('blds').addEventListener('keydown',e=>{if(portrait.matches)return;if(e.key==='Enter'||e.key===' '){const b=e.target.closest('.bld');if(b){e.preventDefault();doBuy(b)}}});
let lastBuild=-Infinity, deferredChoice=null;
function presentChoice(){
 deferredChoice=null;
 (S.choice.kind==='event'?SFX.alert:SFX.pick)();showChoice();lockDlg()
}
function doBuy(b){const k=b.id.slice(2);const before=stats(S);S.fx=[];const n=buyN(S,k,howMany(k));if(!n)return;lastBuild=performance.now();const bf=drainFx()||[];let bm=0,bp=0,br=0,dbl=false;bf.forEach(f=>{bm+=f.dm;bp+=f.dp;br+=f.dr;dbl=dbl||f.n>1});
 PL.ev('build',{k,n,count:S.b[k],moneyAfter:+S.money.toFixed(2),trig:bf.length?{dm:+bm.toFixed(2),dp:+bp.toFixed(2),dr:+br.toFixed(2)}:undefined});const after=stats(S);{const m0=msMul(S.b[k]-n),m1=msMul(S.b[k]);if(m1>m0){bigFx({pri:3,cls:'up',img:art('b-'+k+(mileLv(S.b[k])>=3?3:2)),kick:BLD[k].name+' 升级',title:'产出 ×'+(m1/m0),sub:'已建 '+S.b[k]+' '+BLD[k].unit+' · 累计 ×'+m1});b.classList.remove('lvup');void b.offsetWidth;b.classList.add('lvup');setTimeout(SFX.combo,150)}}const gain=k==='gpu'?after.C-before.C:k==='data'?after.D-before.D:k==='lab'?after.T-before.T:after.inc-before.inc;
 const f=document.createElement('span');f.className='fl';f.textContent=k==='prod'?'收入 '+fmtR(gain):'研发力 +'+fmtP(after.power-before.power);b.appendChild(f);setTimeout(()=>f.remove(),950);
 if(bf.length){const g=document.createElement('span');g.className='fl fl2'+(dbl?' dbl':'');g.textContent=(dbl?'★×2 ':'')+fxText({dm:bm,dp:bp,dr:br});if(g.textContent.trim()){b.appendChild(g);setTimeout(()=>g.remove(),1300);dbl?SFX.combo():SFX.coin(9)}}
 b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
 addLog('新建'+BLD[k].name+(n>1?' ×'+n:''));S3&&S3.burst(k,n);SFX.build(k,n);if(k==='prod')setTimeout(()=>SFX.inc(6),120);milestones();render()}
function setMode(v){if(deferredChoice)return;lastBuild=performance.now();mode=v;[['m1',1],['m10',10],['m50',50],['mms',-1],['mx',0]].forEach(([id,m])=>$(id).classList.toggle('on',m===v));if(S)blds()}
$('m1').onclick=()=>setMode(1);$('m10').onclick=()=>setMode(10);$('m50').onclick=()=>setMode(50);$('mms').onclick=()=>setMode(-1);$('mx').onclick=()=>setMode(0);
function milestones(){const st=stats(S);
 [[st.C,'算力',[100,300,1000,3000]],[st.D,'数据',[100,300,1000]],[st.T,'人才',[60,200,600]]].forEach(([v,nm,arr])=>arr.forEach(x=>{const key=nm+x;if(v>=x&&!marks[key]){marks[key]=1;addLog(nm+'突破 '+x)}}));
 const tot=S.b.gpu+S.b.data+S.b.lab+S.b.prod;[10,25,50,80].forEach(x=>{if(tot>=x&&!marks['b'+x]){marks['b'+x]=1;addLog('园区规模达到 '+x+' 座建筑')}});
 STAGES.forEach(([p,nm],i)=>{if(i&&S.p>=p&&!marks['s'+i]){marks['s'+i]=1;bigFx({pri:3.5,cls:'over',kick:'AGI 核心进化',title:nm,sub:'核心第 '+(i+1)+' 阶段',short:'核心进化为「'+nm+'」',ms:2000});addLog('AGI 核心进化为「'+nm+'」')}})}
const rankOf=p=>1+S.rv.filter(r=>r.p>p).length;
function lanes(){const b=relBonus(S),gh=Math.max(0,Math.min(100,S.p+S.pend*b)-S.p),mine=rankOf(S.p);
 const flags=NODES.map((n,i)=>`<span class="nd${S.nodes[i]==='me'?' me':S.nodes[i]!=null?' lost':''}" style="left:${n.at}%" title="${n.at}% ${n.name} · ${n.txt}"></span>`).join('');
 const me=`<div class="lane me"><i class="rk r${mine}">${mine}</i><span class="nm">你的实验室</span><span class="track"><span class="fill" style="width:${Math.min(100,S.p).toFixed(1)}%"></span><span class="ghost" style="left:${Math.min(100,S.p).toFixed(1)}%;width:${gh.toFixed(1)}%"></span>${flags}</span><span class="pct">${racePct(S.p)}%</span></div>`;
 const rv=S.rv.map(r=>{const z=rivalZone(r),k=1+(S.p>r.p||(S.p===r.p)?1:0)+S.rv.filter(q=>q.p>r.p||(q.p===r.p&&S.rv.indexOf(q)<S.rv.indexOf(r))).length;return `<div class="lane${z?' zone':''}"><i class="rk r${k}">${k}</i><span class="nm">${esc(r.name)}</span><span class="track"><span class="fill" style="width:${Math.min(100,r.p).toFixed(1)}%;background:${r.col};color:${r.col}"></span><span class="chg" style="width:${r.cyc?Math.min(100,r.el/r.cyc*100).toFixed(0):0}%"></span></span><span class="pct">${z?'<i class="soon">即将发布</i>':racePct(r.p)+'%'}</span></div>`}).join('');
 // 只提示下一个还没人拿的节点；全部节点的奖励在暂停菜单和玩法说明里
 const nx=NODES.findIndex((n,i)=>S.nodes[i]==null),won=S.nodes.filter(x=>x==='me').length;
 const nd=`<div class="nextnode">${nx<0?`<span>节点已全部决出 · 你拿下 <b>${won}/3</b></span>`:`<span>下一节点 <b>${NODES[nx].at}%</b> · ${['25 秒收入','研发力 +10%','清空对手训练'][nx]}</span>`}<span class="pips">${NODES.map((n,i)=>`<i class="${S.nodes[i]==='me'?'me':S.nodes[i]!=null?'lost':''}"></i>`).join('')}</span></div>`;
 $('lanes').innerHTML=me+rv+nd}
function drawStats(){const st=stats(S);
 $('phoneNet').textContent=fmtR(st.net);
 $('phoneNet').style.color=st.net<0?'#ff899d':'#57f5b6';
 const val=n=>portrait.matches?fmtP(n):n.toFixed(0);
 const rk=Math.min(100,S.risk);
 const si=(k,n,v)=>`<div class="st s-${k}"><i aria-hidden="true">${glyph(k)}</i><span>${n}</span><b>${v}</b></div>`,riskCol=rk>=75?'#ff4a5f':rk>=50?'#ff9a4d':rk>=25?'#ffd35c':'#4dffa0';
 const riskAll=[st.incChance>0?'事故 '+(st.incChance*100).toFixed(0)+'%':'',st.trust<1?'收入 -'+((1-st.trust)*100).toFixed(0)+'%':''].filter(Boolean),riskSub=riskAll[0]||'';
 $('stats').innerHTML=`<div class="st pw" title="研发力 = 算力、数据、人才三项的平均值 × 均衡度 × 各种加成。三项越平均，均衡度越高（现在 ${(st.bal*100).toFixed(0)}%）"><i aria-hidden="true">${glyph('eff')}</i><span>研发力</span><b>${fmtP(st.power)}</b>${st.bal<.85?`<em>均衡 ${(st.bal*100).toFixed(0)}%</em>`:''}</div>${si('gpu','算力',val(st.C))}${si('data','数据',val(st.D))}${si('lab','人才',val(st.T))}<div class="st s-net"><i aria-hidden="true">${glyph('prod')}</i><span>每秒净收入</span><b style="color:${st.net<0?'#ff6b8a':'#6dffb4'}">${fmtR(st.net)}</b></div><div class="st risk${rk>=70?' hot':''}" title="${riskAll.length?'当前：'+riskAll.join('，')+'。':''}风险越高，产品收入越低，并且每 10 秒可能发生一次事故；本关失控 ${S.crises||0} 次。风险到 100 失控，第 3 次监管叫停"><i aria-hidden="true" style="color:${riskCol}">${glyph('safe')}</i><span>${S.crises>=2?'⚠ ':''}风险</span><b style="color:${riskCol}">${rk.toFixed(0)}</b><span class="track"><span class="fill" style="width:${rk}%;background:${riskCol};color:${riskCol}"></span></span>${riskSub?`<em>${riskSub}</em>`:''}</div>`}
function drawTags(){$('tags').innerHTML=Object.keys(TAGS).map(k=>{const n=S.tags[k]||0;return `<span class="tag${n>=3?' full':''}" style="${n?'':'opacity:.55'}">${glyph(k)}${TAGS[k]} ${n}/3</span>`}).join('')+kwLine();$('log').innerHTML=log.map(t=>`<li>${esc(t)}</li>`).join('')}
function runInfo(){const r=R();if(!r||!S){$('runinfo').innerHTML='';return}const md=MODS.find(x=>x.id===r.mod),fd=FOUNDERS.find(x=>x.id===r.founder);const key=r.level+'|'+r.mod+'|'+r.perks.join(',');if($('runinfo').dataset.k===key)return;$('runinfo').dataset.k=key;
 $('runinfo').innerHTML=`<p class="ri"><b>${runTag(r)} · 第 ${r.level}${r.endless?'':'/'+RUNLEN} 关</b> · ${esc(fd.name)} · 难度${DIFFS[r.diff]}</p>${r.ch?`<p class="ri"><span class="chip mod">章节规则</span> ${esc(chOf(r.ch).feat)}</p>`:''}<p class="ri"><span class="chip mod">本关规则</span> <b>${esc(md.name)}</b>：${sj(esc(md.txt))}</p><p class="ri"><span class="chip">创始人</span> ${sj(esc(fd.txt))}</p><div class="ri"><span class="chip">天赋</span>${r.perks.length?r.perks.map(id=>{const p=PERKS.find(x=>x.id===id);return `<span class="pk" title="${esc(p.txt)}"><b>${esc(p.name)}</b> ${esc(p.txt)}</span>`}).join(''):' 还没有，过关后选一个'}</div>`}
function render(){dispatchUI();runInfo();const y=START_YEAR+Math.floor(S.t/YEAR_SEC),q=Math.min(4,Math.floor((S.t%YEAR_SEC)/15)+1);
 $('date').textContent=y+' 年 Q'+q;$('money').textContent=fmt(S.money);$('money').style.color=S.money<0?'#ff3355':'';
 $('lv').textContent=(testSlot?'🧪 ':'')+(R()&&R().mode==='ch'?chOf(R().ch).icon+' ':R()&&R().endless?'无尽 · ':'')+(isDaily()?'':'第 '+S.level+' 关 · ')+lvName(S.level);
 const sg=STAGES.filter(x=>S.p>=x[0]).pop();$('stage').textContent='AGI 核心：'+sg[1];
 lanes();drawStats();blds();drawTags();S3&&S3.sync(S,S.pend>.01?(relBonus(S)-1)/(REL.max+(S.m.relMax||0)):0)}
function dlg(html){if(!html.includes('园区皮肤')&&!html.includes('音效设置'))$('dlg').dataset.v='';const panel=$('dlg');$('ov').classList.remove('hasMore');panel.innerHTML=(testSlot?'<strong style="color:var(--sun)">🧪 独立测试档</strong>':'')+html;
 panel.classList.remove('deal','picking');panel.classList.toggle('choicePanel',!!panel.querySelector('.peekrow'));panel.classList.toggle('hubp',!!panel.querySelector('.hub'));
 $('ov').classList.add('on');panel.scrollTop=0;
 updateScrollHint()}
function updateScrollHint(){
 const panel=$('dlg'),moving=panel.getAnimations&&panel.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations!==Infinity);
 if(moving)return;
 $('ov').classList.toggle('hasMore',!panel.classList.contains('hubp')&&panel.scrollHeight-panel.clientHeight-panel.scrollTop>3)
}
$('dlg').addEventListener('scroll',updateScrollHint,{passive:true});
$('dlg').addEventListener('toggle',updateScrollHint,true);
// 发牌动画会让卡片短暂越界，动画结束后重新判断是否真的能往下滑
$('dlg').addEventListener('animationend',updateScrollHint);
window.addEventListener('resize',updateScrollHint);
if(window.ResizeObserver)new ResizeObserver(updateScrollHint).observe($('dlg'));
function closeDlg(){$('ov').classList.remove('on','hasMore')}
const R=()=>meta.run;
const isCh=()=>!!(R()&&R().mode==='ch'),isDaily=()=>!!(R()&&R().mode==='daily');
let RUNLEN=LEVELS.length;function syncRunLen(){RUNLEN=isCh()?CH_RUN:isDaily()?1:LEVELS.length}
const perkHtml=()=>R()&&R().perks.length?`<div class="perks">${R().perks.map(id=>`<span>${esc(PERKS.find(p=>p.id===id).name)}</span>`).join('')}</div>`:'<p class="note">本轮还没有天赋。每通过一关，选一个天赋带到本轮后面的关卡。</p>';
const lvName=L=>{const r=R();if(r&&r.mode==='ch')return chOf(r.ch).levels[L-1]||('第 '+L+' 关');if(r&&r.mode==='daily')return '每日挑战';return L<=LEVELS.length?levelName(L):'无尽 '+(L-LEVELS.length)};
const runTag=r=>r.mode==='ch'?chOf(r.ch).icon+' 第 '+chOf(r.ch).n+' 章「'+chOf(r.ch).name+'」':r.mode==='daily'?'📅 每日挑战 '+r.key:(r.endless?'无尽模式':'单局');
function fundNote(c){const m=c.txt.match(/融资[：:][^¥]*¥(\d+)/);if(!m)return '';return `<b class="fn">（现在融资实际 ¥${(fundAmt(S,+m[1])*(c.id==='k3'&&!(S.m.dFund>1)?2:1)).toFixed(0)}）</b>`}
function kwLine(){const t=S.trig||{year:[],build:[],event:[]};const parts=[['year','每年',S.m.dYear],['build','建造时',S.m.dBuild],['event','事件后',S.m.dEvent]].filter(x=>t[x[0]].length).map(x=>`${x[1]}×${t[x[0]].length}${x[2]>1?' <b>(触发两次)</b>':''}`);if(S.m.dFund>1)parts.push('融资 <b>翻倍</b>');return parts.length?'<div class="kwl">关键词：'+parts.join(' · ')+'</div>':''}
function peekBar(){
 const {net}=stats(S);
 return `<div class="peekrow">
  <span>资金<b class="${S.money<0?'negative':''}">${fmt(S.money)}</b></span>
  <span>净收<b class="${net<0?'negative':net>0?'positive':''}">${fmtR(net)}</b></span>
  <span>风险<b>${S.risk.toFixed(0)}</b></span>
  <button class="ghost sm" id="peek">查看局面</button>
 </div>`
}
function pvHtml(id){const v=previewCard(S,id),p=[];if(Math.abs(v.power)>=.005)p.push('研发力 '+(v.power>0?'+':'')+(v.power*100).toFixed(0)+'%');if(Math.abs(v.net)>=.01)p.push('每秒净收入 <span class="nb">'+fmtR(v.net)+'</span>');if(Math.abs(v.money)>=.5)p.push('资金 <span class="nb">'+(v.money>0?'+':'-')+fmt(Math.abs(v.money))+'</span>');return `<span class="pv">${p.length?'立刻：'+p.join('，'):'后续触发'}</span>`}
const PERK_ART={p1:'a9',p2:'a1',p3:'a6',p4:'b5',p5:'k1',p6:'b11',p7:'c5',p8:'c9',p9:'k2',p10:'b13'};
const MOD_ART={calm:'a5',ban:'ev-chipban',winter:'ev-ice',wave:'b6',storm:'ev-hearing',migr:'c11',power:'c3',bubble:'c12',chaos:'ev-ddos'};
const END_ART={scale:'r1',eff:'c5',open:'a5',safe:'b8',biz:'k3',none:'a9',danger:'r2',rival:'ev-rivalrel',broke:'ev-blackout',risk:'ev-hearing'};
const pic=k=>`<span class="art"><img alt="" src="${art(k)}"></span>`;
function showChoice(){const ch=S.choice;
 if(ch.kind==='pick'){const y=START_YEAR+Math.floor(S.t/YEAR_SEC);
  dlg(peekBar()+`<div class="dh"><small>${y} 年度战略</small><h2>选择一张战略卡</h2></div><div class="opts deck">${ch.cards.map((id,i)=>{const c=CARDS.find(x=>x.id===id),n=S.tags[c.tag]||0;return `<button class="opt scard t${c.tier}${c.key?' key':''}" data-i="${i}" style="--glow:${TAGCOL[c.tag]};--d:${i}"><span class="in">${pic(id)}<span class="gem${n===2?' hit':''}">${glyph(c.tag)}${TAGS[c.tag]} ${Math.min(n,3)}/3</span><span class="bd"><span class="n">${c.name}</span><span class="x">${sj(scaleTxt(c.txt,c))}</span></span></span></button>`}).join('')}</div><div class="row foot">${S.rerolls>0?`<button class="ghost" id="reroll">🔄 换一批（剩 ${S.rerolls} 次）</button>`:''}<button class="ghost" data-i="-1">跳过 · 领取 ${fmt(skipReward(S))}</button></div><details class="fold"><summary>卡面怎么看</summary>${ch.cards.map(id=>{const c=CARDS.find(x=>x.id===id);return `<p class="cdet"><b>${c.name}</b> T${c.tier}${c.kw?' · '+KW[c.kw]:''}${c.rule?' · 规则':''} · ${pvHtml(id)}</p>`}).join('')}<p>没写主语的效果都作用于你，<span class="rv">红字</span>作用于对手。边框越亮档次越高：T1 前两年出现，T2 第 3 年起，T3 第 5 年起。角标是路线和已有张数，同路线满 3 张研发 +10%。带关键词的卡会和「★核心」卡联动；「规则」卡会改变玩法。金额按现在公司规模折算，绿字是即时变化。</p></details>`)}
 else{const e=EVENTS[ch.ev];dlg(peekBar()+`<div class="evh ${e.good?'good':'bad'}">${pic('ev-'+ART_EV[ch.ev])}<div><small>${e.good?'好消息':'突发事件'}</small><h2>${e.name}</h2><p>${e.txt}</p></div></div><div class="opts evo">${e.opts.map((o,i)=>`<button class="opt${o[3]?' mgopt':''}" data-i="${i}" style="--d:${i}"${o[3]?` data-mg="${o[3]}"`:''}><span class="n cardname">${glyph(o[3]?"aim":e.good?"award":"eff")}${o[0].replace('🎮 ','')}${o[3]?`<span class="kw mgk">小游戏</span>`:''}</span><span class="x">${sj(scaleTxt(o[1]))}</span></button>`).join('')}</div><details class="fold"><summary>选项怎么看</summary><p>没写主语的效果都作用于你，<span class="rv">红字</span>作用于对手。写着百分比的选项是“赌一把”，概率就是写的那个数。小游戏选项约 10 秒（不想玩就选别的），效果按得分算。</p></details>`)}
 $('dlg').classList.add('deal')}
// 选中后先播 0.35 秒动画再结算；此时游戏本来就暂停，不影响数值
let picking=false;const calmFx=matchMedia('(prefers-reduced-motion: reduce)').matches;
function pickAnim(b){if(picking)return true;if(calmFx||b.dataset.go||!b.classList.contains('opt'))return false;picking=true;$('dlg').classList.add('picking');b.classList.add('chosen');SFX.pick();
 setTimeout(()=>{picking=false;$('dlg').classList.remove('picking');if(!b.isConnected)return;b.dataset.go=1;b.click()},350);return true}
let perkOffer=[];
let lockUntil=0;const LOCK_MS=900;
function lockDlg(){lockUntil=performance.now()+LOCK_MS;const d=$('dlg');d.classList.remove('locked');void d.offsetWidth;d.classList.add('locked');setTimeout(()=>d.classList.remove('locked'),LOCK_MS)}
$('dlg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(performance.now()<lockUntil&&b.id!=='peek'){e.stopPropagation();return}
 if(picking)return;
 if(b.dataset.i!==undefined&&S.choice){if(pickAnim(b))return;const ch=S.choice,i=+b.dataset.i;
  if(b.dataset.mg){const o=EVENTS[ch.ev].opts[i];closeDlg();playMG(b.dataset.mg,o[0].replace('🎮 ',''),sc=>{addLog(EVENTS[ch.ev].name+'：'+o[0]+'（得分 '+Math.round(sc*100)+'%）');PL.ev('minigame',{kind:b.dataset.mg,score:+sc.toFixed(3)});const r0=S.risk;choose(S,i,sc);PL.ev('event_choice',{name:EVENTS[ch.ev].name,option:o[0],idx:i,mgScore:+sc.toFixed(3),riskBefore:+r0.toFixed(1),riskAfter:+S.risk.toFixed(1)});afterChoose()});return}
  if(ch.kind==='pick')addLog(i<0?'跳过战略选择，领 '+fmt(skipReward(S)):'选择「'+CARDS.find(x=>x.id===ch.cards[i]).name+'」');else addLog(EVENTS[ch.ev].name+'：'+EVENTS[ch.ev].opts[i][0]);
  const r0=S.risk;if(ch.kind==='pick')PL.ev('card_pick',{year:START_YEAR+Math.floor(S.t/YEAR_SEC),offered:[...ch.cards],picked:i<0?null:ch.cards[i],skip:i<0});const evn=ch.kind==='event'?EVENTS[ch.ev]:null;
  choose(S,i);closeDlg();if(evn)PL.ev('event_choice',{name:evn.name,option:evn.opts[i][0],idx:i,roll:S.lastRoll||undefined,riskBefore:+r0.toFixed(1),riskAfter:+S.risk.toFixed(1)});afterChoose();return}
 if(b.id==='reroll'){const old=S.choice&&[...S.choice.cards];if(reroll(S)){PL.ev('reroll',{old,new:[...S.choice.cards]});SFX.pick();showChoice()}return}
 if(b.dataset.ch!==undefined){if(b.dataset.ch==='endless'){setup.endless=true}else{setup.endless=false;setup.ch=b.dataset.ch}intro();return}
 if(b.dataset.tk!==undefined){buyTech(b.dataset.tk);return}
 if(b.dataset.mgtry!==undefined){closeDlg();playMG(b.dataset.mgtry,'试玩：'+MG[b.dataset.mgtry].name,()=>b.id==='quickAlign'?intro():helpDlg(helpFrom));return}
 if(b.dataset.p!==undefined){if(pickAnim(b))return;const r=R();if(!r.pendingPerk||!perkOffer[+b.dataset.p]||!b.isConnected)return;r.perks.push(perkOffer[+b.dataset.p].id);PL.ev('perk_pick',{offered:perkOffer.map(p=>p.id),picked:perkOffer[+b.dataset.p].id});PL.save();if(r.bonusPerk){r.bonusPerk=0;queuePerk(r,true);saveMeta();offerPerk();return}nextLevel();return}
 if(b.dataset.f!==undefined){if(!lockedFounders(metaStats()).includes(b.dataset.f))setup.founder=b.dataset.f;intro();return}
 if(b.dataset.d!==undefined){setup.diff=+b.dataset.d;intro();return}
 if(b.dataset.m!==undefined){setup.endless=b.dataset.m==='1';intro();return}
 const id=b.id;
 if(id==='trainStart'){lesson();return}
 if(id==='trainBuy'){buy(training,'gpu');lesson(1);return}
 if(id==='trainRelease'){release(training);SFX.rel();S3&&S3.release(5,true);lesson(3);return}
 if(['trainSkip','trainManual','trainAuto'].includes(id)){
  clearInterval(trainingTimer);training=null;meta.lessonDone=true;
  if(id!=='trainSkip')meta.assist=id==='trainAuto';
  saveMeta();intro();$('dlg').scrollTop=0;return
 }
 if(study&&id==='go003'){
   meta.run={mode:'ch',...Warning003.options(),endless:false};
   PL.newSess();start();return
 }
 if(study&&['quit','tomenu','again003'].includes(id)){
   if(probe&&!S.over){probe.abort(S);PL.save()}
   location.reload();return
 }
 if(b.dataset.skin!==undefined){applySkin(b.dataset.skin);return}
 if(id==='skinok'){$('dlg').dataset.v='';if(started&&S&&!S.over&&S.choice){showChoice()}else if(started&&S&&!S.over){closeDlg();if(skinPrev)setSpd(skinPrev)}else{closeDlg();if(!started)intro()}return}
 if(id==='peek'){closeDlg();$('back').hidden=false;return}
 if(id==='help'){helpDlg(started&&S&&!S.over?'game':'intro');return}
 if(id==='helpok'){if(helpFrom==='game'){closeDlg();setSpd(pausedFrom||1)}else intro();return}
 if(id==='phoneSound'||id==='phoneSkin'){skinPrev=pausedFrom;if(id==='phoneSound')sndDlg();else skinDlg();return}
 if(id==='resume'){closeDlg();setSpd(pausedFrom);return}
 if(id==='tomenu'){started=false;S=newGame();render();intro();return}
 if(id==='newrun'){meta.run=setup.endless?{mode:'endless',level:1,perks:[],founder:setup.founder,diff:setup.diff,endless:true,mod:'calm',rivals:pickRivals()}:{mode:'ch',ch:setup.ch,level:1,perks:[],founder:setup.founder,diff:setup.diff,endless:false,mod:'calm',rivals:pickRivals(),earned:0};saveMeta();levelIntro()}
 else if(id==='dailyb')dailyDlg();
 else if(id==='logb'){const dh=$('dlg').innerHTML;logDlg(dh)}
 else if(id==='logdl'){const r=exportLog();$('logmsg').textContent=r.ok?'已开始下载（'+r.n+' 关的记录）。没看到文件就用“复制到剪贴板”。':'下载被拦截了，请用“复制到剪贴板”。'}
 else if(id==='logcp'){const r=exportLog();navigator.clipboard?.writeText(r.txt).then(()=>$('logmsg').textContent='已复制 '+Math.round(r.txt.length/1024)+' KB，粘贴保存成 .json 即可。',()=>$('logmsg').textContent='复制失败，请用下载。')}
 else if(id==='switchSlot'&&!study){
   const u=new URL(location.href);
   if(testSlot)u.searchParams.delete('slot');else u.searchParams.set('slot','test');
   location.assign(u.href)
 }
 else if(id==='wipe'&&testSlot){if(b.dataset.arm){wipeSave()}else{b.dataset.arm=1;b.textContent='⚠ 再点一次确认清空（无法恢复）';b.style.color='var(--cor)'}}
 else if(id==='logback'){if(lastLogBack){$('dlg').innerHTML=lastLogBack}else intro()}
 else if(id==='dailygo'||id==='dailyagain'){const d=dailySetup(dailyKey());meta.run={mode:'daily',key:d.key,ch:d.ch,level:1,perks:d.perks,founder:d.founder,diff:d.diff,endless:false,mod:d.mod,rivals:d.rivals};saveMeta();levelIntro()}
 else if(id==='techb')techDlg();
 else if(id==='moreb')moreDlg();
 else if(id==='aboutb')aboutDlg();
 else if(id==='aboutback'){const v=pausedFrom;$('menu').click();pausedFrom=v}
 else if(id==='collb')dlg(`<h2>结局图鉴</h2>${collectionBody()}<div class="row"><button class="big" id="techok">返回</button></div>`);
 else if(id==='techok')intro();
 else if(id==='cont'){if(needsPerk(R()))offerPerk();else levelIntro()}
 else if(id==='play')start();
 else if(id==='quit'){meta.run=null;saveMeta();started=false;S=newGame();render();intro()}
 else if(id==='next')offerPerk();
 else if(id==='goendless'){R().endless=true;saveMeta();offerPerk()}
 else if(id==='endrun'||id==='home'){meta.run=null;saveMeta();started=false;intro()}
 else if(id==='copy'){const o=S.over;const t=S._daily!=null?`《AGI 竞速》每日挑战 ${S._tag}：${dailyScore(S).total} 分，结局「${o.title}」`:`我在《AGI 竞速》${S._tag||''} 打到第 ${S.level} 关（${S._lvn||''}），结局「${o.title}」：${o.txt}`;navigator.clipboard?.writeText(t).then(()=>b.textContent='已复制',()=>b.textContent='复制失败')}});
// ===== 🎮 事件里的 10 秒小游戏（切 / 消 / 对准）。done(得分 0–1) =====
function playMG(kind,title,done){
 const wrap=document.createElement('div');wrap.className='mg';wrap.innerHTML=`<div class="mgbox"><div class="mghd"><b>🎮 ${esc(title)}</b><span class="mgt">10.0</span></div><canvas></canvas><div class="mgft">${esc(MG[kind].how)}</div></div>`;document.body.appendChild(wrap);
 const cv=wrap.querySelector('canvas'),ctx=cv.getContext('2d'),tEl=wrap.querySelector('.mgt'),dpr=Math.min(2,window.devicePixelRatio||1);
 const W=Math.max(260,Math.min(420,innerWidth-28)),H=Math.max(300,Math.min(480,innerHeight-170));cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*dpr;cv.height=H*dpr;ctx.scale(dpr,dpr);
 const DUR=10,READY=1.6;if(document.activeElement)document.activeElement.blur();let t=-READY,hits=0,need=1,objs=[],parts=[],pops=[],trail=[],down=false,combo=0,shake=0,fin=false,spawnT=0,last=performance.now(),raf=0;
 const col={slice:'#00f0ff',tap:'#ff2bd6',align:'#3dff9a'}[kind];
 const boom=(x,y,c,n)=>{for(let i=0;i<(n||14);i++){const a=Math.random()*6.28,v=60+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.5+Math.random()*.4,c})}};
 const pop=(x,y,txt,c)=>pops.push({x,y,txt,c:c||'#f9f871',l:.8});
 const hit=(x,y,pts,c)=>{hits+=pts;combo++;boom(x,y,c);pop(x,y,(pts>1?'+'+pts+' ':'')+(combo>=3?'连击 ×'+combo:'漂亮'),pts>1?'#f9f871':c);SFX.coin(Math.min(12,combo));shake=.12};
 // ---- 切：目标从下方抛上来，手指划过就切开 ----
 const G=H*1.7;need=kind==='slice'?13:kind==='tap'?15:5;
 const grid=4,cell=Math.min(W,H-52)/grid,gx=(W-cell*grid)/2,gy=46+(H-52-cell*grid)/2;
 let al={x:0,spd:.65,zone:.5,zw:.2,round:0,res:[],wait:0};
 function newZone(){al.x=0;al.zone=.34+Math.random()*.47;al.zw=.22-al.round*.0125;al.spd=.65}
 if(kind==='align'){
   newZone();
   wrap.querySelector('.mgft').textContent='从左向右扫过绿区时点击或按空格。每轮一次，错过计零分。';
 }
 // 小游戏期间空格只归小游戏，不能穿透到底下的发布按钮
 document.addEventListener('keydown',alignKey,true);
 function alignKey(e){
   if(e.code!=='Space')return;
   e.preventDefault();e.stopImmediatePropagation();
   if(kind==='align'&&!e.repeat&&t>=0&&!fin&&al.wait<=0&&al.round<5)settleAlign(false)
 }
 function spawn(dt){spawnT-=dt;if(spawnT>0)return;
  if(kind==='slice'){spawnT=.5+Math.random()*.25;const x=40+Math.random()*(W-80),h=H*(.55+Math.random()*.3),gold=Math.random()<.18;objs.push({x,y:H+24,vx:(W/2-x)*(.25+Math.random()*.4),vy:-Math.sqrt(2*G*h),r:gold?18:22,gold,rot:Math.random()*6,dead:0})}
  else if(kind==='tap'){spawnT=Math.max(.28,.5-t*.02);const act=objs.filter(o=>!o.dead);if(act.length>=3)return;let k,tries=0;do{k=Math.floor(Math.random()*grid*grid);tries++}while(objs.some(o=>!o.dead&&o.k===k)&&tries<20);objs.push({k,l:1.05+Math.random()*.35,l0:1.2,gold:Math.random()<.15,dead:0})}}
 function segHit(ax,ay,bx,by,o){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let u=((o.x-ax)*dx+(o.y-ay)*dy)/L;u=Math.max(0,Math.min(1,u));const px=ax+u*dx-o.x,py=ay+u*dy-o.y;return px*px+py*py<(o.r+8)*(o.r+8)}
 function pos(e){const b=cv.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
 function onDown(e){e.preventDefault();if(t<0||fin)return;const p=pos(e);down=true;trail=[{...p,l:.25}];
  if(kind==='tap'){const c=Math.floor((p.x-gx)/cell),r=Math.floor((p.y-gy)/cell);if(c>=0&&c<grid&&r>=0&&r<grid){const o=objs.find(o=>!o.dead&&o.k===r*grid+c);if(o){o.dead=1;hit(gx+(c+.5)*cell,gy+(r+.5)*cell,o.gold?2:1,o.gold?'#f9f871':col)}else combo=0}}
  if(kind==='align'&&al.wait<=0&&al.round<5)settleAlign(false)}
 function settleAlign(missed){const d=Math.abs(al.x-al.zone),ok=!missed&&d<=al.zw/2,q=ok?1-d/(al.zw/2):0;al.res.push(ok?(q>.7?1:.8):0);const bx=20+al.x*(W-40);if(ok)hit(bx,H/2,1,q>.7?'#f9f871':col),q>.7&&pop(bx,H/2-30,'完美！','#f9f871');else{combo=0;pop(bx,H/2,missed?'错过了':'偏了','#ff3355');SFX.bad()}al.round++;al.wait=.30;if(al.round<5)newZone()}
 function onMove(e){if(!down||kind!=='slice'||t<0||fin)return;const p=pos(e),q=trail[trail.length-1]||p;trail.push({...p,l:.25});if(trail.length>14)trail.shift();
  objs.forEach(o=>{if(!o.dead&&segHit(q.x,q.y,p.x,p.y,o)){o.dead=1;hit(o.x,o.y,o.gold?2:1,o.gold?'#f9f871':col);objs.push({x:o.x,y:o.y,vx:-120,vy:o.vy*.3,r:o.r,half:-1,rot:o.rot,dead:2,gold:o.gold},{x:o.x,y:o.y,vx:120,vy:o.vy*.3,r:o.r,half:1,rot:o.rot,dead:2,gold:o.gold})}})}
 function onUp(){down=false;if(kind==='slice')combo=0}
 cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);addEventListener('pointerup',onUp);
 function score(){return kind==='align'?al.res.reduce((a,b)=>a+b,0)/5:Math.min(1,hits/need)}
 function finish(){if(fin)return;fin=true;const sc=score();const rate=sc>=.9?'完美！':sc>=.6?'漂亮！':sc>=.3?'还行':'下次加油';(sc>=.6?SFX.combo:SFX.coin)(4);
  setTimeout(()=>{cancelAnimationFrame(raf);document.removeEventListener("visibilitychange",resetClock);removeEventListener('pointerup',onUp);document.removeEventListener('keydown',alignKey,true);wrap.remove();spaceLock=performance.now()+800;done(sc)},1300);fx.rate=rate;fx.sc=sc}
 const fx={};
 // Count elapsed foreground time. Limit only large physics jumps after a stall.
 function resetClock(){last=performance.now()}
 document.addEventListener("visibilitychange",resetClock);
 function frame(now){
  if(document.hidden){raf=requestAnimationFrame(frame);return}
  const elapsed=Math.min(t<0?.1:Infinity,Math.max(0,now-last)/1000);last=Math.max(last,now);
  const prev=t;t+=elapsed;if(Math.abs(t-DUR)<1e-8)t=DUR;
  const dt=Math.min(.5,Math.max(0,t)-Math.max(0,prev));
  if(!fin&&t>=0&&t<DUR){spawn(dt)}
  if(!fin&&(kind==='align'?al.round>=5&&al.wait<=0:t>=DUR))finish();
  tEl.textContent=t<0?'准备':fin?'结束':kind==='align'?Math.min(5,al.round+1)+' / 5':Math.max(0,DUR-t).toFixed(1);
  ctx.save();if(shake>0){shake-=dt;ctx.translate((Math.random()-.5)*6,(Math.random()-.5)*6)}
  ctx.fillStyle='#07060f';ctx.fillRect(-10,-10,W+20,H+20);ctx.strokeStyle='rgba(0,240,255,.08)';ctx.lineWidth=1;for(let x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  if(kind==='slice'){objs.forEach(o=>{o.vy+=G*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.rot+=dt*3});objs=objs.filter(o=>o.y<H+60&&!(o.dead===1));
   objs.forEach(o=>{ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot);ctx.shadowColor=o.gold?'#f9f871':col;ctx.shadowBlur=16;ctx.fillStyle=o.gold?'#f9f871':col;ctx.globalAlpha=o.dead?.6:1;
    if(o.half){ctx.beginPath();ctx.arc(0,0,o.r,o.half>0?-Math.PI/2:Math.PI/2,o.half>0?Math.PI/2:Math.PI*1.5);ctx.fill()}else{ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.lineTo(Math.cos(a)*o.r,Math.sin(a)*o.r)}ctx.closePath();ctx.fill();ctx.fillStyle='#07060f';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.gold?'★':'◆',0,1)}ctx.restore()});
   trail.forEach(p=>p.l-=dt);trail=trail.filter(p=>p.l>0);if(trail.length>1){ctx.strokeStyle='#fff';ctx.shadowColor=col;ctx.shadowBlur=12;ctx.lineCap='round';for(let i=1;i<trail.length;i++){ctx.lineWidth=2+i*.6;ctx.globalAlpha=trail[i].l*4;ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y);ctx.stroke()}ctx.globalAlpha=1;ctx.shadowBlur=0}}
  if(kind==='tap'){for(let r=0;r<grid;r++)for(let c=0;c<grid;c++){ctx.strokeStyle='rgba(255,43,214,.35)';ctx.lineWidth=2;ctx.strokeRect(gx+c*cell+4,gy+r*cell+4,cell-8,cell-8)}
   objs.forEach(o=>{if(o.dead)return;o.l-=dt;if(o.l<=0){o.dead=1;combo=0;return}const c=o.k%grid,r=Math.floor(o.k/grid),x=gx+c*cell,y=gy+r*cell,a=Math.min(1,o.l*3);ctx.shadowColor=o.gold?'#f9f871':col;ctx.shadowBlur=18;ctx.fillStyle=o.gold?'rgba(249,248,113,'+a+')':'rgba(255,43,214,'+a+')';ctx.fillRect(x+10,y+10,cell-20,cell-20);ctx.shadowBlur=0;ctx.fillStyle='#07060f';ctx.font='bold '+Math.round(cell*.35)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.gold?'★':'⚠',x+cell/2,y+cell/2+1)});objs=objs.filter(o=>!o.dead)}
  if(kind==='align'){if(t>=0&&!fin){if(al.wait>0)al.wait=Math.max(0,al.wait-dt);else{al.x=Math.min(1,al.x+al.spd*dt);if(al.x>=1)settleAlign(true)}}
   const by=H/2,bw=W-40;ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(20,by-22,bw,44);ctx.fillStyle='rgba(61,255,154,.35)';ctx.shadowColor=col;ctx.shadowBlur=14;ctx.fillRect(20+(al.zone-al.zw/2)*bw,by-22,al.zw*bw,44);ctx.shadowBlur=0;ctx.fillStyle='rgba(249,248,113,.5)';ctx.fillRect(20+(al.zone-al.zw*.15)*bw,by-22,al.zw*.3*bw,44);
   const cx=20+al.x*bw;ctx.fillStyle='#fff';ctx.shadowColor='#00f0ff';ctx.shadowBlur=16;ctx.fillRect(cx-3,by-34,6,68);ctx.shadowBlur=0;
   for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(W/2-48+i*24,by+70,8,0,6.28);ctx.fillStyle=i<al.res.length?(al.res[i]>=1?'#f9f871':al.res[i]>0?col:'#ff3355'):'rgba(255,255,255,.15)';ctx.fill()}
   ctx.fillStyle='#9a98c8';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('第 '+Math.min(5,al.round+1)+' / 5 次 · 黄色中心 = 完美',W/2,by-50)}
  parts.forEach(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;ctx.globalAlpha=Math.max(0,p.l*2);ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4)});parts=parts.filter(p=>p.l>0);ctx.globalAlpha=1;
  pops.forEach(p=>{p.l-=dt;p.y-=40*dt;ctx.globalAlpha=Math.max(0,p.l*1.5);ctx.fillStyle=p.c;ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillText(p.txt,p.x,p.y)});pops=pops.filter(p=>p.l>0);ctx.globalAlpha=1;
  // 得分条
  const sc=score();ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(12,12,W-24,8);ctx.fillStyle=sc>=.6?'#3dff9a':'#f9f871';ctx.fillRect(12,12,(W-24)*sc,8);ctx.fillStyle='#eef0ff';ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.fillText('得分 '+Math.round(sc*100)+'%',12,36);
  if(t<0){ctx.fillStyle='rgba(7,6,15,.6)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#00f0ff';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText('准备…',W/2,H/2-10);ctx.font='15px sans-serif';ctx.fillStyle='#eef0ff';ctx.fillText(MG[kind].how,W/2,H/2+20,W-20)}
  if(fin){ctx.fillStyle='rgba(7,6,15,.7)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle=fx.sc>=.6?'#3dff9a':'#f9f871';ctx.font='bold 40px sans-serif';ctx.fillText(Math.round(fx.sc*100)+'%',W/2,H/2);ctx.font='bold 22px sans-serif';ctx.fillText(fx.rate,W/2,H/2+36)}
  ctx.restore();raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)}

// ===== 试玩日志：只读取状态、不改动任何规则或随机数（不调用 rnd），可导出 JSON =====
const BUILD_ID=study?'003.2':buildLabel;
const logStore=study?'agi-study-003':slotKey('agi-race-playlog');
const PL={sess:null,
 snap(){if(!S)return null;const st=stats(S);return {money:+S.money.toFixed(2),net:+st.net.toFixed(3),inc:+st.inc.toFixed(3),risk:+S.risk.toFixed(1),p:+S.p.toFixed(2),pend:+(S.pend||0).toFixed(2),power:+st.power.toFixed(1),bal:+st.bal.toFixed(3),b:{...S.b},rv:S.rv.map(r=>+r.p.toFixed(2))}},
 newSess(){this.sess={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),build:BUILD_ID,testSlot,started:new Date().toISOString(),ua:navigator.userAgent,screen:innerWidth+'x'+innerHeight,meta0:{patents:meta.patents,tech:{...meta.tech},chClear:{...meta.chClear}},levels:[]};return this.sess},
 lv:null,t0:0,
 startLevel(r,opt,seed){if(!this.sess)this.newSess();this.t0=performance.now();this.lv={mode:r.mode||'legacy',ch:r.ch||null,level:r.level,dailyKey:r.key||null,founder:r.founder,diff:r.diff,mod:r.mod,mod2:r.mod2||null,perks:[...r.perks],rivals:(r.rivals||[]).map(i=>RIVAL_POOL[i].name),tech:r.mode==='daily'?{}:{...meta.tech},seed,newGameOpt:JSON.parse(JSON.stringify(opt)),events:[],result:null};this.sess.levels.push(this.lv);this.ev('level_start',{snap:this.snap()});this.lastSnap=0},
 ev(type,d){if(!this.lv||!S)return;const e={...(d||{}),type,t:+S.t.toFixed(2),rt:Math.round(performance.now()-this.t0)};this.lv.events.push(e);if(this.lv.events.length>4000)this.lv.events.splice(1,1)},
 tick(){if(!this.lv||!S)return;if(S.t-this.lastSnap>=10){this.lastSnap=S.t;this.ev('snapshot',{snap:this.snap()})}},
 end(extra){if(!this.lv||!S||this.lv.result)return;const o=S.over||{};this.lv.result={why:o.why,ending:o.key,title:o.title,t:+S.t.toFixed(2),rels:S.rels||0,nodes:S.nodes,picks:[...S.picks],incidents:S.incidents||[],crises:S.crises||0,skips:S.skips||0,snap:this.snap(),...(extra||{})};this.ev('level_end',{why:o.why});this.save()},
 save(){if(!this.sess)return;try{const all=JSON.parse(localStorage.getItem(logStore)||'[]').filter(x=>x.id!==this.sess.id);all.push(this.sess);let txt=JSON.stringify(all.slice(-10));while(txt.length>1.5e6&&all.length>1){all.shift();txt=JSON.stringify(all.slice(-10))}localStorage.setItem(logStore,txt)}catch(e){}},
 all(){let a=[];try{a=JSON.parse(localStorage.getItem(logStore)||'[]')}catch(e){}if(this.sess&&!a.find(x=>x.id===this.sess.id))a.push(this.sess);return a},
 summary(a){return a.map(x=>x.started.slice(0,16)+' · '+x.levels.length+' 关 · '+x.levels.map(l=>(l.ch||l.mode)+'L'+l.level+':'+(l.result?l.result.why:'进行中')).join(' ')).join('\n')}};
function exportLog(){PL.save();const a=PL.all(),data={format:'agi-race-playlog/1',build:BUILD_ID,exported:new Date().toISOString(),note:'每关一条 levels[]；events 里 t=游戏秒，rt=真实毫秒。seed+newGameOpt 可在 Node 用 core.js 的 newGame(seed,opt) 复现开局。',sessions:a};const txt=JSON.stringify(data,null,1);
 let ok=false;try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),el=document.createElement('a');el.href=u;el.download='agi-race-playlog-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ok=true}catch(e){}
 return {txt,ok,n:a.reduce((k,x)=>k+x.levels.length,0)}}
let lastLogBack=null;
function logDlg(back){const a=PL.all();lastLogBack=back;dlg(`<h2>📋 试玩日志</h2><p>记录每关的建筑购买、模型发布、卡牌和事件选择、小游戏得分、每 10 游戏秒一次的资源/风险/进度快照，以及胜负。只记录，不影响玩法。本机保留最近 10 次游玩。</p><pre class="logsum">${esc(PL.summary(a))||'还没有记录'}</pre><div class="row"><button class="big" id="logdl">下载 JSON</button><button class="ghost" id="logcp">复制到剪贴板</button><button class="ghost" id="logback">返回</button></div><p class="note" id="logmsg">如果下载没反应（有的内嵌页面会拦截下载），请用“复制到剪贴板”，再粘贴保存成 .json 文件。</p>${slotTools()}`)}
function wipeSave(){
 if(!testSlot)return;
 try{
   const pre=slotKey('agi-race-lb-');
   const keys=[slotKey('agi-race-v3'),slotKey('agi-race-endings'),logStore];
   Object.keys(localStorage).filter(k=>keys.includes(k)||k.startsWith(pre)).forEach(k=>localStorage.removeItem(k));
   location.reload()
 }catch(e){$('logmsg').textContent='无法重置，请检查浏览器存储权限。'}
}
function afterChoose(){if(S.lastRoll){note(S.lastRoll.ok?'<b>🎲 赌赢了！</b>（'+Math.round(S.lastRoll.p*100)+'% 的那一边）':'🎲 没赌中…（另外 '+Math.round((1-S.lastRoll.p)*100)+'%）',S.lastRoll.ok?'combo dbl':'rvt',2600);addLog(S.lastRoll.ok?'赌赢了':'没赌中');S.lastRoll=null}(drainFx()||[]).forEach(comboToast);render()}
function isBoss(L){const r=R();return !!(r&&r.mode==='endless')&&L>LEVELS.length&&(L-LEVELS.length)%5===0}
// Commit the reward with the level transition. Reloads reuse the same choices.
function needsPerk(r){
 return !!r.pendingPerk || (r.mode==='ch'&&r.perks.length<r.level-1&&!r.inLevel)
}
function queuePerk(r,bonus){
 const pool=PERKS.filter(p=>!r.perks.includes(p.id)),ids=[];
 const count=meta.tech.scout&&r.mode!=='daily'?4:3;

 const prev=r.pendingPerk?.level===r.level?r.pendingPerk:null;
 const draw=prev?.bonusRolls||Array.from({length:count},()=>Math.random());
 while(ids.length<count&&pool.length)ids.push(pool.splice(Math.floor(draw[ids.length]*pool.length),1)[0].id);
 r.pendingPerk={bonusRolls:r.bonusPerk?Array.from({length:count},()=>Math.random()):undefined,level:r.level,build:BUILD_ID,seed:prev?.seed??PL.lv?.seed??S.seed,
   bonus,ids,rolls:prev?.rolls||[Math.random(),Math.random()]};
}
function nextLevel(){
 const r=R(),rolls=r.pendingPerk.rolls;
 delete r.pendingPerk;delete r.bonusPerk;r.inLevel=false;
 r.recentMods=[r.mod,...(r.recentMods||[])].slice(0,3);
 r.mod=pickMod(r.level,rolls[0],r.recentMods);
 r.mod2=isBoss(r.level)?pickMod(r.level,rolls[1],[r.mod,...r.recentMods]):null;
 saveMeta();levelIntro()
}
function offerPerk(){
 const r=R();
 if(!r.pendingPerk||r.pendingPerk.level!==r.level){queuePerk(r,false);saveMeta()}
 const {bonus,ids}=r.pendingPerk;
 perkOffer=ids.map(id=>PERKS.find(p=>p.id===id)).filter(p=>p&&!r.perks.includes(p.id));
 if(!perkOffer.length){nextLevel();return}
 dlg(`<h2>${bonus?'霸主奖励：再选一个天赋':'选择一个天赋'}</h2><p>天赋在本轮后面的每一关都生效，本轮结束后清空。</p><div class="opts deck perks4">${perkOffer.map((p,i)=>`<button class="opt scard t3" data-p="${i}" style="--glow:#e0187a;--d:${i}"><span class="in">${pic(PERK_ART[p.id])}<span class="bd"><span class="n">${p.name}</span><span class="x">${sj(p.txt)}</span></span></span></button>`).join('')}</div>`);$('dlg').classList.add('deal')}
function levelIntro(){syncRunLen();const r=R();if(S3){S3.setEnv(r.ch?chOf(r.ch).env:locOf(r.level))}const md=MODS.find(x=>x.id===r.mod),fd=FOUNDERS.find(x=>x.id===r.founder);
 const c=r.ch?chOf(r.ch):null,dd=r.mode==='daily'?dailySetup(r.key):null;
 const mult=c?chMult(c,r.level,dd?dd.gi:undefined):rivalMult(r.level);
 const place=c?`<div class="locb"><span class="k" style="background:#00a3ff">${c.icon} 第 ${c.n} 章 · ${c.name}</span><span class="chr"><b>章节规则</b>：${sj(esc(c.feat))}</span></div>`:(lc=>`<div class="locb"><span class="k" style="background:#00a3ff">选址</span><b>${lc.name}</b><span>${lc.txt}</span></div>`)(LOCS[locOf(r.level)]);
 const tl=r.mode==='daily'?'':techLine();
 dlg(`<p>${r.mode==='daily'?'📅 每日挑战 · '+r.key+' · 今天所有人同一套开局、卡牌和事件':r.mode==='ch'?'第 '+c.n+' 章 · 共 '+CH_RUN+' 关':'无尽模式'} · ${fd.name} · 难度${DIFFS[r.diff]}</p><h2>${r.mode==='daily'?'每日挑战':'第 '+r.level+' 关 · '+lvName(r.level)}</h2>${place}<details class="fold"><summary>对手与速度</summary>${r.rivals?`<p class="who">对手：${r.rivals.map(i=>esc(RIVAL_POOL[i].name)+'（'+RIVAL_POOL[i].city+'）').join('、')}</p>`:''}<p>相对普通首关速度 ${(mult*diffMult(r.diff)*100).toFixed(0)}%。</p></details><div class="opts"><div class="opt rule" style="cursor:default">${pic(MOD_ART[r.mod])}<span class="bd"><span class="k" style="background:#0091ff">本关特殊规则</span><span class="n">${md.name}</span><span class="x">${sj(md.txt)}</span></span></div>${r.mod2&&isBoss(r.level)?(m2=>`<div class="opt" style="cursor:default"><span class="k" style="background:#ff3355">霸主关 · 第二条规则</span><span class="n">${m2.name}</span><span class="x">${sj(m2.txt)}</span></div>`)(MODS.find(x=>x.id===r.mod2)):''}</div>${isBoss(r.level)?'<p class="who"><span class="rv">霸主关：领跑对手速度 +6%，同时生效两条特殊规则。</span>赢下来可以额外多选一个天赋。</p>':''}${r.mode==='daily'?`<div class="hint"><span class="hl">计分</span>公开进度 ×10 ＋ 抢先节点每个 200 ＋ 赢了再 1000 ＋ 越早实现 AGI 越高（比第 10 年早 1 秒 +3）。局外科技在每日挑战里不生效，人人同一条件。今日最佳 <b>${(meta.daily[r.key]||{}).best||0}</b></div>`:''}${r.mode==='daily'?`<div class="perks">${r.perks.map(id=>`<span>${esc(PERKS.find(p=>p.id===id).name)}</span>`).join('')}</div>`:perkHtml()}${tl}<div class="row"><button class="big" id="play">开始</button>${r.mode==='daily'?'<button class="ghost" id="home">返回</button>':''}</div>`)}
function techLine(){const on=TECH.filter(t=>meta.tech[t.id]);return on.length?`<p class="note">局外科技生效中：${on.map(t=>t.name+' '+t.txt(meta.tech[t.id])).join('；')}</p>`:''}
function unlockWhat(u){return [...u.founders.map(id=>'创始人「'+FOUNDERS.find(f=>f.id===id).name+'」'),...u.cards.map(id=>'卡牌「'+CARDS.find(c=>c.id===id).name+'」')].join('、')}
function collHtml(){return `<details class="fold"><summary>${glyph('award')}结局图鉴 · ${ALLEND.filter(k=>meta.seen[k]).length}/${ALLEND.length}　与解锁条件</summary>${collectionBody()}</details>`}
function collectionBody(){const got=ALLEND.filter(k=>meta.seen[k]).length,ms=metaStats(),ug=UNLOCKS.filter(u=>u.test(ms)).length;return `<p class="note" style="margin-top:14px">已解锁结局 ${got}/${ALLEND.length}</p><div class="coll">${[...ALLEND].sort((a,b)=>!!meta.seen[b]-!!meta.seen[a]).map(k=>`<span class="${meta.seen[k]?'got':''}">${meta.seen[k]?ENDNAME[k]:'？？？<small>'+ENDHINT[k]+'</small>'}</span>`).join('')}</div><p class="note" style="margin-top:10px">内容解锁 ${ug}/${UNLOCKS.length}（解锁的是新选择，不是更强的数值）</p><div class="coll ul">${UNLOCKS.map(u=>`<span class="${u.test(ms)?'got':''}">${u.test(ms)?'✓':'🔒'} ${u.txt} → ${unlockWhat(u)}</span>`).join('')}</div>`}
// 结算统一成：一句结果、数据条、一个主按钮；其余收进折叠
const oneLine=t=>(String(t).match(/^.+?(?:\u3002|\uff01|[.!](?=\s|$))/)||[t])[0];
const endBar=a=>`<div class="ebar">${a.map(([k,v,c])=>`<span${c?` class="${c}"`:''}><small>${k}</small><b>${v}</b></span>`).join('')}</div>`;
const endMore=x=>`<details class="fold"><summary>更多</summary>${x||''}<div class="row"><button class="ghost" id="copy">复制战报</button><button class="ghost" id="logb">📋 试玩日志</button></div>${collectionBody()}</details>`;
function showEnd(){if(S._endShown)return;S._endShown=1;
 if(study){
   probe.tick(S);PL.end();paint003();
   dlg('<h2>'+ (S.over.why==='win'?'抢先完成 AGI':'本局结束')+'</h2><p>你在哪一次改变了发布计划？当时看见了什么？请先告诉观察员，再导出日志。</p><div class="row"><button class="big" id="logb">导出试玩日志</button><button class="ghost" id="again003">重新开始</button></div>');return
 }
 try{PL.end(S._daily!=null?{dailyScore:dailyScore(S)}:{})}catch(e){}syncRunLen();const o=S.over,r=R();const ub=UNLOCKS.filter(u=>u.test(metaStats())).map(u=>u.id);meta.seen[o.key]=1;meta.maxRels=Math.max(meta.maxRels||0,S.rels||0);if(S.nodes&&S.nodes.every(x=>x==='me'))meta.allNodes=1;const win=o.why==='win';let btns='',head='';
 const nodes=(S.nodes||[]).filter(x=>x==='me').length;
 if(r.mode==='daily'){const sc=dailyScore(S),dk=r.key,rec=meta.daily[dk]=meta.daily[dk]||{best:0,tries:0};rec.tries++;const isBest=sc.total>rec.best;rec.best=Math.max(rec.best,sc.total);let pg=0;if(!rec.r1){rec.r1=1;pg+=10}if(win&&!rec.r2){rec.r2=1;pg+=25}meta.patents+=pg;
  const ks=Object.keys(meta.daily).sort();ks.slice(0,-30).forEach(k=>delete meta.daily[k]);LB.submit(dk,sc.total,{founder:r.founder,win});meta.run=null;saveMeta();
  dlg(`<p>📅 每日挑战 · ${dk} · 第 ${rec.tries} 次挑战</p><div class="endh ${win?'win':'lose'}">${pic(END_ART[o.key]||'k5')}<h2 class="end-t">${win?o.title:'没能抢先'}</h2></div><p class="eline">${esc(oneLine(o.txt))}</p>${endBar([['得分',sc.total,'hi'],[isBest?'新纪录':'今日最佳',rec.best],['抢先节点',nodes+'/3'],['专利','+'+pg]])}<div class="row cta"><button class="big" id="dailyagain">再挑战一次</button><button class="ghost" id="home">回主菜单</button></div>${endMore(`<ul class="sb"><li>公开进度 ${(sc.prog/10).toFixed(1)}% × 10 = ${sc.prog}</li><li>抢先节点 ${nodes} × 200 = ${sc.nodes}</li><li>实现 AGI ${sc.win}</li><li>速度奖励 ${sc.speed}</li></ul>${dailyHist()}`)}`);return}
 let pg=0;
 if(win){delete r.inLevel;if(S.boss)r.bonusPerk=1;r.level++;if(r.endless)meta.bestEndless=Math.max(meta.bestEndless,r.level-1);else meta.best=Math.max(meta.best,r.level-1);
  const clearCh=r.mode==='ch'&&r.level>CH_RUN;let first=false;if(clearCh){first=!(r.ch in meta.chClear);meta.chClear[r.ch]=Math.max(meta.chClear[r.ch]??-1,r.diff)}
  pg=patentGain({ch:r.mode==='ch'?r.ch:'surface',win:true,nodes,chClear:clearCh,first,diff:r.diff});
  if(clearCh){meta.clears=(meta.clears||0)+1;meta.diffOpen=Math.max(meta.diffOpen,Math.min(DIFFS.length-1,r.diff+1));const c=chOf(r.ch),nx=CHAPTERS[c.n];
   head=`<p class="etip hi">第 ${c.n} 章「${c.name}」通关！${r.diff+1<DIFFS.length?'已解锁难度「'+DIFFS[r.diff+1]+'」。':''}${first&&nx?(nx.ready?' 新章节「'+nx.icon+' '+nx.name+'」已开放！':' 下一章「'+nx.name+'」敬请期待。'):''}</p>`;meta.run=null;btns='<button class="big" id="home">回到章节</button>'}
  else{queuePerk(r,false);btns='<button class="big" id="next">进入下一关</button>'}}
 else{pg=patentGain({ch:r.mode==='ch'?r.ch:'surface',win:false,nodes,diff:r.diff,p:S.p});if(r.endless)meta.bestEndless=Math.max(meta.bestEndless,r.level-1);head=r.endless?`<p class="etip">无尽最高纪录 ${meta.bestEndless} 关</p>`:'';meta.run=null;btns='<button class="big" id="home">回主菜单</button>'
  // 第一次输掉时提示每日挑战（Gemini 12-22 试玩建议；专利数值不变，只给入口）：每天首次挑战 +10、首胜 +25，比输局专利多
  const dk0=dailyKey();if(!meta.dailyTip&&!(meta.daily[dk0]&&meta.daily[dk0].r1)){meta.dailyTip=1;head+=`<p class="etip">💡 每日挑战首次 +10 专利，首胜 +25</p>`;btns+='<button class="ghost" id="dailyb">📅 每日挑战</button>'}}
 meta.patents+=pg;if(meta.run)meta.run.earned=(meta.run.earned||0)+pg;
 saveMeta();const nu=UNLOCKS.filter(u=>u.test(metaStats())&&!ub.includes(u.id));if(nu.length)head+=`<p class="etip ok">🔓 新解锁：${nu.map(unlockWhat).join('、')}</p>`;

 dlg(`<p>${r.mode==='ch'?chOf(r.ch).icon+' 第 '+chOf(r.ch).n+' 章 · ':''}第 ${S.level} 关 · ${S._lvn||lvName(S.level)} · ${o.year} 年 Q${o.q}</p><div class="endh ${win?'win':'lose'}">${pic(END_ART[o.key]||'k5')}<h2 class="end-t">${o.title}</h2></div><p class="eline">${esc(oneLine(o.txt))}</p>${endBar([['你的进度',racePct(S.p)+'%','hi'],['最强对手',racePct(lead(S).p)+'%'],['抢先节点',nodes+'/3'],['专利','+'+pg]])}${head}<div class="row cta">${btns}</div>${endMore(canTech()?'<p class="note">专利够升级科技了，回主菜单打开「科技树」。</p>':'')}`)}
// ===== 排行榜接口（预留）：现在只存本机。接微信云开发或自建服务时，替换 submit / top 的实现即可 =====
const LB={submit(key,score,info){try{const k=slotKey('agi-race-lb-')+key,a=JSON.parse(localStorage.getItem(k)||'[]');a.push({score,t:Date.now(),...info});a.sort((x,y)=>y.score-x.score);localStorage.setItem(k,JSON.stringify(a.slice(0,10)))}catch(e){}return Promise.resolve({rank:null})},
 top(key){try{return Promise.resolve(JSON.parse(localStorage.getItem(slotKey('agi-race-lb-')+key)||'[]'))}catch(e){return Promise.resolve([])}}};
function dailyHist(){const ks=Object.keys(meta.daily).sort().reverse().slice(0,7);return ks.length?`<p class="note">最近的每日最佳：${ks.map(k=>k.slice(5)+' <b>'+meta.daily[k].best+'</b>').join(' · ')}</p>`:''}
function dailyDlg(){const d=dailySetup(dailyKey()),c=chOf(d.ch),fd=FOUNDERS.find(f=>f.id===d.founder),md=MODS.find(m=>m.id===d.mod),rec=meta.daily[d.key]||{best:0,tries:0};
 dlg(`<h2>📅 每日挑战 · ${d.key}</h2><p>今天所有玩家拿到同一套开局：同一个章节、创始人、天赋、特殊规则、对手，卡牌和事件的随机顺序也一样。只打 1 关（约 1.5 分钟），比谁分高。可以反复挑战，记最好成绩。</p><div class="opts"><div class="opt" style="cursor:default"><span class="k" style="background:#00a3ff">章节</span><span class="n">${c.icon} ${c.name}</span><span class="x">${sj(esc(c.feat))}</span></div><div class="opt" style="cursor:default"><span class="k" style="background:#7a4dff">创始人</span><span class="n">${fd.name}</span><span class="x">${sj(fd.txt)}</span></div><div class="opt" style="cursor:default"><span class="k" style="background:#0091ff">特殊规则</span><span class="n">${md.name}</span><span class="x">${sj(md.txt)}</span></div><div class="opt" style="cursor:default"><span class="k" style="background:#e0187a">天赋</span><span class="n">${d.perks.map(id=>PERKS.find(p=>p.id===id).name).join(' + ')}</span><span class="x">${d.perks.map(id=>PERKS.find(p=>p.id===id).txt).join('；')}</span></div></div><p>今日最佳 <b style="color:var(--sun)">${rec.best}</b> · 已挑战 ${rec.tries} 次 · 奖励：每天首次挑战专利 +10，首次获胜再 +25${rec.r2?'（今天已领完）':''}</p>${dailyHist()}<p class="note">联网排行榜还没接（接口已预留），现在显示的是你自己的成绩。</p><div class="row"><button class="big" id="dailygo">开始挑战</button><button class="ghost" id="home">返回</button></div>`)}
function canTech(){return TECH.some(t=>{const c=techCost(t.id,meta.tech[t.id]||0);return c!=null&&c<=meta.patents})}
function buyTech(id){const l=meta.tech[id]||0,c=techCost(id,l);if(c==null||meta.patents<c)return;meta.patents-=c;meta.tech[id]=l+1;saveMeta();if(PL.sess){PL.sess.techBuys=PL.sess.techBuys||[];PL.sess.techBuys.push({id,level:l+1,cost:c,at:new Date().toISOString()});PL.save()}SFX.pick();techDlg()}
function techDlg(){dlg(`<h2>🔬 科技树</h2><p>局外永久成长：每关结束都能拿「专利」（赢得越多、章节越后、难度越高拿得越多，输了按进度给 1–4），在这里换成永久科技。科技在章节和无尽模式里生效；每日挑战不生效。</p><p class="pat">📜 现有专利 <b>${meta.patents}</b></p><div class="opts tech">${TECH.map(t=>{const l=meta.tech[t.id]||0,c=techCost(t.id,l),ok=c!=null&&meta.patents>=c;return `<button class="opt${ok?' key':''}" data-tk="${t.id}"${c==null||!ok?' disabled':''}><span class="chips"><span class="kw">Lv ${l}/${t.max}</span></span><span class="n">${t.name}</span><span class="x">${l?'现在：'+t.txt(l):'还没研究'}${c!=null?'<br>下一级：'+t.txt(l+1):''}</span><span class="pv">${c==null?'已满级':'升级花费 📜 '+c}</span></button>`}).join('')}</div><div class="row"><button class="big" id="techok">返回</button></div>`)}
function helpDlg(from){helpFrom=from;meta.seenHelp=1;saveMeta();const T=(h,b)=>`<div class="gd"><h3>${h}</h3>${b}</div>`;
 dlg(`<h2>玩法说明</h2><p>成就和结局保持神秘，其他规则都在这里。</p>`+
 T('目标','你和三家对手同时研发 AGI。谁的<b>公开进度</b>先到 100% 谁赢这一关。一章 '+CH_RUN+' 关，每关约 1.5 分钟，输一关这一局结束。')+
 T('四种建筑',`<ul><li><b>算力集群</b>：产出算力。维护费最高，还会慢慢推高风险。</li><li><b>数据工厂</b>：产出数据。</li><li><b>研究院</b>：产出人才，还会慢慢降低风险。</li><li><b>产品线</b>：赚钱，每条占用 3 点算力。</li></ul><p><b>研发力</b> = 算力、数据、人才三项的平均值 × <b>均衡度</b> × 各种加成。三项越平均，均衡度越接近 100%；只堆一样，均衡度会掉得很厉害。每建一座研究类建筑，按钮上会飘出它让研发力涨了多少。卡上写“研发力 +20%”，就是真的 +20%。</p>`)+
 T('钱和批量建造',`<p>建筑越建越贵。可以用 ×1 / ×10 / ×50 / →里程碑 / 最大 批量购买。同类建筑数量达到 <b>10、20、30、50、75、100…</b> 时，这类建筑的产出<b>翻倍</b>（里程碑）。</p><p>每秒净收入 = 产品收入 − 维护费。同类建筑每过一个数量里程碑，这类建筑的单座维护费 −15%。「最大」只买到不让每秒净收入变成负数为止，放心点。净收入为负、钱花光后撑不过几秒就会<b>破产出局</b>。金额单位：¥1 = 100 万元。</p>`)+
 T('风险',`<p>风险 0–100。超过 25 开始可能发生事故，超过 50 产品收入下降。每次达到 100 算一次失控。前两次扣除正余额的 25%，进度 −6，风险回到 60。<b>同一关第 3 次失控会被监管叫停，本局结束。</b>研究院、安全路线的卡能压低风险。</p>`)+
 T('🚀 发布模型',`<p>研发力先变成<b>训练量</b>（进度条后面的虚影），按「🚀 发布模型」（或空格键）才会变成公开进度。</p><ul><li><b>发布加成</b>：距上次发布越久，加成越高，约 8 秒攒满 +50%。</li><li><b>对手发布</b>会把你攒的加成<b>砍掉一半</b>。对手的进度条下面有一条蓄力线，进入最后 30% 会闪「即将发布」，它会在这段里的随机时刻发布。</li><li>发布还会带来一笔产品收入（距上次发布越久越多，最多算 60 秒）。</li><li>训练量够实现 AGI 时会自动发布。也可打开「自动发布」，加成蓄满、可抢未领节点或距上次发布约 8 秒（1×）且已有可发布训练量时，会替你发布。仍可手动发布。</li></ul>`)+T('🏁 抢先节点',`<p>公开进度 25%、50%、75% 各有一个节点，谁先到谁拿奖励：</p><ul>${NODES.map(n=>`<li><b>${n.at}% ${n.name}</b>：你先到则${n.txt}。</li>`).join('')}</ul><p>被对手抢到，${NODE_RIVAL}。</p>`)+
 T('年度战略卡',`<p>每过一年（约 20 秒）从 3 张卡里选 1 张，也可以跳过换一笔钱。</p><ul><li><b>T1 / T2 / T3</b>：卡的档次。T1 前两年出现，T2 第 3 年起，T3 第 5 年起，越后面越强。</li><li><b>路线</b>（规模、效率、开源、安全、商业）：卡的流派。同一路线选满 <b>3 张</b>，研发速度再 +10%，可以同时凑几条路线。</li><li><b>关键词</b>：「每年」每年初触发；「建造时」每建一座对应建筑触发；「融资」立即拿一笔钱，金额随公司规模变大；「事件后」每次处理完突发事件触发；「发布时」每次发布模型触发。</li><li><b>规则卡</b>：不是简单加百分比，而是改变玩法，比如对手发布时你也能拿到训练量、发布时打断对手。</li><li>卡上的<b>绿字</b>是选它之后立刻的实际变化。</li><li><b>★ 核心卡</b>：让某一类关键词效果触发两次，和同关键词的卡搭配最强。</li><li>卡上没写主语的效果作用于你，<span class="rv">红字</span>作用于对手。</li></ul>`)+
 T('突发事件','每隔一段时间弹出一个事件。有麻烦，也有<b>好消息</b>；有的选项是<b>赌一把</b>，成功概率直接写在选项上。很多事件改编自真实的 AI 算力产业链，比如磷化铟、HBM、先进封装、液冷、变压器。')+T('章节',`<p>按科技发展的顺序，算力基地从地面走向太空：${CHAPTERS.map(c=>c.icon+' '+c.name).join(' → ')}。通关一章（任意难度）开放下一章，章节越往后对手越快。</p><p>每章有自己的<b>章节规则</b>（比如深海：海水免费散热、建筑更贵、潮汐定时发电）和专属突发事件。目前开放前 2 章，第 3 章起敬请期待。无尽模式沿用老路线：地球 → 北极圈 → 近地轨道 → 月球 → 火星 → 小行星带。</p>`)+
 T('📜 专利和🔬科技树',`<p>每关结束都能拿到<b>专利</b>：过一关 6 + 3×章节序号，每个抢先节点 +2，首次通关一章再 +30 + 10×章节序号（再次通关 +8），难度越高拿得越多（每档 +25%）。输了按本关进度给 1–4（不到 25% 给 1，每多 25% 加 1），抢先节点和难度加成照算。</p><p>专利在主菜单的「科技树」换成<b>永久科技</b>：研发力、开局资金、收入、风险、发布加成、开局建筑、换一批战略卡、天赋 4 选 1。科技在章节和无尽模式里生效。</p>`)+
 T('📅 每日挑战',`<p>每天一套固定开局：所有人同一个章节、创始人、天赋、特殊规则和对手，卡牌、事件的随机顺序也一样。只打 1 关，按成绩排名，可以反复刷分。成绩 = 公开进度 ×10 + 抢先节点每个 200 + 赢了再 1000 + 速度奖励（比第 10 年早 1 秒 +3）。科技不生效。每天首次挑战专利 +10，首次获胜再 +25。</p>`)+
 T('🎮 事件小游戏',`<p>有些突发事件多一个 🎮 选项：10 秒的小操作，效果按得分算（写在选项上，比如“资金 -8 ×（1 − 得分）”）。不想玩就选别的选项。三种玩法，可以先试试：</p><div class="row">${Object.entries(MG).map(([k,m])=>`<button class="ghost" data-mgtry="${k}">试玩「${m.name}」：${m.how}</button>`).join('')}</div>`)+
 T('关卡之间',`<ul><li><b>天赋</b>：每过一关三选一，本轮后面的关卡一直有效。</li><li><b>特殊规则</b>：每关随机一条，会改变这一关的玩法。</li><li><b>对手</b>：每关都比上一关更快。</li><li>天赋只在这一章（这一局）里有效；永久成长靠科技树。</li></ul>`)+
 T('解锁',`<p>完成特定目标会解锁新的创始人和新的规则卡（加进卡池）。解锁的是更多玩法选择，不是更强的数值。进度在开始页底部能看到。</p>`)+T('创始人、难度、无尽',`<p>开局选创始人，每人有不同的加成和代价。难度越高对手越快，通关当前难度解锁下一档。单局通关后可以继续打<b>无尽模式</b>，每 5 关有一个<b>霸主关</b>：同时生效两条规则，赢了能多选一个天赋。</p>`)+
 T('操作','🚀 发布模型（空格键），❚❚ / ▶ 暂停或继续，1× / 2× 调速度，🎨 换园区皮肤，🔊 音效设置，☰ 菜单。弹窗里点「查看局面」可以临时收起弹窗。')+
 `<div class="row"><button class="big" id="helpok">知道了</button></div>`)}
let helpFrom=null;
let training=null,trainingTimer=null;
function lesson(phase=0){
 clearInterval(trainingTimer);
 if(phase===0){
   training=newGame(100134,{level:1,ch:'surface',diff:0});
   training.p=20;
 }
 const s=training;
 const finished=phase===3;
 const heading=['先建一台算力集群','研发正在积累训练量','现在，把模型发布出去','你拿下了第一个节点'][phase];
 const body=['买一台，看看研发力的变化。','斜纹是待发布的训练量。公开进度仍是 20%。','点击发布或按空格，把斜纹变成实线。','选择发布方式，局内可切换。'][phase];
 dlg(`<section class="lesson"><small>新手试玩　/　${finished?'完成':(phase+1)+' · 3'}</small>
 <div class="steps">${['建造','训练','发布'].map((label,i)=>`<span class="${i<phase?'done':i===phase?'now':''}">${glyph(['gpu','eff','play'][i])}${label}</span>`).join('')}</div><h2>${heading}</h2><p>${body}</p>
 <div class="readout"><span>研发力 <b>${phase?'10 → ':''}${fmtP(stats(s).power)}</b></span><span>公开进度 <b>${racePct(s.p)}%</b></span><span>目标 25%</span></div>
 <div class="meter"><span class="pending" id="pendingDemo" style="width:${phase===2?100:s.p*4}%"></span><span style="width:${s.p*4}%"></span></div>
 <div class="caption" id="demoGain">${['练习从 20% 开始，不影响正式存档。','加速演示中…','现在发布：20% → 25%','<b class="result">✓ 多模态模型首发 · 获得 25 秒产品收入</b>'][phase]}</div>
 <div class="row">${['<button class="big" id="trainBuy">建造算力集群</button>','<button class="big" disabled>正在训练…</button>','<button class="big" id="trainRelease">🚀 发布模型</button>','<button class="big" id="trainManual">手动发布</button><button class="ghost" id="trainAuto">自动发布</button>'][phase]}
 ${finished?'':'<button class="ghost" id="trainSkip">跳过教程</button>'}</div>
 ${finished?'<p class="caption">自动：蓄满、可抢节点或约 8 秒发布。也能手动抢发。</p>':''}</section>`);
 $('dlg').scrollTop=0;
 if(phase===2)$('trainRelease').focus();
 if(phase===1){
  let tick=0;
  trainingTimer=setInterval(()=>{
    s.pend=5*(++tick)/24;
    $('pendingDemo').style.width=(s.p+s.pend)*4+'%';
    $('demoGain').textContent='待发布 +'+s.pend.toFixed(1)+' · 公开进度 20%';
    if(tick===24)lesson(2)
  },100)
 }
}
function goHome(on){const h=document.body.classList;if(on===h.contains('home'))return;h.toggle('home',on);if(S3){S3.setDemo(on);layout()}}
function layout(){if(!S3)return;const sc=$('scene3d').getBoundingClientRect(),land=!portrait.matches&&innerWidth>=560;if(document.body.classList.contains('home')){S3.setInset(portrait.matches?70:0,portrait.matches?innerHeight*.42:0,land?Math.min(430,innerWidth*.46):0);return}
 const g=q=>document.querySelector(q).getBoundingClientRect(),top=portrait.matches?g('.stats').bottom-sc.top:land?46:0,bot=land?sc.bottom-g('.stats').top+40:0;S3.setInset(Math.max(0,top),Math.max(0,bot),0)}
addEventListener('resize',()=>requestAnimationFrame(layout));
function moreDlg(){dlg(`<h2>更多</h2><div class="opts"><button class="opt" id="trainStart"><span class="n cardname">${glyph('gpu')}新手试玩</span><span class="x">半分钟学会建造和发布</span></button><button class="opt" id="quickAlign" data-mgtry="align"><span class="n cardname">${glyph('aim')}练习对准</span><span class="x">事件小游戏热身</span></button><button class="opt" id="logb"><span class="n cardname">${glyph('list')}试玩日志</span><span class="x">导出对局记录</span></button><button class="opt" id="aboutb"><span class="n cardname">${glyph('book')}关于与署名</span><span class="x">素材来源和许可</span></button></div><div class="row"><button class="big" id="techok">返回</button></div>`)}
function aboutDlg(){dlg(`<h2>关于与署名</h2><p>《AGI 竞速》中的公司、人物和事件均为虚构。</p><div class="gd"><h3>画面</h3><p>默认场景、建筑和卡牌插画为本作原创，由程序生成。</p></div><div class="gd"><h3>可选园区皮肤</h3><p>Cyberpunk Game Kit、Modular Sci-Fi MegaKit · Quaternius（CC0）<br>Space Station Kit · Kenney（CC0）<br>Space Base Kit · polyfork（CC BY 4.0，creativecommons.org/licenses/by/4.0）</p></div><div class="gd"><h3>技术</h3><p>three.js · MIT License</p></div><div class="row"><button class="big" id="${started?'aboutback':'moreb'}">返回</button></div>`)}
function intro(){if(study)return welcome003();goHome(true);syncRunLen();if(!meta.lessonDone&&!R()){lesson();return}const r=R();
 if(r){dlg(`<h2>AGI 竞速</h2><p style="color:var(--ink)">你有一局进行中：${runTag(r)}，第 ${r.level} 关「${lvName(r.level)}」，${FOUNDERS.find(x=>x.id===r.founder).name}，难度${DIFFS[r.diff]}。</p>${r.mode==='daily'?'':perkHtml()}<div class="row"><button class="big" id="cont">${needsPerk(r)?"继续选择天赋":r.inLevel===false?"进入本关":"从本关开头继续"}</button><button class="ghost" id="help">📖 玩法说明</button><button class="ghost" id="quit">放弃这一局</button></div>${collHtml()}`);return}
 const seg=(on,attr,val,label)=>`<button class="${on?'big':'ghost'}" data-${attr}="${val}">${label}</button>`;const ms=metaStats();
 if(!setup.endless&&!chOpen(setup.ch,ms))setup.ch='surface';
 const d=dailySetup(dailyKey()),dc=chOf(d.ch),drec=meta.daily[d.key]||{best:0,tries:0};
 const chBtn=c=>{const open=chOpen(c.id,ms),cl=meta.chClear[c.id],sel=!setup.endless&&setup.ch===c.id;
  return `<button class="opt chb${sel?' sel':''}" ${open&&c.ready?`data-ch="${c.id}"`:'disabled'}><span class="chips"><span class="kw">第 ${c.n} 章</span>${c.ready===1?'<span class="kw rl">草稿</span>':''}${cl!=null?`<span class="kw ok">✓ 已通关 · ${DIFFS[cl]}</span>`:''}</span><span class="n">${c.icon} ${open||!c.ready?'':'🔒 '}${c.name}</span><span class="x">${!c.ready?'敬请期待':open?esc(c.levels.join(' → ')):'通关「'+CHAPTERS[c.n-2].name+'」解锁'}</span></button>`};
 const cur=setup.endless?null:chOf(setup.ch);
 const founder=FOUNDERS.find(f=>f.id===setup.founder);
 const selector=(icon,label,value,body)=>`<details class="switcher" name="setup"><summary>${icon==='person'?`<img alt="" src="${art(setup.founder)}">`:glyph(icon)}<span>${label}</span><b>${value}</b></summary>${body}</details>`;
 dlg(`<section class="hub"><div class="logo"><h2><i>AGI</i> 竞速</h2><span>抢在所有人之前，点亮通用人工智能</span></div><div class="hubm"><div class="picks">
 ${selector('map','章节',cur?cur.name:'无尽模式',`<div class="opts chs">${CHAPTERS.map(chBtn).join('')}<button class="opt chb" data-ch="endless"><span class="n">∞ 无尽模式</span><span class="x">最高 ${meta.bestEndless} 关</span></button></div>${cur?`<p>${esc(cur.feat)}</p>`:''}`)}
 ${selector('person','创始人',founder.name,`<div class="opts fd">${FOUNDERS.map(f=>{const lk=lockedFounders(ms).includes(f.id);const u=UNLOCKS.find(x=>x.founders.includes(f.id));return lk?`<button class="opt" disabled style="opacity:.5;cursor:default"><span class="n" style="font-size:20px">🔒 ${f.name}</span><span class="x">解锁条件：${u.txt}</span></button>`:`<button class="opt" data-f="${f.id}" style="${setup.founder===f.id?'border-color:var(--cor);box-shadow:0 0 14px rgba(255,43,214,.4)':''}"><img class="fp" alt="" src="${art(f.id)}"><span class="n" style="font-size:20px">${f.name}</span><span class="x">${sj(f.txt)}</span></button>`}).join('')}</div>`)}
 ${selector('level','难度',DIFFS[setup.diff],`<div class="row" style="margin-top:4px">${DIFFS.map((dn,i)=>i<=meta.diffOpen?seg(setup.diff===i,'d',i,dn):`<button class="ghost" disabled style="opacity:.4">🔒 ${dn}</button>`).join('')}</div><p>通关当前难度可解锁下一档。</p>`)}</div>
 <button class="big launch" id="newrun">${glyph('play')}${setup.endless?'开始无尽模式':'开始第 '+cur.n+' 章'}<small>${cur?'3 关 · 约 5 分钟':'挑战最高关数'}</small></button>
 <div class="shortcuts"><button id="dailyb">${glyph('time')}每日挑战<small>${drec.tries?'最佳 '+drec.best:dc.name+' · 首次 +10'}</small></button>
 <button id="techb">${glyph('lab')}科技树<small>${meta.patents} 专利${canTech()?' · 可升级':''}</small></button></div>
 <div class="tools"><button id="help">${glyph('book')}玩法</button><button id="collb">${glyph('award')}图鉴 ${ALLEND.filter(k=>meta.seen[k]).length}/${ALLEND.length}</button><button id="phoneSound">${glyph('sound')}音效</button><button id="moreb">${glyph('list')}更多</button></div></div></section>`);$('dlg').scrollTop=0}
// 正式版和普通对局的事件间隔 ×1.8（约 81–117 游戏秒，原 45–65）。每日挑战和实验 003 不传，保持原排程。
const EV_PACE=1.8;
function start(){rvShowT=-99;lastBuild=-Infinity;deferredChoice=null;syncRunLen();const r=R();if(!r.rivals)r.rivals=pickRivals();r.inLevel=true;saveMeta();let _opt;if(study){_opt=Warning003.options();S=newGame(seed003,_opt)}else if(r.mode==='daily'){const d=dailySetup(r.key);S=dailyGame(d);_opt={daily:d}}else S=newGame(undefined,_opt={evPace:EV_PACE,level:r.level,ch:r.mode==='ch'?r.ch:null,tech:meta.tech,perks:r.perks,founder:r.founder,diff:r.diff,mod:r.mod,mod2:r.mod2,boss:isBoss(r.level),rivals:r.rivals,locked:lockedCards(metaStats())});S.assist=!study&&!!meta.assist;PL.startLevel(r,_opt,S.seed);PL.lv.assistAtStart=S.assist;dispatchUI();if(study)begin003();S._tag=runTag(r);S._lvn=lvName(r.level);if(r.mode==='daily')S._daily=1;log=[];marks={};addLog((r.mode==='daily'?'每日挑战开始':'第 '+r.level+' 关开始')+' · '+MODS.find(x=>x.id===r.mod).name);S3&&S3.reset();started=true;lastRank=0;$('bigfx').innerHTML='';goHome(false);syncEnv();setSpd(1);closeDlg();render();layout();preArt()}
// 开局后空闲时把本局会用到的插画读进缓存，弹窗出现时不闪白
let artDone=false;function preArt(){if(artDone)return;artDone=true;const l=[...CARDS.map(c=>c.id),...EVENTS.map((e,i)=>e.loc&&e.loc!==S.loc?0:'ev-'+ART_EV[i]).filter(Boolean),...['gpu','data','lab','prod'].flatMap(k=>['b-'+k+2,'b-'+k+3])];const go=()=>{l.splice(0,4).forEach(k=>{new Image().src=art(k)});if(l.length)setTimeout(go,220)};setTimeout(go,600)}
const KWN={release:'发布时',year:'每年',build:'建造时',event:'事件后'},KEYN={release:'★发布会之王',year:'★复利效应',build:'★流水线',event:'★话题制造机'};
function fxText(f){const parts=[];if(Math.abs(f.dm)>=.5)parts.push((f.dm>0?'+':'')+fmt(f.dm));if(Math.abs(f.dp)>=.05)parts.push('进度 +'+f.dp.toFixed(1)+'%');if(Math.abs(f.dr)>=.5)parts.push('风险 '+f.dr.toFixed(0));return parts.join(' ')}
function drainFx(){if(!S||!S.fx||!S.fx.length)return null;const out=S.fx.splice(0);return out}
function comboToast(f){const txt=fxText(f);if(!txt)return;const d=document.createElement('div');d.className='toast combo'+(f.n>1?' dbl':'');d.innerHTML=(f.n>1?`<b>${KEYN[f.kind]} ×2</b> `:'')+`「${KWN[f.kind]}」×${f.cnt} 触发：${txt}`;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3200);f.n>1?SFX.combo():SFX.coin(8)}
function moneyPulse(){const m=$('money');m.classList.remove('pulse');void m.offsetWidth;m.classList.add('pulse')}
let lastRun=1;
function setSpd(v){if(deferredChoice)return;if(study&&v>1)v=1;speed=v;if(v)lastRun=v;['sp1','sp2'].forEach((id,i)=>$(id).classList.toggle('on',i+1===v));const p=$('sp0');p.textContent=v?'❚❚':'▶';p.setAttribute('aria-label',v?'暂停':'继续');p.classList.toggle('on',!v)}
$('sp0').addEventListener('click',()=>setSpd(speed?0:lastRun));['sp1','sp2'].forEach((id,i)=>$(id).addEventListener('click',()=>setSpd(i+1)));
function doRelease(){if(!speed||!S||S.over||S.choice||!started)return;const g=release(S);if(!g)return;if(probe)probe.release();handleNews();(drainFx()||[]).forEach(comboToast);if(S.over){render();SFX.win();showEnd();lockDlg();return}relUI();render()}
$('crunch').addEventListener('click',doRelease);
let spaceLock=0;
document.addEventListener('keydown',e=>{if(e.code==='Space'&&performance.now()<spaceLock){spaceLock=Math.max(spaceLock,performance.now()+500);e.preventDefault();return}
 if(e.code==='Space'&&!e.repeat&&!$('ov').classList.contains('on')&&!(e.target.closest&&e.target.closest('button,input'))){e.preventDefault();doRelease()}});
$('mute').addEventListener('click',()=>{if(deferredChoice)return;skinPrev=started&&S&&!S.over&&!S.choice?(speed||1):null;if(skinPrev)setSpd(0);sndDlg()});setMute(muted);
// V0.4.0：默认统一用原创「未来园区」，场景环境仍随选址变化；第三方模型皮肤改为可选，署名在「更多 → 关于与署名」
if(meta.skinAutoV!==2){meta.skinAutoV=2;meta.skin='auto'}
function curLoc(){if(S&&S.loc&&started)return S.loc;const r=R();if(r&&r.ch)return chOf(r.ch).env;if(r)return locOf(r.level||1);return setup.endless?'earth':chOf(setup.ch).env}
function syncEnv(){if(!S3)return;const L=curLoc();S3.setEnv(L);if(meta.skin==='auto'&&S3.getSkin()!=='campus')applySkin('campus',true,1)}
function applySkin(id,quiet,auto){if(!S3)return;if(id==='auto'){meta.skin='auto';saveMeta();syncEnv();if($('ov').classList.contains('on')&&$('dlg').dataset.v==='skin')skinDlg();return}const lb=$('stage');if(id!=='campus'&&!auto)toast('正在加载皮肤「'+S3.SKINS[id].name+'」…',1);
 S3.setSkin(id,ok=>{if(ok){if(!auto)meta.skin=id;saveMeta();if(!quiet)toast('已切换皮肤：'+S3.SKINS[id].name,1)}else toast('皮肤加载失败，已保留当前外观',1);if($('ov').classList.contains('on')&&$('dlg').dataset.v==='skin')skinDlg()})}
let skinPrev=null;
function sndDlg(){ac();$('dlg').dataset.v='snd';
 dlg(`<h2>音效设置</h2><p>游戏里目前一共 ${SFXN.length} 种音效，都是程序合成的。点 ▶ 试听，点开关单独关闭某一种。</p><div class="row"><button class="ghost" data-sall="1">${muted?'🔇 全部已静音（点此打开）':'🔊 音效总开关：开（点此全部静音）'}</button></div><div class="snd">${SFXN.map(([k,n,w])=>`<div class="sr${meta.sfxOff[k]||muted?' off':''}"><button class="ghost sp" data-sp="${k}">▶</button><div class="sn"><b>${n}</b><span>${w}</span></div><button class="ghost st" data-st="${k}">${meta.sfxOff[k]?'关':'开'}</button></div>`).join('')}</div><div class="row"><button class="big" id="skinok">完成</button></div>`)}
function skinDlg(){if(!S3)return;const cur=meta.skin==='auto'?'':S3.getSkin();$('dlg').dataset.v='skin';
 dlg(`<h2>园区皮肤</h2><p>只改变 3D 园区的外观，不影响数值。切换后会立即生效，并记住你的选择。</p><div class="opts"><button class="opt${meta.skin==='auto'?' key':''}" data-skin="auto"><span class="n" style="font-size:20px">未来园区${meta.skin==='auto'?' ✓':''}</span><span class="x">四种建筑逐座扩建、逐级升级，周围环境随章节变化（推荐）</span></button>${Object.entries(S3.SKINS).filter(([id])=>id!=='campus').map(([id,k])=>`<button class="opt${id===cur?' key':''}" data-skin="${id}"><span class="n" style="font-size:20px">${esc(k.name)}${id===cur?' ✓':''}</span><span class="x">${esc(k.credit)}</span></button>`).join('')}</div><p class="note">第三方模型的来源和许可见「更多 → 关于与署名」。</p><div class="row"><button class="big" id="skinok">完成</button></div>`)}
$('skinb').addEventListener('click',()=>{if(!S3||deferredChoice)return;skinPrev=started&&S&&!S.over&&!S.choice?(speed||1):null;if(skinPrev)setSpd(0);skinDlg()});
setTimeout(()=>{if(meta.skin==='auto')syncEnv();else{S3&&S3.setEnv(curLoc());if(meta.skin&&meta.skin!=='campus')applySkin(meta.skin,true)}},300);
$('back').addEventListener('click',()=>{$('back').hidden=true;if(S&&S.choice)showChoice()});
$('menu').addEventListener('click',()=>{if(!started||!S||S.over||S.choice)return;pausedFrom=speed||1;setSpd(0);const r=R();
 const info=portrait.matches?`<section class="phoneOnly">
 <p>${$('date').textContent} · 均衡度 ${Math.round(stats(S).bal*100)}% · 风险 ${riskTier(S)}</p>
 <div class="tags">${$('tags').innerHTML}</div>
 <details class="fold"><summary>建造预估与节点</summary>
 ${Object.keys(BLD).map(k=>'<p>'+BLD[k].name+' · '+$('b-'+k).querySelector('.d').textContent+' · '+$('b-'+k).querySelector('.forecast').textContent+'</p>').join('')}
 ${NODES.map(n=>'<p>'+n.at+'% '+n.name+' · '+n.txt+'</p>').join('')}
 <p>${$('dispatchHint').textContent}</p></details>
 <details class="fold"><summary>本轮规则与天赋</summary>${$('runinfo').innerHTML}</details>
 <details class="fold"><summary>大事记</summary><ol class="log">${$('log').innerHTML}</ol></details>
 <div class="row"><button class="ghost" id="phoneSound">音效</button>${S3?'<button class="ghost" id="phoneSkin">园区皮肤</button>':''}</div>
</section>`:'';
 dlg(`<h2>已暂停</h2><p>${r?runTag(r)+' · 第 '+r.level+' 关「'+lvName(r.level)+'」':''}</p><div class="row"><button class="big" id="resume">继续游戏</button><button class="ghost" id="help">📖 玩法说明</button><button class="ghost" id="logb">📋 导出试玩日志</button><button class="ghost" id="aboutb">关于与署名</button></div>${info}<div class="row"><button class="ghost" id="tomenu">回主菜单（保留本轮，本关重开）</button><button class="ghost" id="quit">放弃本轮</button></div><p class="note">想换章节、每日挑战或无尽模式：放弃这一局后在主菜单选。</p>`)});
function loop(now){
 if(deferredChoice){
   last=now;
   if(deferredChoice!==S||!S.choice||!started)deferredChoice=null;
   else if(now-lastBuild>=500)presentChoice();
   return
 }
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(started&&S&&S.over&&!S._endShown){try{showEnd()}catch(e){console.error(e)}}
 if(study&&probe)paint003();
 if(started&&S&&!S.over&&!S.choice&&speed>0&&(!study||(!document.hidden&&!$('ov').classList.contains('on')))){acc+=dt;
  const m0=S.money;for(let k=0;k<speed;k++)step(S,study?Warning003.dt:dt*GSPD);if(probe){probe.tick(S);paint003()}PL.tick();
  handleNews();const fxs=drainFx();if(fxs)fxs.forEach(comboToast);
  const gained=S.money-m0;if(gained>0){coinAcc+=gained;const st=stats(S);const chunk=Math.max(3,st.inc*1.5);if(coinAcc>=chunk){coinAcc=0;coinStep=Math.min(12,Math.floor(Math.log2(1+st.inc)*2.5));SFX.inc(coinStep);moneyPulse()}}
  if(S.over){render();(S.over.why==='win'?SFX.win:SFX.lose)();showEnd();lockDlg()}else if(S.choice){render();if(!study&&now-lastBuild<500)deferredChoice=S;else presentChoice()}
  else if(acc>.12){acc=0;milestones();render()}
  {const rk=S.risk,pv=S._rw||0;const lv=rk>=85?2:rk>=70?1:0;if(lv>pv&&!S.over){toast(S.crises>=2?'⚠ 再失控将被监管叫停，请降低风险':lv===2?'⚠ 风险 85：马上就要失控了！建研究院或选安全卡压一压':'⚠ 风险 70：到 100 会失控（资金 -25%、进度 -6）',1);SFX.alert()}S._rw=rk<60?0:Math.max(lv,Math.min(pv,lv+1))}
  relUI();
  if(S.lastIncident&&S.lastIncident.t!==lastInc){lastInc=S.lastIncident.t;PL.ev('incident',{name:S.lastIncident.name,risk:+S.risk.toFixed(1)});toast('风险事故：'+S.lastIncident.name+'，'+S.lastIncident.txt,1);SFX.bad();addLog('风险事故：'+S.lastIncident.name);S3&&S3.incident()}}}
if(window.__AGI_DEBUG__)window.__agi={get S(){return S},set S(v){S=v},showChoice,showEnd,render,playMG,R:()=>meta.run,meta:()=>meta};// 仅测试脚本使用
if(!S3)$('stage').textContent='3D 画面加载失败，游戏仍可正常进行';
window.claude?.hot?.snapshot?.(()=>S&&!S.over?{S:JSON.parse(JSON.stringify(S)),log,marks}:{});
function welcome003(){
 document.body.classList.add('study003');
 if(!$('signal003')){
   const bar=document.createElement('div');bar.id='signal003';
   bar.innerHTML='<b>AGI / 003</b><span>发布观察</span>';
   document.body.prepend(bar);
 }
 dlg(`<h2>AGI 竞速 · 发布观察</h2><p>地球表面 · 普通难度 · 单关 · 1×</p>
 <p>建设实验室，点击「发布模型」把训练量变成公开进度。先到 100% 获胜。按自己的节奏玩，遇到选卡或事件时计时暂停。</p>
 <div class="row"><button class="big" id="go003">开始试玩</button><button class="ghost" id="logb">试玩日志</button></div>
 <p class="note">实验存档独立，结果只保存在此浏览器。请勿刷新页面。</p>`)
}
function begin003(){
 PL.lv.experiment={id:'003',arm:study,seed:seed003,target:0,cycle:2,dt:Warning003.dt};
 probe=Warning003.observer(study,(type,d)=>{
   PL.ev(type,{...d,snap:PL.snap()});
   if(type==='window_end')PL.save()
 });
}
function paint003(){
 const el=$('signal003'),seconds=probe.seconds(S);
 const blocked=document.hidden?'hidden':S.choice?S.choice.kind:$('ov').classList.contains('on')?'dialog':!speed?'paused':null;
 if(probe.active&&blocked!==blocked003){
   PL.ev('window_visibility',{blocked});blocked003=blocked
 }
 const label=seconds===null?'发布观察':S.rv[0].name+' · 距发布 '+seconds+' 秒'+(blocked?' · 暂停':'');
 if(el.lastChild.textContent!==label)el.lastChild.textContent=label;
 el.dataset.live=seconds===null?'0':'1';
}
if(study){
 window.addEventListener('pagehide',()=>{if(probe&&!S.over){PL.ev('page_exit',{});PL.save()}});
 document.addEventListener('visibilitychange',()=>{if(probe)paint003()});
}
const boot=d=>{if(d&&d.S){S=d.S;S.level=S.level||1;log=d.log||[];marks=d.marks||{};started=true;render();if(S.choice)showChoice();else closeDlg()}else{S=newGame();render();intro()}setInterval(()=>loop(performance.now()),50)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
