const {act,G}=require('./bot2.js');
const N=80;function run(force){let w=0;for(let i=0;i<N;i++){let rs=i+3;const R=()=>(rs=rs*16807%2147483647)/2147483647;const s=G.newGame(i*31+7,{level:3,perks:['p7','p5'],founder:'f0',diff:2,mod:'calm'});
 while(!s.over&&s.t<1200){if(s.choice&&s.choice.kind==='pick'&&force){const j=s.choice.cards.indexOf(force);if(j<0&&!s.picks.includes(force)&&G.tierWeights(Math.max(1,Math.round(s.t/60)))[G.CARDS.find(c=>c.id===force).tier-1]>0){s.choice.cards[0]=force;}const k=s.choice.cards.indexOf(force);if(k>=0){G.choose(s,k);continue}}
  if(act(s,false,R,'naive')==='c')continue;G.step(s,.25)}if(s.over&&s.over.why==='win')w++}return w/N}
const base=run(null);const out=[];for(const c of G.CARDS){out.push([c.id,c.name,((run(c.id)-base)*100).toFixed(0)])}
out.sort((a,b)=>b[2]-a[2]);console.log('base',(base*100).toFixed(0)+'%');console.log(out.map(x=>x.join(' ')).join('\n'))
