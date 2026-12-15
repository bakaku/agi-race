const {act,G}=require('./bot.js');
const N=+process.env.N||400,d=+(process.env.D||2),Ls=[3,5,7],order=['p7','p5','p9','p1','p6','p3','p4'];
function run(force,i){let rs=i*7919+1;const R=()=>(rs=rs*16807%2147483647)/2147483647;const L=Ls[i%3];
 const s=G.newGame(i*17+L,{level:L,perks:order.slice(0,L-1),founder:'f'+(i%5),diff:d,mod:G.pickMod(L,R())});
 while(!s.over&&s.t<900){if(s.choice&&s.choice.kind==='pick'&&force){const j=s.choice.cards.indexOf(force);if(j>=0){G.choose(s,j);continue}}if(act(s,false,R)==='c')continue;G.step(s,.25)}
 return s.over&&s.over.why==='win'?1:0}
let b=0;for(let i=0;i<N;i++)b+=run(null,i);b/=N;console.log('base',(b*100).toFixed(1));
const out=G.CARDS.map(c=>{let w=0;for(let i=0;i<N;i++)w+=run(c.id,i);return [c.tier,c.name,((w/N-b)*100).toFixed(0)]});
out.sort((a,c)=>c[2]-a[2]);console.log(out.map(o=>'T'+o[0]+o[1]+(o[2]>0?'+':'')+o[2]).join(' '))
