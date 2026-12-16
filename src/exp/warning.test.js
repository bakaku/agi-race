const assert=require('node:assert/strict');
const G=require('../core'), W=require('./warning');
function trial(seed,arm){
 const s=G.newGame(seed,W.options()),events=[],trace=[],labels=[];
 const obs=W.observer(arm,(type,d)=>events.push({type,t:s.t,...d}));
 while(s.t<88){
  if(s.choice){const before=obs.seconds(s);G.step(s,W.dt);assert.equal(obs.seconds(s),before);G.choose(s,0)}
  G.step(s,W.dt);obs.tick(s);
  if(obs.active)labels.push(obs.seconds(s));
  if(labels.length===75&&!s.choice&&G.release(s))obs.release();
  trace.push([s.t,s.p,s.pend,s.money,s.hold,s.rv.map(r=>[r.el,r.p]),s.news.splice(0)]);
 }
 assert.equal(labels.length,200);
 assert.deepEqual(labels,Array.from({length:200},(_,i)=>arm==='B'?10-Math.floor(i/20):null));
 assert.equal(events.at(-1).valid,true);assert.equal(events.at(-1).manual,1);
 assert.equal(events.at(-1).other,2);
 console.log(seed,arm,events.map(x=>x.t.toFixed(2)),events[0].at);
 return {trace,events}
}
for(const seed of W.seeds)assert.deepEqual(trial(seed,'A'),trial(seed,'B'));
for(const at of [30,45]){
 const events=[],obs=W.observer('B',(type,d)=>events.push(d));
 const s={t:10,rv:[{el:0,at}],news:[{type:'rrel',r:0}]};
 obs.tick(s);s.news=[];s.rv[0].at+=18;obs.tick(s);s.news=[{type:'rrel',r:0}];obs.tick(s);
 assert.equal(events.at(-1).exclusion,at===30?'short_cycle':'schedule_changed')
}
