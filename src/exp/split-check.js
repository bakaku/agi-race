// 拆分核对（Codex 第一轮投票第 2 条）：同一时刻、同样收入，把 16 点发布进度分成 16 / 8+8 / 16×1，比较合同份数、现金、进度、对手实际推迟
const path=require('path');process.chdir(path.join(__dirname,'..'));const G=require(process.env.CORE||'../core.js');
const cards=(process.env.CARDS||'r9,r5,r8,k5').split(',');
function run(parts){const s=G.newGame(42,{level:1,ch:'surface',diff:1});s.b.prod=20;s.t=100;s.lastRel=40;s.hold=0;s.risk=10;
 cards.forEach(id=>{const c=G.CARDS.find(x=>x.id===id);c.f(s);s.picks.push(id)});
 const m0=s.money,p0=s.p,at0=s.rv.map(r=>r.at);let k=0;
 for(const g of parts){s.pend=g;s.hold=0;G.release(s);(s.news||[]).forEach(x=>{if(x.type==='rel')k+=x.k||0});s.news=[]}
 return {份数:k,现金:+(s.money-m0).toFixed(1),进度:+(s.p-p0).toFixed(2),对手推迟秒:+((s.rv[0].at-at0[0])).toFixed(0),余数:+(s.relAcc||0).toFixed(2)}}
for(const [n,p] of [['16 一次',[16]],['8+8',[8,8]],['16×1',Array(16).fill(1)]])console.log(n.padEnd(6),JSON.stringify(run(p)));
