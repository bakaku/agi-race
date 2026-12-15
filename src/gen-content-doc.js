// 从 core.js 自动生成 docs/content.md（全部卡牌、事件、天赋、创始人、规则、章节、科技、解锁）。用法：node src/gen-content-doc.js
const G=require('./core.js'),fs=require('fs'),path=require('path');
const e=t=>String(t).replace(/\|/g,'\\|');const L=[];const T=(h,rows)=>{L.push('| '+h.join(' | ')+' |','|'+h.map(()=>'---').join('|')+'|');rows.forEach(r=>L.push('| '+r.map(e).join(' | ')+' |'));L.push('')};
L.push('# 内容清单（自动生成，勿手改）','','来源：`src/core.js`。金额单位 ¥1 = 100 万元；卡面金额在游戏中会按公司规模折算（`econ`）。','');
L.push('## 章节');T(['序','章节','状态','难度档位','关卡','章节规则'],G.CHAPTERS.map(c=>[c.n,c.icon+' '+c.name,['敬请期待','草稿','完整'][c.ready],c.base,c.levels.join(' → '),c.feat]));
L.push('## 科技树（局外永久）');T(['科技','等级上限','每级花费（专利）','效果（满级）'],G.TECH.map(t=>[t.name,t.max,t.cost.join(' / '),t.txt(t.max)]));
L.push('## 创始人');T(['id','名字','效果'],G.FOUNDERS.map(f=>[f.id,f.name,f.txt]));
L.push('## 内容解锁');const UN=require('./core.js').UNLOCKS;T(['条件','解锁创始人','解锁卡牌'],UN.map(u=>[u.txt,u.founders.join(', ')||'-',u.cards.join(', ')||'-']));
L.push('## 战略卡');T(['id','档','路线','关键词','类型','名字','效果'],G.CARDS.map(c=>[c.id,'T'+c.tier,({scale:'规模',eff:'效率',open:'开源',safe:'安全',biz:'商业'})[c.tag],c.kw?G.KW[c.kw]:'',c.key?'★核心':c.rule?'规则':'',c.name,c.txt]));
L.push('## 天赋（每过一关三选一，本局有效）');T(['id','名字','效果'],G.PERKS.map(p=>[p.id,p.name,p.txt]));
L.push('## 每关特殊规则');T(['id','名字','效果'],G.MODS.map(m=>[m.id,m.name,m.txt]));
L.push('## 突发事件');T(['名字','地点','类型','选项'],G.EVENTS.map(v=>[v.name,v.loc||'通用',v.good?'好消息':'',v.opts.map(o=>(o[3]?'🎮['+G.MG[o[3]].name+'] ':'')+o[0]+'：'+o[1]).join('<br>')]));
L.push('## 风险事故');T(['名字','效果'],G.INCIDENTS.map(i=>[i.name,i.txt]));
L.push('## 抢先节点');T(['进度','名字','你先到'],G.NODES.map(n=>[n.at+'%',n.name,n.txt]));L.push('对手先到：'+G.NODE_RIVAL,'');
fs.writeFileSync(path.join(__dirname,'..','docs','content.md'),L.join('\n'));console.log('docs/content.md',L.length,'行');
