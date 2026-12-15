// 新版机器人：会建造、选卡、处理事件、择时发布。用法见 run6.js
const G=require(process.env.CORE||'./core.js');
const PR={a5:8,a7:7,a6:6,a10:3,a8:2,a2:1,a4:1,a9:1,b10:6,k1:5,k4:5,b1:4,b5:3,b7:3,b11:3,b4:2,b6:2,b13:2,b12:1,c4:8,c6:8,c1:5,c7:4,c8:4,c10:4,c11:3,c5:2,c9:2,c12:2,r3:4,r6:4,r7:4,r9:3,r1:3,r4:4,r5:4,r8:3,r10:4,k5:3,r2:5};
// rel: 'smart'（v0.2 起）= 蓄满或这一发能抢下一个节点就发；'legacy' = 旧版“有对手进发布区就发”（实验 001 证明接近连发）；'naive' 每隔 N 秒发一次；'never' 只在够 100 时自动发布
function act(s,smart,R,rel){
 if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards.map(id=>G.CARDS.find(c=>c.id===id));if(smart){const sc=c=>(PR[c.id]||0)+(s.risk>50&&c.tag==='safe'?6:0);i=0;cs.forEach((c,j)=>{if(sc(c)>sc(cs[i]))i=j})}else i=Math.floor(R()*cs.length)}else{const n=G.EVENTS[s.choice.ev].opts.length;i=smart?(s.money>25?0:1):Math.floor(R()*n)}G.choose(s,i);return 'c'}
 rel=rel||(smart?'smart':'naive');
 if(s.pend>0){if(rel==='smart'){const nx=G.NODES.findIndex((n,i)=>s.nodes[i]==null);if(G.relFull(s)||(nx>=0&&s.p+s.pend*G.relBonus(s)>=G.NODES[nx].at))G.release(s)}else if(rel==='legacy'){if(G.relFull(s)||(!s.m.steady&&s.rv.some(G.rivalZone)))G.release(s)}else if(rel==='naive'){if(G.relFull(s))G.release(s)}else if(rel==='lazy'){if(s.hold>=(s._nh||(s._nh=15+R()*30))){G.release(s);s._nh=15+R()*30}}}
 if(s.over)return 0;
 let n=0;for(let it=0;it<40;it++){const st=G.stats(s);let k;
  const PB=35;const pc=G.cost(s,'prod');s.b.prod++;const di=G.stats(s).net-st.net;s.b.prod--;
  const nm=G.nextMs(s.b.prod),cnt=nm?nm-s.b.prod:0;let bulk=false;
  if(cnt>1&&cnt<=25){const bc=G.costN(s,'prod',cnt);const b0=s.b.prod;s.b.prod+=cnt;const dI=G.stats(s).net-st.net;s.b.prod=b0;if(dI>0&&bc/dI<PB*1.3){if(s.money>=bc){G.buyN(s,'prod',cnt);n+=cnt;continue}bulk=true}}
  if(bulk)break;
  if(st.net<st.inc*.35||(di>0&&pc/di<PB))k='prod';else{const v={gpu:st.C,data:st.D*1.25,lab:st.T*5/3};k=Object.keys(v).sort((a,c)=>v[a]-v[c])[0];if(s.risk>55&&k==='gpu')k=st.D*1.25<st.T*5/3?'data':'lab'}
  if(s.money>G.cost(s,k)*1.02&&G.buy(s,k))n++;else break}
 return n}
module.exports={act,G};
