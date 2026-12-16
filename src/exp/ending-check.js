const {act,G}=require('../bot2');
for(const assist of [false,true]){
let wins=0,tie=0,back=0;
for(let seed=100001;seed<=100200;seed++){
const s=G.newGame(seed,{ch:'surface',level:1,founder:'f0',diff:1,mod:'calm',tech:{},rivals:[1,4,11],locked:G.lockedCards({})});s.assist=assist;
let peak=0;
while(!s.over&&s.t<1200){const r=act(s,true,null,assist?'never':'smart');peak=Math.max(peak,s.risk);if(r!=='c'&&!s.over)G.step(s,.25);peak=Math.max(peak,s.risk)}
if(s.over?.why!=='win')continue;
wins++;
const v=Object.values(s.tags).filter(Boolean).sort((a,b)=>b-a);
if(s.risk<70&&v[0]>=2&&v[0]===v[1]&&v[2]>0&&v[2]<v[1])tie++;
if(s.risk<=40&&peak>=70)back++;
}
console.log({assist,wins,tie,back})
}
