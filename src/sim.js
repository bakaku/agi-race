const G=require('./core.js');
function bot(s,style){
  // style: 'idle' does nothing, 'greedy' balanced buyer
  if(style==='idle')return;
  const st=G.stats(s);
  const keys=['gpu','data','lab','prod'];
  // keep positive net
  if(st.net<0.3){ if(G.cost(s,'prod')<=s.money) G.buy(s,'prod'); return;}
  // buy bottleneck among C,D,T by marginal
  const vals={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};
  let k=Object.keys(vals).sort((a,b)=>vals[a]-vals[b])[0];
  if(style==='smart' && s.money>G.cost(s,k)) G.buy(s,k);
  else if(style==='greedy' && s.money>G.cost(s,k)+3) G.buy(s,k);
  if(st.net<2 && s.money>G.cost(s,'prod')*1.5)G.buy(s,'prod');
}
function run(style,seed){
  const s=G.newGame(seed);
  while(!s.over && s.t<900){
    if(s.choice){
      let i=0;
      if(s.choice.kind==='pick'){ i=Math.floor(Math.random()*3);
        if(style!=='idle'){ // prefer safety when risk high
          const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id)); if(s.risk>50){const j=cs.findIndex(c=>c.tag==='safe');if(j>=0)i=j}}
      } else i= style==='idle'?1:(s.money>25?0:1);
      G.choose(s,i);continue;
    }
    bot(s,style); G.step(s,0.25);
  }
  return s;
}
for(const style of ['idle','greedy','smart']){
  const R={};let ts=[];
  for(let i=0;i<500;i++){const s=run(style,i+1);const k=s.over?s.over.key:'timeout';R[k]=(R[k]||0)+1;ts.push(s.t)}
  ts.sort((a,b)=>a-b);
  console.log(style,JSON.stringify(R),'median t',ts[250].toFixed(0));
}
