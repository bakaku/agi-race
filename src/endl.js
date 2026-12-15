const {act,G}=require('./bot.js');let rs=3;const R=()=>(rs=rs*16807%2147483647)/2147483647;
const order=['p7','p5','p9','p1','p6','p3','p4','p2','p8','p10'];const d=+(process.env.D||1);
for(const L of [1,3,5,6,8,10,13,15,20]){let w=0,t=[];const N=120;for(let i=0;i<N;i++){const boss=L>5&&(L-5)%5===0;const m=G.pickMod(L,R());const s=G.newGame(i*5+L,{level:L,perks:order.slice(0,Math.min(10,L-1+(L>10?1:0)+(L>15?1:0))),founder:'f'+(i%5),diff:d,mod:m,mod2:boss?G.pickMod(L,R(),[m]):null,boss});
 while(!s.over&&s.t<900){if(act(s,true,R)==='c')continue;G.step(s,.25)}if(s.over&&s.over.why==='win'){w++;t.push(s.t/60/3.0)}}
 t.sort((a,b)=>a-b);console.log('L'+L+(L>5&&(L-5)%5===0?'霸主':''),'胜',(w/N*100).toFixed(0)+'%','真实时长中位',(t[t.length>>1]||0).toFixed(1)+'分')}
