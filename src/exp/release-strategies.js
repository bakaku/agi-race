// 实验 001：发布策略对比（协议见 docs/exp-001-release-protocol.md）。只读规则，不改 core.js。
// 用法：node src/exp/release-strategies.js [S0|S1a|S1b|force]  （默认全部）
const path=require('path');process.chdir(path.join(__dirname,'..'));
const {act,G}=require('../bot2.js');
const STRATS={
 '连发-机器':(s,st)=>true,
 '连发-人手':(s,st)=>{if(s.t-(st.lastTry??-9)>=1){st.lastTry=s.t;return true}return false},
 '等满':(s)=>G.relFull(s),
 '抢点':(s)=>{if(G.relFull(s))return true;const nx=G.NODES.findIndex((n,i)=>s.nodes[i]==null);if(nx<0)return false;return s.p+s.pend*G.relBonus(s)>=G.NODES[nx].at},
 '现行机器人':(s)=>G.relFull(s)||(!s.m.steady&&s.rv.some(G.rivalZone))
};
const RELCARDS=['r9','k5','r5','r8'];
function play(seed,cfg,strat,force){let rs=seed%2147483646+1;const R=()=>(rs=rs*16807%2147483647)/2147483647;
 const s=G.newGame(seed,cfg.opt?Object.assign({variant:process.env.VAR},cfg.opt):{level:cfg.L,ch:cfg.ch,perks:['p7','p5'].slice(0,cfg.L-1),founder:'f0',diff:1,variant:process.env.VAR,mod:cfg.L===1?'calm':G.pickMod(cfg.L,R()),tech:{}});
 if(force){const c=G.CARDS.find(x=>x.id===force);c.f(s);s.picks.push(c.id);s.tags[c.tag]=(s.tags[c.tag]||0)+1}
 const st={},m={tries:0,rels:0,auto:0,cardRels:0,cash:0,trigCash:0,gain:0,tiny:0,tinyCash:0};const fn=STRATS[strat];
 const onNews=()=>{(s.news||[]).forEach(x=>{if(x.type==='rel'){m.rels++;m.cash+=x.cash;m.gain+=x.g;if(x.auto)m.auto++;if((s.trig.release||[]).length)m.cardRels++;if(x.g<.5)m.tiny++}});s.news=[];(s.fx||[]).forEach(f=>{if(f.kind==='release'){m.trigCash+=f.dm;}});s.fx=[]};
 while(!s.over&&s.t<1200){
  if(!s.choice&&fn(s,st)){m.tries++;const before=s.money;G.release(s);}
  onNews();if(s.over)break;
  if(act(s,true,R,'never')==='c'){onNews();continue}
  G.step(s,.25);onNews()}
 return {win:!!(s.over&&s.over.why==='win'),t:s.t,nodes:s.nodes.filter(x=>x==='me').length,picks:s.picks.filter(id=>RELCARDS.includes(id)),...m}}
function agg(rows){const n=rows.length,sum=k=>rows.reduce((a,r)=>a+r[k],0);const relCash=sum('cash')+sum('trigCash');
 return {n,win:(100*rows.filter(r=>r.win).length/n).toFixed(0)+'%',time:(sum('t')/n/3.8).toFixed(0)+'s',nodes:(sum('nodes')/n).toFixed(2),tries:(sum('tries')/n).toFixed(0),rels:(sum('rels')/n).toFixed(0),auto:(sum('auto')/n).toFixed(2),cardRels:(sum('cardRels')/n).toFixed(0),tiny:(sum('tiny')/n).toFixed(0),
  cashPerProg:(relCash/Math.max(1e-9,sum('gain'))).toFixed(2),relCash:(relCash/n).toFixed(0),trigShare:(100*sum('trigCash')/Math.max(1e-9,relCash)).toFixed(0)+'%',
  hasRelCard:(100*rows.filter(r=>r.picks.length).length/n).toFixed(0)+'%'}}
const want=process.argv[2];const out={};
const run=(name,seeds,cfg,force)=>{out[name]={};for(const k of Object.keys(STRATS)){const rows=seeds.map(sd=>play(sd,cfg,k,force));out[name][k]=agg(rows);if(seeds.length===1)out[name][k].picksDetail=rows[0].picks.join(',')||'-'}};
const S1=Array.from({length:200},(_,i)=>100001+i);
if(!want||want==='S0')run('S0 种子2038484493 · 地表第1关',[2038484493],{ch:'surface',L:1});
if(!want||want==='S0A')run('S0A Codex A 局原配置（diff 0、锁卡、对手 [1,4,11]）',[2038484493],{opt:{level:1,ch:'surface',diff:0,founder:'f0',perks:[],mod:'calm',rivals:[1,4,11],locked:['r2','r10','r5','r8','k5'],tech:{}}});
if(!want||want==='S1a')run('S1a 地表第3关 ×200',S1,{ch:'surface',L:3});
if(!want||want==='S1b')run('S1b 深海第2关 ×200',S1,{ch:'sea',L:2});
if(!want||want==='force')for(const c of RELCARDS)run('强制持有 '+c+' · 深海第2关 ×200',S1,{ch:'sea',L:2},c);
const cols=['n','win','time','nodes','tries','rels','auto','cardRels','tiny','relCash','cashPerProg','trigShare','hasRelCard'];
for(const [name,t] of Object.entries(out)){console.log('\n### '+name+'\n| 策略 | '+cols.join(' | ')+' |\n|'+cols.map(()=>'---').join('|')+'|---|');for(const [k,v] of Object.entries(t))console.log('| '+k+' | '+cols.map(c=>v[c]).join(' | ')+' |'+(v.picksDetail?' 抽到发布卡：'+v.picksDetail:''))}
