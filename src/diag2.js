const {act,G}=require('./bot.js');let rs=5;const R=()=>(rs=rs*16807%2147483647)/2147483647;
const N=+process.env.N||600,order=['p7','p5','p9','p1','p6','p3','p4'],d=+process.argv[2]||1;
let cards={},cardW={},why={},wins=0,ev={};
for(let i=0;i<N;i++){const L=3+(i%6);const s=G.newGame(i*17+L,{level:L,perks:order.slice(0,L-1),founder:'f'+(i%5),diff:d,mod:G.pickMod(L,R())});
 while(!s.over&&s.t<900){if(act(s,false,R)==='c')continue;G.step(s,.25)}
 const w=s.over?s.over.why:'timeout';why[w]=(why[w]||0)+1;if(w==='win')wins++;
 s.picks.forEach(c=>{cards[c]=(cards[c]||0)+1;if(w==='win')cardW[c]=(cardW[c]||0)+1})}
const base=wins/N;console.log('随机选卡 L3-8 难度',d,'胜率',(base*100).toFixed(0)+'%',JSON.stringify(why));
const arr=Object.keys(cards).filter(c=>cards[c]>=25).map(c=>[c,G.CARDS.find(x=>x.id===c).name,cards[c],((cardW[c]||0)/cards[c]*100-base*100).toFixed(0)]).sort((a,b)=>a[3]-b[3]);
console.log('最拖后腿:',arr.slice(0,8).map(a=>a[1]+a[3]).join(' '));console.log('最强:',arr.slice(-8).map(a=>a[1]+'+'+a[3]).join(' '))
