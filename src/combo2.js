const G=require('./core.js');
const W={bal:{gpu:1,data:1.2,lab:1.6},gpu:{gpu:.5,data:1.2,lab:1.6},data:{gpu:1,data:.6,lab:1.6},lab:{gpu:1,data:1.2,lab:.8}};
const C={
 '均衡+随机':['bal',[]],
 '均衡+纯数值':['bal',['b1','b2','b4','b5','c2','c4','c8','c10']],
 '算力专精':['gpu',['a1','b1','b3','c1','c3','b4','b8']],
 '数据专精':['data',['a3','a4','b5','b6','c7']],
 '人才专精':['lab',['a6','b6','k2','c11','a5']],
 '算力专精(不配卡)':['gpu',[]],
 '人才专精(不配卡)':['lab',[]],
};
let rs=777;const r=()=>(rs=rs*16807%2147483647)/2147483647;
function play(L,w,pri,seed){const s=G.newGame(seed,{level:L,mod:'calm'});
 while(!s.over&&s.t<900){if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards;i=-1;for(const p of pri){const j=cs.indexOf(p);if(j>=0){i=j;break}}if(i<0)i=Math.floor(r()*cs.length)}else i=s.money>25?0:1;G.choose(s,i);continue}
  const st=G.stats(s);if(st.net<.3||(st.net<4&&s.money>G.cost(s,'prod')*1.3))G.buy(s,'prod');else{const v={gpu:st.C*w.gpu,data:st.D*w.data,lab:st.T*w.lab};let k=Object.keys(v).sort((a,b)=>v[a]-v[b])[0];if(s.risk>55&&k==='gpu')k=st.D*w.data<st.T*w.lab?'data':'lab';if(s.money>G.cost(s,k)+3)G.buy(s,k)}G.step(s,.25)}
 return s.over&&s.over.why==='win'}
const N=+process.argv[2]||400;for(const L of [3,5]){const row=[];for(const k in C){let n=0;for(let i=0;i<N;i++)n+=play(L,W[C[k][0]],C[k][1],i+1)?1:0;row.push(k+' '+(n/N*100).toFixed(0)+'%')}console.log('L'+L,row.join(' | '))}
