const G=require('./core.js');const SMART=process.argv[2]==='smart';const PR={a5:8,a7:7,a6:6,a10:3,a8:2,a2:1,a4:1,a9:1,a1:0,a3:0,b10:6,k1:5,k4:5,b1:4,b5:3,b7:3,b11:3,b4:2,b6:2,b13:2,b12:1,b2:0,b8:0,b9:0,b3:0,k3:-2,k2:-3,c4:8,c6:8,c1:5,c7:4,c8:4,c10:4,c11:3,c5:2,c9:2,c12:2,c3:0,c2:0};
function run(L,perks,f,mod,diff,seed){const s=G.newGame(seed,{level:L,perks,founder:f,mod,diff});
 while(!s.over&&s.t<900){if(s.choice){let i=Math.floor(Math.random()*(s.choice.cards?s.choice.cards.length:2));if(s.choice.kind==='event')i=s.money>25?0:1;
   if(s.choice.kind==='pick'){const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id));if(SMART){const sc=c=>(PR[c.id]||0)+(s.risk>50&&c.tag==='safe'?6:0);i=0;cs.forEach((c,j)=>{if(sc(c)>sc(cs[i]))i=j})}else if(s.risk>50){const j=cs.findIndex(c=>c.tag==='safe');if(j>=0)i=j}}
   G.choose(s,i);continue}
  const st=G.stats(s);if(st.net<.3){G.buy(s,'prod')}else{const v={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};const k=Object.keys(v).sort((a,b)=>v[a]-v[b])[0];if(s.money>G.cost(s,k)+3)G.buy(s,k);if(st.net<2&&s.money>G.cost(s,'prod')*1.5)G.buy(s,'prod')}
  G.step(s,.25)}return s}
const order=['p7','p5','p9','p1','p6','p3','p4','p2','p8','p10'];
for(const f of ['f0','f1','f2','f3','f4'])for(const d of [0,1,2,3]){let reach={},N=+process.env.N||200;
 for(let i=0;i<N;i++){let L=1;while(L<=12){const s=run(L,order.slice(0,L-1),f,G.pickMod(L),d,i*31+L);if(!(s.over&&s.over.why==='win'))break;L++}reach[L>8?'clear':'L'+L]=(reach[L>8?'clear':'L'+L]||0)+1}
 const clear=Object.keys(reach).filter(k=>k==='clear').reduce((a,k)=>a+reach[k],0);
 console.log(f,'diff',d,'通关(过8关)率',(clear/N*100).toFixed(0)+'%',JSON.stringify(reach))}
