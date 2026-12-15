// B opening, one group, six annual binary decisions, identical continuation thereafter.
const {act,G}=require('../bot2');
const B=require('../../playtests/2026-12-15-codex-AB-session.json').sessions[0].levels[1];
const score=s=>[+(s.over?.why==='win'),s.nodes.filter(x=>x==='me').length,s.p,-s.t];
function better(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i];return false}
function search(s,year,mask,rows){
 if(year<6&&!s.over){
  for(const trial of [0,1]){
   const next=structuredClone(s);
   const d=trial-(next.trialGroups||0);
   if(d&&!G.switchOrders(next,d))continue;
   while(!next.over&&next.t<(year+1)*60){
    if(act(next,true,null,'smart')!=='c'&&!next.over)G.step(next,.25);
    next.news=[];next.fx=[];
   }
   if(next.choice)act(next,true,null,'smart');
   search(next,year+1,mask+trial,rows)
  }
 }else{
  while(!s.over&&s.t<1200)if(act(s,true,null,'smart')!=='c'&&!s.over)G.step(s,.25);
  rows.push({mask,score:score(s)})
 }
}
let paid=0,strict=0,won=0,bestWon=0;
for(const seed of [B.seed,...Array.from({length:49},(_,i)=>100001+i)]){
 const s=G.newGame(seed,{...B.newGameOpt,experiment:'orders'});
 G.step(s,.94);G.buyN(s,'prod',10);
 const rows=[];search(s,0,'',rows);
 const base=rows[0],best=rows.reduce((a,b)=>better(b.score,a.score)?b:a);
 if(best===base)paid++;
 if(rows.slice(1).every(r=>better(base.score,r.score)))strict++;
 won+=base.score[0];bestWon+=best.score[0];
 if(seed===B.seed)console.log(JSON.stringify({seed,base,best}))
}
console.log(JSON.stringify({n:50,paidIncludingTies:paid,paidStrict:strict,paidWins:won,oracleWins:bestWon}))
