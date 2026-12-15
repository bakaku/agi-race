const G=require('./core.js');
const STRATS={
 balanced:{gpu:1,data:1.2,lab:1.6,econ:2},
 gpuHeavy:{gpu:.4,data:1.2,lab:1.6,econ:2},
 dataHeavy:{gpu:1,data:.5,lab:1.6,econ:2},
 labHeavy:{gpu:1,data:1.2,lab:.6,econ:2},
 econ4:{gpu:1,data:1.2,lab:1.6,econ:4},econ7:{gpu:1,data:1.2,lab:1.6,econ:7},econ12:{gpu:1,data:1.2,lab:1.6,econ:12},econ20:{gpu:1,data:1.2,lab:1.6,econ:20},
};
function play(L,strat,force,seed,mod){const W=STRATS[strat];const s=G.newGame(seed,{level:L,mod});
 while(!s.over&&s.t<900){
  if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards;i=force?cs.indexOf(force):-2;if(i<0)i=Math.floor(G_r()*cs.length)}else i=s.money>25?0:1;G.choose(s,i);continue}
  const st=G.stats(s);
  if(st.net<.3||(st.net<W.econ&&s.money>G.cost(s,'prod')*1.3))G.buy(s,'prod');
  else{const v={gpu:st.C*W.gpu,data:st.D*W.data,lab:st.T*W.lab};const k=Object.keys(v).sort((a,b)=>v[a]-v[b])[0];
   // risk control: if risk high, avoid gpu
   let kk=k;if(s.risk>55&&kk==='gpu')kk=st.D*W.data<st.T*W.lab?'data':'lab';
   if(s.money>G.cost(s,kk)+3)G.buy(s,kk)}
  G.step(s,.25)}
 DUR.push([s.t,s.over?s.over.why:'none']);return s.over&&s.over.why==='win'}
const DUR=[];
let rs=12345;const G_r=()=>(rs=rs*16807%2147483647)/2147483647;
const N=+process.argv[3]||300;const mode=process.argv[2]||'strat';
if(mode==='strat'){for(const L of [1,3,5]){const row=[];for(const k in STRATS){let w=0;for(let i=0;i<N;i++)w+=play(L,k,null,i+1,G.pickMod(L,G_r()))?1:0;row.push(k+' '+(w/N*100).toFixed(0)+'%')}console.log('L'+L,row.join(' | '))}
 const w=DUR.filter(d=>d[1]==='win').map(d=>d[0]).sort((a,b)=>a-b);const R={};DUR.forEach(d=>R[d[1]]=(R[d[1]]||0)+1);console.log('win median t',w[w.length>>1].toFixed(0),JSON.stringify(R))}
else{const L=+process.argv[4]||3;let base=0;for(let i=0;i<N;i++)base+=play(L,'balanced',null,i+1,'calm')?1:0;base/=N;console.log('base',(base*100).toFixed(0));
 const out=[];for(const c of G.CARDS){let w=0;for(let i=0;i<N;i++)w+=play(L,'balanced',c.id,i+1,'calm')?1:0;out.push([c.tier,c.id,c.name,((w/N-base)*100).toFixed(0)])}
 out.sort((a,b)=>a[0]-b[0]||b[3]-a[3]);out.forEach(o=>console.log('T'+o[0],o[2],o[3]>0?'+'+o[3]:o[3]))}
