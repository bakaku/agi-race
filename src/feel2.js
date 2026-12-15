const {act,G}=require('./bot.js');let rs=99;const R=()=>(rs=rs*16807%2147483647)/2147483647;
const diff=+process.argv[2]||0,N=+process.env.N||150;
for(let L=1;L<=8;L++){let o={win:0,t:0,b:0,inc:0,why:{},mg:0,cnt:0,maxb:0};
 for(let seed=1;seed<=N;seed++){const s=G.newGame(seed*7+L,{level:L,perks:['p7','p5','p9','p1','p6','p3','p4'].slice(0,L-1),founder:'f0',diff,mod:G.pickMod(L)});
  while(!s.over&&s.t<900){const r=act(s,true,R);if(r==='c')continue;G.step(s,.25)}
  const w=s.over&&s.over.why;o.why[w]=(o.why[w]||0)+1;if(w==='win'){o.win++;o.t+=s.t;o.mg+=s.p-G.lead(s).p}const st=G.stats(s);o.inc+=st.inc;o.b+=s.b.gpu+s.b.data+s.b.lab+s.b.prod;o.maxb+=Math.max(s.b.gpu,s.b.data,s.b.lab,s.b.prod)}
 console.log('L'+L,'胜',(o.win/N*100).toFixed(0)+'%','时长',(o.t/Math.max(1,o.win)/60/1.6).toFixed(1)+'分(真实)','领先',(o.mg/Math.max(1,o.win)).toFixed(0),'末收入/秒',(o.inc/N).toFixed(0),'建筑',(o.b/N).toFixed(0),'单类最多',(o.maxb/N).toFixed(0),JSON.stringify(o.why))}
