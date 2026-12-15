const assert=require('node:assert/strict');
const G=require('../core');
function replay(parts){
 const s=G.newGame(42,{});
 for(const id of ['r5','r8','r9','k5'])G.CARDS.find(c=>c.id===id).f(s);
 const start=s.money,inc=G.stats(s).inc;
 for(const n of parts){s.pend=n;G.release(s)}
 assert.ok(Math.abs(s.money-start-48*inc)<1e-8);
 assert.equal(s.p,22);
 assert.equal(s.carry,0);
 return [s.p,s.money,s.risk,...s.rv.map(r=>r.at)]
}
const a=replay([16]);
assert.deepEqual(a,replay([8,8]));
assert.deepEqual(a,replay(Array(16).fill(1)));
assert.deepEqual(a.slice(-3),[36,36,36]);
const s=G.newGame(10,{});
s.hold=24;s.pend=6;G.release(s);
assert.equal(s.carry,6);
s.pend=2;G.release(s,true);
assert.equal(s.news.at(-1).units,1);
assert.equal(s.news.at(-1).auto,true);
assert.equal(G.release(s),0);
for(let i=1;i<=60;i++){
 const d=G.dailySetup('test'+i);
 const g=G.dailyGame(d,{locked:[],experiment:'orders'});
 assert.deepEqual(g.locked,G.lockedCards({}));
 assert.equal(g.experiment,null);
 g.t=299.9;g.nextYear=300;G.step(g,.2);
 assert.ok(g.choice.cards.every(id=>!g.locked.includes(id)));
}
for(const [variant,progress,cut] of [[null,28,true],['node',28,false],['node',5,true]]){
 const g=G.newGame(77,{experiment:variant});
 g.p=progress;g.hold=10;
 Object.assign(g.rv[0],{cyc:30,at:.1,postponed:36});
 G.step(g,.25);
 assert.equal(g.hold,10.25*(cut?.5:1));
 assert.equal(g.rv[0].postponed,0)
}
const b=require('../../playtests/2026-12-15-codex-AB-session.json').sessions[0].levels[1];
const g=G.newGame(b.seed,{...b.newGameOpt,experiment:'orders'});
G.step(g,.94);assert.equal(G.buyN(g,'prod',10),10);
const st=G.stats(g);
assert.equal(st.C,0);assert.ok(G.switchOrders(g,1));
assert.equal(G.activeLines(g),1);
assert.ok(G.stats(g).C>0&&G.stats(g).net<st.net);
assert.equal(G.stats(g).up,st.up);
assert.ok(!G.switchOrders(g,-1));g.t=60;
assert.ok(G.switchOrders(g,-1));assert.equal(G.activeLines(g),11);
console.log('contracts, daily, node, orders OK');
