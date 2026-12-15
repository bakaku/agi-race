const {act,G}=require('./bot.js');let rs=7;const R=()=>(rs=rs*16807%2147483647)/2147483647;
const N=+process.env.N||60,smart=process.argv[2]!=='rand';const order=['p7','p5','p9','p1','p6','p3','p4','p2','p8','p10'];
for(let d=+(process.env.D||0);d<=+(process.env.D2||4);d++){let clear=0,lv=[0,0,0,0,0,0,0,0,0];for(let i=0;i<N;i++){const f='f'+(i%5);let L=1;
 for(;L<=8;L++){const s=G.newGame(i*31+L*7+d,{level:L,perks:order.slice(0,L-1),founder:f,diff:d,mod:G.pickMod(L,R())});while(!s.over&&s.t<900){if(act(s,smart,R)==='c')continue;G.step(s,.25)}if(!(s.over&&s.over.why==='win'))break}
 lv[L-1]++;if(L>8)clear++}
 console.log(G.DIFFS?G.DIFFS[d]:d,'通关',(clear/N*100).toFixed(0)+'%','止步',lv.slice(0,8).join('/'))}
