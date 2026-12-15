const G=require('./core.js');
const COMBOS={
 '无（随机）':[],
 '建造流':['k2','a4','a10','a6','b3'],
 '每年流':['k1','a2','a5','a7','b11','c9'],
 '融资流':['k3','b13','a9','b12','c12'],
 '事件流':['k4','b9'],
 '纯数值':['b1','b2','b4','b5','c2','c4','c8','c10'],
};
let rs=777;const r=()=>(rs=rs*16807%2147483647)/2147483647;
function play(L,pri,seed){const s=G.newGame(seed,{level:L,mod:'calm'});
 while(!s.over&&s.t<900){if(s.choice){let i;if(s.choice.kind==='pick'){const cs=s.choice.cards;i=-1;for(const p of pri){const j=cs.indexOf(p);if(j>=0){i=j;break}}if(i<0)i=Math.floor(r()*cs.length)}else i=s.money>25?0:1;G.choose(s,i);continue}
  const st=G.stats(s);if(st.net<.3||(st.net<4&&s.money>G.cost(s,'prod')*1.3))G.buy(s,'prod');else{const v={gpu:st.C,data:st.D*1.2,lab:st.T*1.6};let k=Object.keys(v).sort((a,b)=>v[a]-v[b])[0];if(s.risk>55&&k==='gpu')k=st.D*1.2<st.T*1.6?'data':'lab';if(s.money>G.cost(s,k)+3)G.buy(s,k)}G.step(s,.25)}
 return s.over&&s.over.why==='win'}
const N=+process.argv[2]||300;for(const L of [3,5]){const row=[];for(const k in COMBOS){let w=0;for(let i=0;i<N;i++)w+=play(L,COMBOS[k],i+1)?1:0;row.push(k+' '+(w/N*100).toFixed(0)+'%')}console.log('L'+L,row.join(' | '))}
