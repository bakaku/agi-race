const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
function run(file){
let s=fs.readFileSync('dist/'+file+'.html','utf8'),core=fs.readFileSync('../repo/src/core.js','utf8')
return vm.runInNewContext(s.slice(s.indexOf(core.slice(0,60)),s.indexOf(fs.readFileSync('../repo/src/exp/warning.js','utf8').slice(0,60)))+`
JSON.stringify(Array.from({length:50},(_,i)=>{
const s=newGame(i+100,{level:1,ch:'surface',diff:i%5})
for(let n=0;n<6000&&!s.over;n++){
 if(s.choice)choose(s,0,.6)
 if(n%45===0)buy(s,Object.keys(BLD)[(n/45)%4])
 if(n%90===0)release(s,false)
 step(s,.1)
}
return [s.t,s.p,s.money,s.risk,s.b,s.picks,s.over?.key,s.rv.map(r=>r.p)]
}))`)}
let a=run('index'),b=run('zh');console.log(JSON.parse(a)[0],JSON.parse(a).filter(s=>s[6]).length);assert.ok(a===b)
