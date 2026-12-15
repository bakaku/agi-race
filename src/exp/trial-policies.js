// 实验 002：可逆接单（v0.2）的策略穷举。推翻条件：最优策略在 >80% 种子里是“永远接单”，则放弃此方案。
// 用法：node src/exp/trial-policies.js ；环境变量 N、CH、L
const path=require('path');process.chdir(path.join(__dirname,'..'));
const {act,G}=require('../bot2.js');
const N=+process.env.N||200,CH=process.env.CH||'sea',L=+process.env.L||2;
const POL={
 '永远接单':s=>0,
 '研发优先(净收入≥0)':s=>{const Gm=Math.floor(s.b.prod/G.TRIAL_GROUP);let best=0,bp=-1;for(let n=0;n<=Gm;n++){const a=G.trialPreview(s,n);if(a.net>=0&&a.power>bp){bp=a.power;best=n}}return best},
 '研发优先(净收入≥收入30%)':s=>{const Gm=Math.floor(s.b.prod/G.TRIAL_GROUP);let best=0,bp=-1;for(let n=0;n<=Gm;n++){const a=G.trialPreview(s,n);if(a.net>=a.inc*.3&&a.power>bp){bp=a.power;best=n}}return best},
 '算力瓶颈时切1组':s=>{const st=G.stats(s);return (st.C<st.D*1.25&&st.C<st.T*5/3&&G.trialPreview(s,(s.trial||0)+1).net>0)?(s.trial||0)+1:Math.max(0,(s.trial||0)-(st.net<0?1:0))},
 '全部试用(净收入≥0)':s=>{const Gm=Math.floor(s.b.prod/G.TRIAL_GROUP);for(let n=Gm;n>=0;n--)if(G.trialPreview(s,n).net>=0)return n;return 0}
};
function play(seed,pol){let rs=seed%2147483646+1;const R=()=>(rs=rs*16807%2147483647)/2147483647;
 const s=G.newGame(seed,{level:L,ch:CH,perks:['p7','p5'].slice(0,L-1),founder:'f0',diff:1,mod:L===1?'calm':G.pickMod(L,R()),tech:{}});const f=POL[pol];let lastY=-1;
 while(!s.over&&s.t<1200){if(act(s,true,R)==='c')continue;if(!G.trialLocked(s)){const want=f(s);if(want!==(s.trial||0))G.setTrial(s,want)}G.step(s,.25)}
 return {win:!!(s.over&&s.over.why==='win'),sw:s.trialSw||0,maxProd:s.b.prod,t:s.t}}
const seeds=Array.from({length:N},(_,i)=>100001+i);const res={};
for(const k of Object.keys(POL))res[k]=seeds.map(sd=>play(sd,k));
console.log(`### ${CH} 第 ${L} 关 ×${N}（普通、无科技、bot2 抢点发布）\n| 策略 | 胜率 | 每关切换 | 用时 |\n|---|---|---|---|`);
for(const [k,r] of Object.entries(res))console.log(`| ${k} | ${(100*r.filter(x=>x.win).length/N).toFixed(0)}% | ${(r.reduce((a,x)=>a+x.sw,0)/N).toFixed(2)} | ${(r.reduce((a,x)=>a+x.t,0)/N/3.8).toFixed(0)}s |`);
// 每个种子的“最好策略”是不是永远接单（只要永远接单赢了，就算它不劣）
let alwaysBest=0;seeds.forEach((sd,i)=>{const w0=res['永远接单'][i].win;const any=Object.keys(POL).some(k=>res[k][i].win);if(w0||!any)alwaysBest++});
console.log(`\n“永远接单”不劣于其他策略的种子比例：${(100*alwaysBest/N).toFixed(0)}%（> 80% 则推翻“先做可逆接单”）`);
console.log(`产品线达到 10 条（能切换）的关卡比例：${(100*res['永远接单'].filter(x=>x.maxProd>=10).length/N).toFixed(0)}%`);
