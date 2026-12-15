const {act,G}=require('./bot.js');
const N=+process.env.N||200,LV=+(process.env.LV||5),smart=process.argv[2]!=='rand';const order=['p7','p5','p9','p1','p6','p3','p4'];
const out=[];for(let d=+(process.env.D||0);d<=+(process.env.D2||4);d++){let rs=7+d;const R=()=>(rs=rs*16807%2147483647)/2147483647;let clear=0,lv=Array(LV).fill(0),crises=0;
 for(let i=0;i<N;i++){const f='f'+(i%5);let L=1;
 for(;L<=LV;L++){const s=G.newGame(i*31+L*7+d,{level:L,perks:order.slice(0,L-1),founder:f,diff:d,mod:G.pickMod(L,R())});while(!s.over&&s.t<900){if(act(s,smart,R)==='c')continue;G.step(s,.25)}crises+=s.crises||0;if(!(s.over&&s.over.why==='win'))break}
 if(L>LV)clear++;else lv[L-1]++}
 out.push(G.DIFFS[d]+' '+(clear/N*100).toFixed(0)+'%')}
console.log((smart?'聪明':'随机')+' RS='+(process.env.RS||'.07')+' :: '+out.join(' | '))
