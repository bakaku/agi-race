// 章节模拟：node chsim.js ；环境变量 N（局数）、D（难度，默认 1 普通）、CH（只跑某章，如 sea）
// 输出：每章 × 科技档位 的整章通关率、各关胜率、关卡时长中位（按 GSPD 3.5 换算实秒）、平均专利收入
const {act,G}=require('./bot2.js');
const N=+process.env.N||120,D=+(process.env.D||1),GSPD=+(process.env.GSPD||3.5);const order=['p7','p5','p9','p1','p6'];
const TP={无:{},中:{prog:2,cash:2,inc:2,safe:1,rel:1,campus:1},高:{prog:4,cash:4,inc:4,safe:2,rel:2,campus:2,reroll:1},满:Object.fromEntries(G.TECH.map(t=>[t.id,t.max]))};
const chs=G.CHAPTERS.filter(c=>c.ready&&(!process.env.CH||c.id===process.env.CH));
for(const ch of chs){const row=[];for(const [tn,tl] of Object.entries(TP)){let rs=11;const R=()=>(rs=rs*16807%2147483647)/2147483647;let clear=0,lw=[0,0,0],tt=[],pat=0;
 for(let i=0;i<N;i++){const f='f'+(i%6);let L=1;
  for(;L<=G.CH_RUN;L++){const s=G.newGame(i*31+L*7+D+ch.n*101,{level:L,ch:ch.id,perks:order.slice(0,L-1),founder:f,diff:D,mod:G.pickMod(L,R()),tech:tl});
   while(!s.over&&s.t<1200){if(act(s,true,R)==='c'){if(s.choice&&s.choice.kind==='pick'&&s.rerolls>0&&R()<.3)G.reroll(s);continue}G.step(s,.25)}
   tt.push(s.t/GSPD);const win=s.over&&s.over.why==='win';pat+=G.patentGain({ch:ch.id,win,p:s.p,nodes:s.nodes.filter(x=>x==='me').length,chClear:win&&L===G.CH_RUN,first:false,diff:D});if(!win)break;lw[L-1]++}
  if(L>G.CH_RUN)clear++}
 tt.sort((a,b)=>a-b);row.push(`${tn}科技 ${(clear/N*100).toFixed(0)}%（关胜 ${lw.map(x=>x).join('/')}，${tt[tt.length>>1].toFixed(0)}s，专利 ${(pat/N).toFixed(0)}）`)}
 console.log(ch.icon+ch.name+' :: '+row.join(' | '))}
