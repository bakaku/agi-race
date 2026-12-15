const G=require('./core.js');
const PR={a5:8,a7:7,a6:6,a10:3,a8:2,a2:1,a4:1,a9:1,b10:6,k1:5,k4:5,b1:4,b5:3,b7:3,b11:3,b4:2,b6:2,b13:2,b12:1,c4:8,c6:8,c1:5,c7:4,c8:4,c10:4,c11:3,c5:2,c9:2,c12:2};
const diff=+process.argv[2]||0;const out={};
for(let L=1;L<=8;L++){let o={n:0,win:0,why:{},t:0,builds:0,idle:0,inc:0,riskMax:0,negT:0,margin:0,evs:0,closeEnd:0};
 for(let seed=1;seed<=200;seed++){const s=G.newGame(seed*7+L,{level:L,perks:['p7','p5','p9','p1','p6','p3','p4'].slice(0,L-1),founder:'f0',diff,mod:G.pickMod(L)});let b=0,idle=0,neg=0,ev=0,rm=0;
  while(!s.over&&s.t<900){if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id));const sc=c=>(PR[c.id]||0)+(s.risk>50&&c.tag==='safe'?6:0);i=0;cs.forEach((c,j)=>{if(sc(c)>sc(cs[i]))i=j})}else{i=s.money>25?0:1;ev++}G.choose(s,i);continue}
   const st=G.stats(s);let did=false;if(st.net<.3){did=G.buy(s,'prod')}else{const v={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};const k=Object.keys(v).sort((a,c)=>v[a]-v[c])[0];if(s.money>G.cost(s,k)+3)did=G.buy(s,k);if(st.net<2&&s.money>G.cost(s,'prod')*1.5)did=G.buy(s,'prod')||did}
   if(did)b++;if(st.net<0)neg+=.25;rm=Math.max(rm,s.risk);G.step(s,.25)}
  o.n++;const w=s.over&&s.over.why;o.why[w]=(o.why[w]||0)+1;if(w==='win'){o.win++;o.t+=s.t;o.margin+=s.p-G.lead(s).p}o.builds+=b;o.negT+=neg;o.riskMax+=rm;o.evs+=ev;if(Math.abs(s.p-G.lead(s).p)<8)o.closeEnd++}
 console.log('L'+L,'胜率',(o.win/o.n*100).toFixed(0)+'%','胜局平均时长',(o.t/Math.max(1,o.win)/60).toFixed(1)+'分','胜局领先',(o.margin/Math.max(1,o.win)).toFixed(0)+'%','建造次数',(o.builds/o.n).toFixed(0),'净收入为负秒数',(o.negT/o.n).toFixed(0),'风险峰值',(o.riskMax/o.n).toFixed(0),'事件数',(o.evs/o.n).toFixed(1),'结局接近(<8%)',(o.closeEnd/o.n*100).toFixed(0)+'%',JSON.stringify(o.why))}
