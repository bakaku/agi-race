// 平台包不收集 UA 和屏幕尺寸，并清掉旧日志里的这两个字段。不碰进度、图鉴和每日成绩。
function readPlayLog(){
 const rows=JSON.parse(localStorage.getItem(logStore)||'[]');
 if(!Array.isArray(rows))throw Error('Invalid play log');
 let changed=false;
 for(const row of rows){
  if(!row||typeof row!=='object')continue;
  for(const key of ['ua','screen'])if(Object.prototype.hasOwnProperty.call(row,key)){delete row[key];changed=true}
 }
 if(changed)try{localStorage.setItem(logStore,JSON.stringify(rows))}catch{}
 return rows;
}
try{readPlayLog()}catch{}
