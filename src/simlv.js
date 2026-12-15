const G=require('./core.js');
function run(L,perks,seed){const s=G.newGame(seed,{level:L,perks});
 while(!s.over&&s.t<900){if(s.choice){let i=Math.floor(Math.random()*s.choice.cards?.length||0);if(s.choice.kind==='event')i=s.money>25?0:1;
   if(s.choice.kind==='pick'){const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id));if(s.risk>50){const j=cs.findIndex(c=>c.tag==='safe');if(j>=0)i=j}}
   G.choose(s,i);continue}
  const st=G.stats(s);if(st.net<.3){G.buy(s,'prod')}else{const v={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};const k=Object.keys(v).sort((a,b)=>v[a]-v[b])[0];if(s.money>G.cost(s,k)+3)G.buy(s,k);if(st.net<2&&s.money>G.cost(s,'prod')*1.5)G.buy(s,'prod')}
  G.step(s,.25)}return s}
for(let L=1;L<=9;L++){const nP=L-1;const pk=['p7','p5','p9','p1','p6','p3','p4','p2','p8'].slice(0,nP);
 let w=0,ws=0,t=0;for(let i=0;i<400;i++){const s=run(L,pk,i+1);const win=s.over&&s.over.why==='win';if(win)w++;t+=s.t}
 let w0=0;for(let i=0;i<400;i++){const s=run(L,[],i+1);if(s.over&&s.over.why==='win')w0++}
 console.log('L'+L,G.levelName(L),'win(perks)',(w/4).toFixed(0)+'%','win(no perks)',(w0/4).toFixed(0)+'%','avg t',(t/400).toFixed(0))}
