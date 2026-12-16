// Run with node src/exp/rc31.test.js. Uses the shipped formatter and template.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const G=require('../core'),ui=fs.readFileSync(__dirname+'/../ui.js','utf8');
const ctx={stats:G.stats,S:G.newGame(100134,{ch:'surface',level:1,diff:1})};
const {fmt,peekBar}=vm.runInNewContext(ui.slice(ui.indexOf('function big('),ui.indexOf('const fmtP='))+
 ui.slice(ui.indexOf('function peekBar()'),ui.indexOf('function pvHtml('))+';({fmt,peekBar})',ctx);
for(const [amount,label] of [[-.000001,'-¥1元'],[0,'¥0'],[.000001,'¥1元'],[99.9999,'¥1.00亿'],[999999.999,'¥1.00万亿']])assert.equal(fmt(amount),label);
for(const money of [-15,0,200])for(const gpu of [1,12]){
 ctx.S.money=money;ctx.S.b.gpu=gpu;
 const html=peekBar();
 assert.ok(!/style=|undefined|NaN|�/.test(html));
 assert.equal(html.includes('净收<b class="negative"'),G.stats(ctx.S).net<0)
}
const s=ctx.S;
s.rv.forEach((r,i)=>r.p=10*(i+1));
s.choice={kind:'event',ev:G.EVENTS.findIndex(e=>e.name==='核心研究员被挖')};
G.choose(s,1);assert.deepEqual(s.rv.map(r=>r.p),[13,23,33]);
for(const finish of [true,false]){
 const g=G.newGame(100134,{level:1,ch:'surface',diff:1});
 Object.assign(g,{money:-1000,broke:14.9,t:10,p:finish?99:0,pend:2});
 G.step(g,.2);assert.equal(g.over.why,finish?'win':'broke')
}
console.log('RC3.1 regression passed');
