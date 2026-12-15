const G=require('./core.js');
const PR={a5:8,a7:7,a6:6,a10:3,a8:2,a2:1,a4:1,a9:1,b10:6,k1:5,k4:5,b1:4,b5:3,b7:3,b11:3,b4:2,b6:2,b13:2,b12:1,c4:8,c6:8,c1:5,c7:4,c8:4,c10:4,c11:3,c5:2,c9:2,c12:2};
// smart: picks by PR; econ: target ratio of income vs upkeep
function act(s,smart,R){
 if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id));if(smart){const sc=c=>(PR[c.id]||0)+(s.risk>50&&c.tag==='safe'?6:0);i=0;cs.forEach((c,j)=>{if(sc(c)>sc(cs[i]))i=j})}else i=Math.floor(R()*cs.length)}else i=s.money>25?0:1;G.choose(s,i);return 'c'}
 if(!process.env.NOCRUNCH)G.crunch(s);
 let n=0;for(let it=0;it<40;it++){const st=G.stats(s);let k;
  const PB=+process.env.PB||35;const pc=G.cost(s,'prod');s.b.prod++;const di=G.stats(s).net-st.net;s.b.prod--;
  const nm=G.nextMs(s.b.prod),cnt=nm?nm-s.b.prod:0;let bulk=false;
  if(cnt>1&&cnt<=25){const bc=G.costN(s,'prod',cnt);const b0=s.b.prod;s.b.prod+=cnt;const dI=G.stats(s).net-st.net;s.b.prod=b0;if(dI>0&&bc/dI<PB*1.3){if(s.money>=bc){G.buyN(s,'prod',cnt);n+=cnt;continue}bulk=true}}
  if(bulk)break;
  if(st.net<st.inc*.35||(di>0&&pc/di<PB))k='prod';else{const v={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};k=Object.keys(v).sort((a,c)=>v[a]-v[c])[0];if(s.risk>55&&k==='gpu')k=st.D*1.2<st.T*1.6?'data':'lab'}
  if(s.money>G.cost(s,k)*1.02&&G.buy(s,k))n++;else break}
 return n}
module.exports={act,G};
