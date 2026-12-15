// 整轮模拟：node run6.js [smart|rand] ；环境变量 N（局数）、REL（发布策略）
const {act,G}=require('./bot2.js');
const N=+process.env.N||200,LV=5,smart=process.argv[2]!=='rand';const order=['p7','p5','p9','p1','p6','p3','p4'];
const out=[];let tl=[],sw=0,cnt=0;for(let d=+(process.env.D||0);d<=+(process.env.D2||4);d++){let rs=7+d;const R=()=>(rs=rs*16807%2147483647)/2147483647;let clear=0;
 for(let i=0;i<N;i++){const f='f'+(i%6);let L=1;
 for(;L<=LV;L++){const s=G.newGame(i*31+L*7+d,{level:L,perks:order.slice(0,L-1),founder:f,diff:d,mod:G.pickMod(L,R())});let pa=null;
  while(!s.over&&s.t<1200){if(act(s,smart,R,process.env.REL)==='c')continue;G.step(s,.25);const a=s.p>=G.lead(s).p;if(pa!==null&&a!==pa)sw++;pa=a}
  tl.push(s.t/3);cnt++;if(!(s.over&&s.over.why==='win'))break}
 if(L>LV)clear++}
 out.push(G.DIFFS[d]+' '+(clear/N*100).toFixed(0)+'%')}
tl.sort((a,b)=>a-b);
console.log((smart?'聪明':'随机')+' :: '+out.join(' | ')+` ｜ 关卡时长中位 ${tl[tl.length>>1].toFixed(0)} 实秒，领先易主/关 ${(sw/cnt).toFixed(1)}`)
