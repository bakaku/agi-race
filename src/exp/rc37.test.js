// node src/exp/rc37.test.js
const assert=require('node:assert/strict');
const G=require('../core');
assert.deepEqual(G.CHAPTERS.filter(c=>c.ready).map(c=>c.id),['surface','sea']);
assert(!G.chOpen('sky',{chClear:{sea:2}}));
for(let i=1;i<=100;i++){
 const base=G.newGame(i,{ch:'surface'}),rc=G.newGame(i,{ch:'surface',evPace:1.8});
 assert.equal(rc.nextEvent,base.nextEvent);
 const start=rc.nextEvent;
 for(const s of [base,rc]){
   s.t=start-.1;G.step(s,.1);assert.equal(s.choice.kind,'event')
 }
 assert(Math.abs((rc.nextEvent-start)-(base.nextEvent-start)*1.8)<1e-7);
 assert.equal(base.choice.ev,rc.choice.ev);
}
const d=G.dailySetup('2026-12-18');
assert(!G.dailyGame(d).evPace);
console.log('RC3.7 chapter and timing checks passed');
