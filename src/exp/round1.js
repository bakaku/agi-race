// Supplementary experiments. Keep release-strategies.js unchanged.
const {G,act}=require('../bot2');
const [A,B]=[require('../../playtests/2026-12-15-codex-A-surface1.json').sessions[0].levels[0],
 require('../../playtests/2026-12-15-codex-AB-session.json').sessions[0].levels[1]];
const cards=['r9','k5','r5','r8'];
function play(seed,opt,strategy,card){
 const s=G.newGame(seed,opt);
 if(card){const c=G.CARDS.find(c=>c.id===card);c.f(s);s.picks.push(card);s.tags[c.tag]=1}
 let tries=0;
 while(!s.over&&s.t<1200){
  if(!s.choice){
   const next=G.NODES.find((n,i)=>s.nodes[i]==null);
   if(strategy==='spam'||G.relFull(s)||(strategy==='node'&&next&&s.p+s.pend*G.relBonus(s)>=next.at)){
    tries++;G.release(s)
   }
  }
  if(s.over)break;
  if(act(s,true,null,'never')!=='c')G.step(s,.25);
  s.news=[];s.fx=[];
 }
 return [+(s.over?.why==='win'),s.nodes.filter(x=>x==='me').length,s.t,tries]
}
function batch(label,options,seeds,strategies,card){
 for(const st of strategies){
  const rows=seeds.map(seed=>play(seed,options,st,card));
  const avg=i=>(rows.reduce((n,r)=>n+r[i],0)/rows.length).toFixed(3);
  console.log('|',label,'|',st,'|',rows.length,'|',avg(0),'|',avg(1),'|',avg(2),'|')
 }
}
console.log('| 配置 | 策略 | n | 胜率 | 节点 | t |\n|---|---|---|---|---|---|');
const seeds=Array.from({length:200},(_,i)=>100001+i);
batch('A 原开局',A.newGameOpt,[A.seed],['spam','full','node']);
for(const experiment of [null,'node'])batch(experiment?'同节点':'砍半',{...A.newGameOpt,diff:1,experiment},seeds,['full','node']);
const opts={...B.newGameOpt,ch:'sea',diff:1,mod:'calm',locked:cards};
for(const id of [null,...cards])batch(id||'无发布卡',opts,seeds,['spam','full','node'],id);
