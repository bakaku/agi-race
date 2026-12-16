const G=require('../core'),assert=require('node:assert/strict');
const fresh=()=>G.newGame(100134,{level:1,ch:'surface',diff:0});
const s=fresh();s.p=20;const initial=G.stats(s).power;
assert.ok(G.buy(s,'gpu')&&G.stats(s).power>initial);
s.pend=5;assert.equal(s.p,20);G.release(s);assert.equal(s.p,25);assert.equal(s.nodes[0],'me');
for(const [kind,fields] of Object.entries({
 manual:{hold:24},node:{p:24},timer:{t:30.4},full:{hold:24},finish:{p:99}
})){
 const g=Object.assign(fresh(),{pend:1.1,assist:kind!=='manual'},fields);
 G.step(g,.01);const rel=g.news.filter(x=>x.type==='rel');
 if(kind==='manual'){assert.equal(rel.length,0);G.release(g);assert.equal(g.news[0].auto,false)}
 else{assert.equal(rel.length,1);assert.equal(rel[0].reason,kind);assert.ok(rel[0].auto)}
}
const g=Object.assign(fresh(),{assist:true,pend:5,hold:24,choice:{kind:'pick'}});
G.step(g,.2);assert.equal(g.rels,0);g.choice=null;G.release(g);G.step(g,.2);assert.equal(g.rels,1);
console.log('tutorial, manual override, assist, timer, nodes and finish passed');
