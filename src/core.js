const ENV=(typeof process!=='undefined'&&process.env)||{};
const TEMPO=.6,RGROW=+((typeof process!=='undefined'&&process.env&&process.env.RG)||250);
// ===== AGI 竞速 核心逻辑 =====
const YEAR_SEC=60, START_YEAR=2025, MAX_SEC=660;
const BLD={
  gpu:{name:'算力集群',unit:'台',base:6,grow:1.13,desc:'算力 +10'},
  data:{name:'数据工厂',unit:'座',base:4,grow:1.13,desc:'数据 +8'},
  lab:{name:'研究院',unit:'所',base:5,grow:1.14,desc:'人才 +6 · 慢慢降低风险'},
  prod:{name:'产品线',unit:'条',base:8,grow:1.15,desc:'收入 +¥110万/秒 · 占用算力 3'}
};
const TAGS={scale:'规模',eff:'效率',open:'开源',safe:'安全',biz:'商业'};
const RIVALS=[{name:'深湾实验室',base:.073,col:'#00f0ff'},{name:'北辰智能',base:.066,col:'#a06bff'},{name:'奥米加 AI',base:.06,col:'#3dff9a'}];
// 虚构的国际对手池（名字纯属虚构）：每轮随机抽 3 家，最多 1 家来自同一地区；速度由名次槽位决定，与公司无关
const RIVAL_POOL=[
 {name:'🇺🇸 前沿纪元',city:'旧金山',rg:'us'},{name:'🇺🇸 螺旋心智',city:'西雅图',rg:'us'},{name:'🇺🇸 星门 AI',city:'奥斯汀',rg:'us'},
 {name:'🇬🇧 阿尔比恩',city:'伦敦',rg:'eu'},{name:'🇫🇷 流明 AI',city:'巴黎',rg:'eu'},{name:'🇩🇪 北极光',city:'柏林',rg:'eu'},
 {name:'🇯🇵 狐火智研',city:'东京',rg:'jk'},{name:'🇰🇷 韩光 AI',city:'首尔',rg:'jk'},
 {name:'🇨🇳 深湾智能',city:'深圳',rg:'cn'},{name:'🇨🇳 北辰智能',city:'北京',rg:'cn'},
 {name:'🇦🇪 蜃景 AI',city:'阿布扎比',rg:'me'},{name:'🇮🇳 恒河智能',city:'班加罗尔',rg:'in'},
 {name:'🇨🇦 枫叶心智',city:'多伦多',rg:'na'},{name:'🇸🇬 鱼尾狮',city:'新加坡',rg:'sg'}];
const RG_POW={us:3,eu:2,jk:2,na:2,cn:1,me:1,in:1,sg:1};
// 必有 1 家美国实验室当领跑者；按地区实力排进速度槽位（槽位速度总和不变，整体难度不变）
function pickRivals(r){r=r||Math.random;const us=RIVAL_POOL.map((x,i)=>i).filter(i=>RIVAL_POOL[i].rg==='us');const out=[us[Math.floor(r()*us.length)]],rg=['us'];
 const pool=RIVAL_POOL.map((x,i)=>i).filter(i=>RIVAL_POOL[i].rg!=='us');while(out.length<3&&pool.length){const i=pool.splice(Math.floor(r()*pool.length),1)[0];if(rg.includes(RIVAL_POOL[i].rg))continue;out.push(i);rg.push(RIVAL_POOL[i].rg)}
 return out.sort((a,b)=>RG_POW[RIVAL_POOL[b].rg]-RG_POW[RIVAL_POOL[a].rg])}
// ===== 战略卡：三个等级 + 关键词 =====
// 关键词：每年（每年初触发）、建造时（每次建造触发）、融资（一次性拿钱）、事件后（每次突发事件后触发）
// 核心卡（★）让某类关键词效果翻倍，类似酒馆战棋里的铜须、瑞文戴尔
const KW={year:'每年',build:'建造时',fund:'融资',event:'事件后',release:'发布时'};
function econ(s){return Math.max(1,(1.1*s.b.prod*msMul(s.b.prod)*s.m.inc+.45)/3)}
function fundAmt(s,a){return a*Math.max(1+.3*Math.floor(s.t/YEAR_SEC),econ(s))*(s.m.dFund||1)}
function fund(s,a){s.money+=fundAmt(s,a)}
function addTrig(s,kind,id){s.trig=s.trig||{year:[],build:[],event:[],release:[]};(s.trig[kind]=s.trig[kind]||[]).push(id)}
const TRIG={
 rent:{year:s=>{s.money+=2.5*s.b.gpu*econ(s)}},
 comm:{year:s=>{s.p+=1.0+.35*Math.floor(s.t/YEAR_SEC)}},
 ethic:{year:s=>{s.risk=Math.max(0,s.risk-6);s.p+=.4}},
 subs:{year:s=>{s.money+=5*s.b.prod*econ(s)}},
 gov:{year:s=>{s.money+=25*econ(s);s.risk=Math.max(0,s.risk-6)}},
 label:{build:(s,k,c)=>{if(k==='data')s.money+=Math.max(3,c*.8)}},
 early:{build:(s,k,c)=>{if(k==='prod'){s.money+=Math.max(3,c*.75);s.p+=.15}}},
 intern:{build:(s,k)=>{if(k==='lab')s.p+=.25}},
 modu:{build:(s,k,c)=>{if(k==='gpu'){s.risk=Math.max(0,s.risk-1.5);s.money+=c*.3}}},
 pr:{event:s=>{s.risk=Math.max(0,s.risk-4);s.money+=5*econ(s)}},
 hype:{event:s=>{s.p+=1}},
 roadshow:{year:s=>{fund(s,18)}},
 hype2:{year:s=>{s.p+=.5}},
 // ---- 规则卡用到的触发 ----
 mega:{build:(s,k)=>{if(k==='gpu'&&s.b.gpu%5===0){s.b.prod++;s.b.lab++}}},
 // 推迟上限按对手共享：每家对手在它下次发布前累计最多被推迟 36（=2 份），拆开发也绕不过
 ossrel:{release:s=>{s.rv.forEach(r=>{const d=Math.min(18,36-(r.delayed||0));if(d>0){r.at+=d;r.delayed=(r.delayed||0)+d}});s.p+=.5}},
 redteam:{release:s=>{s.risk=Math.max(0,s.risk-5);if(s.risk<25)s.p+=1}},
 launch:{release:s=>{s.money+=8*stats(s).inc}},
 launch2:{release:s=>{s.money+=4*stats(s).inc}}
};
const CARDS=[
 // ---- T1：前两年，经济型 vs 战力型，价值相当 ----
 {id:'a1',tier:1,tag:'scale',name:'二手加速卡',fl:'上一代训练卡退役转推理，便宜又能打。',txt:'算力集群产出 +25%，算力集群维护费 -30%',f:s=>{s.m.gpu*=1.25;s.m.upgpu*=.7}},
 {id:'a2',tier:1,tag:'scale',kw:'year',name:'算力租赁',fl:'闲时把集群租给创业公司。',txt:'每年初：每台算力集群给你 ¥2.5',f:s=>addTrig(s,'year','rent')},
 {id:'a3',tier:1,tag:'eff',name:'网络爬虫',txt:'数据产出 +25%',f:s=>{s.m.data*=1.25}},
 {id:'a4',tier:1,tag:'eff',kw:'build',name:'外包标注',txt:'建造时：每建 1 座数据工厂，返还其造价的 80%',f:s=>addTrig(s,'build','label')},
 {id:'a5',tier:1,tag:'open',kw:'year',name:'开源社区',txt:'每年初：研发进度 +1（每过一年再 +0.35）',f:s=>addTrig(s,'year','comm')},
 {id:'a6',tier:1,tag:'open',kw:'build',name:'实习生计划',txt:'建造时：每建 1 所研究院，研发进度 +0.25',f:s=>addTrig(s,'build','intern')},
 {id:'a7',tier:1,tag:'safe',kw:'year',name:'伦理委员会',txt:'每年初：风险 -6，研发进度 +0.4',f:s=>addTrig(s,'year','ethic')},
 {id:'a8',tier:1,tag:'safe',name:'安全审计',txt:'立即风险 -15，研发速度 +6%',f:s=>{s.risk-=15;s.m.prog*=1.06}},
 {id:'a9',tier:1,tag:'biz',kw:'fund',name:'种子轮融资',txt:'融资：立即获得 ¥80',f:s=>fund(s,80)},
 {id:'a10',tier:1,tag:'biz',kw:'build',name:'早期客户',txt:'建造时：每建 1 条产品线，返还其造价的 75%，研发进度 +0.15',f:s=>addTrig(s,'build','early')},
 // ---- T2：第 3、4 年起，更强 + 核心卡 ----
 {id:'b1',tier:2,tag:'scale',name:'CPO 共封装光学',fl:'光引擎和交换芯片封在一起，互联功耗大降，集群越大越划算。',txt:'算力集群产出 +30%',f:s=>s.m.gpu*=1.3},
 {id:'b2',tier:2,tag:'scale',name:'堆参数',fl:'先把模型做大再说。',txt:'研发速度 +20%，风险增速 +30%',f:s=>{s.m.prog*=1.2;s.m.risk*=1.3}},
 {id:'b3',tier:2,tag:'scale',kw:'build',name:'预制液冷舱',fl:'冷板式液冷 + 冷量分配单元（CDU）在工厂预制，运到就能插电。',txt:'建造时：每建 1 台算力集群，风险 -1.5，返还造价 30%',f:s=>addTrig(s,'build','modu')},
 {id:'b4',tier:2,tag:'eff',name:'稀疏注意力',fl:'只算最重要的那部分注意力，省下显存和 HBM 带宽。',txt:'研发速度 +10%，算力产出 +10%',f:s=>{s.m.prog*=1.1;s.m.gpu*=1.1}},
 {id:'b5',tier:2,tag:'eff',name:'合成数据',fl:'用大模型生成训练数据，绕开数据枯竭。',txt:'数据产出 +30%',f:s=>s.m.data*=1.3},
 {id:'b6',tier:2,tag:'open',name:'社区贡献',txt:'数据产出 +30%，研究院产出 +20%',f:s=>{s.m.data*=1.3;s.m.lab*=1.2}},
 {id:'b7',tier:2,tag:'open',name:'开源冲击',txt:'最领先的那家对手进度 -8',f:s=>{const r=lead(s);r.p=Math.max(0,r.p-8)}},
 {id:'b8',tier:2,tag:'safe',name:'对齐团队',txt:'风险增速 -40%',f:s=>s.m.risk*=.6},
 {id:'b9',tier:2,tag:'safe',kw:'event',name:'危机公关',txt:'事件后：风险 -4，获得 ¥5',f:s=>addTrig(s,'event','pr')},
 {id:'b10',tier:2,tag:'biz',name:'API 平台',txt:'产品线收入 +55%',f:s=>s.m.inc*=1.55},
 {id:'b11',tier:2,tag:'biz',kw:'year',name:'订阅制',txt:'每年初：每条产品线给你 ¥5',f:s=>addTrig(s,'year','subs')},
 {id:'b12',tier:2,tag:'biz',kw:'fund',name:'A 轮融资',txt:'融资：立即获得 ¥120，风险 +3',f:s=>{fund(s,120);s.risk+=3}},
 {id:'b13',tier:2,tag:'biz',kw:'year',name:'投资人关系',txt:'每年初：融资 ¥18',f:s=>addTrig(s,'year','roadshow')},
 {id:'k1',tier:2,tag:'eff',key:1,name:'★ 复利效应',txt:'你所有“每年”效果触发两次；每年初：研发进度 +0.5',f:s=>{s.m.dYear=2;addTrig(s,'year','hype2')}},
 {id:'k2',tier:2,tag:'scale',key:1,name:'★ 流水线',txt:'你所有“建造时”效果触发两次；所有建筑造价 -20%',f:s=>{s.m.dBuild=2;s.m.costMul=(s.m.costMul||1)*.8}},
 {id:'k3',tier:2,tag:'biz',key:1,name:'★ 投行顾问',txt:'之后所有“融资”效果翻倍（含事件里的融资）；融资：立即获得 ¥40',f:s=>{s.m.dFund=2;fund(s,40)}},
 {id:'k4',tier:2,tag:'open',key:1,name:'★ 话题制造机',txt:'你所有“事件后”效果触发两次；事件后：研发进度 +1',f:s=>{s.m.dEvent=2;addTrig(s,'event','hype')}},
 // ---- T3：第 5 年起，后期质变 ----
 {id:'c1',tier:3,tag:'scale',name:'缩放定律',fl:'算力、数据、参数一起放大，能力就稳定上涨。',txt:'每拥有 4 台算力集群，研发速度 +3%（最多 +60%）',f:s=>s.m.scaleLaw=1},
 {id:'c2',tier:3,tag:'scale',name:'全栈自研',fl:'从磷化铟激光器到编译器，关键环节都握在自己手里。',txt:'算力、数据、人才产出各 +15%',f:s=>{s.m.gpu*=1.15;s.m.data*=1.15;s.m.lab*=1.15}},
 {id:'c3',tier:3,tag:'scale',name:'小型模块化核电',fl:'小型模块化反应堆（SMR）就建在园区旁，电价锁定二十年。',txt:'算力集群维护费 -50%',f:s=>s.m.upgpu*=.5},
 {id:'c4',tier:3,tag:'eff',name:'混合专家',fl:'MoE：每次只激活少数专家，参数大、算得省。',txt:'研发速度 +8%，全部维护费 -15%',f:s=>{s.m.prog*=1.08;s.m.up*=.85}},
 {id:'c5',tier:3,tag:'eff',name:'模型蒸馏',fl:'把大模型的本事教给小模型，推理成本降一个数量级。',txt:'产品线收入 +35%，研发速度 +5%',f:s=>{s.m.inc*=1.35;s.m.prog*=1.05}},
 {id:'c6',tier:3,tag:'open',name:'开发者生态',txt:'每条产品线让研发速度 +1%（最多 +50%）',f:s=>s.m.eco=1},
 {id:'c7',tier:3,tag:'open',name:'开源基金会',txt:'风险 -20，数据产出 +30%，研发速度 +5%',f:s=>{s.risk-=20;s.m.data*=1.3;s.m.prog*=1.05}},
 {id:'c8',tier:3,tag:'safe',name:'可解释性突破',txt:'研发速度 +10%，风险增速 -20%',f:s=>{s.m.prog*=1.1;s.m.risk*=.8}},
 {id:'c9',tier:3,tag:'safe',kw:'year',name:'政府合作',txt:'每年初：获得 ¥25，风险 -6',f:s=>addTrig(s,'year','gov')},
 {id:'c10',tier:3,tag:'biz',name:'智能体产品',txt:'研发速度 +6%，收入 +20%',f:s=>{s.m.prog*=1.06;s.m.inc*=1.2}},
 {id:'c11',tier:3,tag:'biz',name:'重金挖角',txt:'所有对手进度 -4；你免费获得 1 所研究院',f:s=>{s.rv.forEach(r=>r.p=Math.max(0,r.p-4));s.b.lab++}},
 {id:'c12',tier:3,tag:'biz',kw:'fund',name:'巨额融资',txt:'融资：立即获得 ¥220，风险 +3',f:s=>{fund(s,220);s.risk+=3}},
 // ---- 规则卡：不只是加百分比，而是改变打法（围绕“发布模型”和对手）----
 {id:'r3',tier:1,tag:'eff',rule:1,name:'增量训练',fl:'在上一版权重上继续训练，随时都能发个小版本。',txt:'发布加成最低 +30%（刚发布完马上再发也有 +30%）；研发力 +6%',f:s=>{s.m.relMin=Math.max(s.m.relMin||1,1.3);s.m.prog*=1.06}},
 {id:'r6',tier:1,tag:'open',rule:1,name:'社区复现',fl:'对手一发论文，开源社区三天内就复现出来。',txt:'别家实验室每次发布模型，你都获得它这次进度的 15% 作为训练量',f:s=>{s.m.copy=(s.m.copy||0)+.15}},
 {id:'r7',tier:1,tag:'safe',rule:1,name:'稳健发布节奏',fl:'不跟风，不抢发，按自己的节奏来。',txt:'别家发布模型不再砍掉你的发布加成；风险 -12，研发力 +5%',f:s=>{s.m.steady=1;s.risk-=12;s.m.prog*=1.05}},
 {id:'r9',tier:1,tag:'biz',kw:'release',rule:1,name:'发布会经济',fl:'每场发布会都是一次带货直播。',txt:'发布时：每份合同额外获得 8 秒的产品收入',f:s=>addTrig(s,'release','launch')},
 {id:'r1',tier:2,tag:'scale',kw:'build',rule:1,name:'超大集群',fl:'万卡集群一上线，顺手就能开一条推理业务。',txt:'建造时：算力集群每到 5 的倍数（5、10、15…），免费获得 1 条产品线和 1 所研究院',f:s=>addTrig(s,'build','mega')},
 {id:'r4',tier:2,tag:'eff',rule:1,name:'数据飞轮',fl:'用户越多，反馈数据越多，模型越好，用户更多。',txt:'每条产品线让数据产出 +1.5%（最多 +45%）',f:s=>{s.m.flyw=1}},
 {id:'r5',tier:2,tag:'open',kw:'release',rule:1,name:'开源发布',fl:'权重一放出来，对手的发布会就没人看了。',txt:'发布时：每份合同让所有对手下次发布推迟 6 秒（每家对手在它下次发布前累计最多被推迟 12 秒），研发进度 +0.5',f:s=>addTrig(s,'release','ossrel')},
 {id:'r8',tier:2,tag:'safe',kw:'release',rule:1,name:'红队测试',fl:'上线前先请专业团队来“攻击”自己的模型。',txt:'发布时：每份合同风险 -5；如果此时风险低于 25，研发进度再 +1',f:s=>addTrig(s,'release','redteam')},
 {id:'r10',tier:2,tag:'biz',rule:1,name:'饥饿营销',fl:'先放出候补名单，吊足胃口再发布。',txt:'发布加成蓄满的时间 -25%，满额加成再 +10%',f:s=>{s.m.holdT=(s.m.holdT||1)*.75;s.m.relMax=(s.m.relMax||0)+.1}},
 {id:'k5',tier:2,tag:'eff',key:1,name:'★ 发布会之王',txt:'你所有“发布时”效果触发两次；发布时：每份合同获得 4 秒的产品收入',f:s=>{s.m.dRel=2;addTrig(s,'release','launch2')}},
 {id:'r2',tier:3,tag:'scale',rule:1,name:'激进训练',fl:'安全团队的报告？先放一放。',txt:'风险每有 1 点，研发力 +0.6%（最多 +45%）',f:s=>{s.m.riskPow=1}}
];
function runTrig(s,kind,...a){const t=(s.trig&&s.trig[kind])||[];const n=kind==='year'?(s.m.dYear||1):kind==='build'?(s.m.dBuild||1):kind==='release'?(s.m.dRel||1):(s.m.dEvent||1);if(!t.length)return;const m0=s.money,p0=s.p,r0=s.risk;for(let r=0;r<n;r++)t.forEach(id=>TRIG[id][kind](s,...a));s.fx=s.fx||[];s.fx.push({kind,n,dm:s.money-m0,dp:s.p-p0,dr:s.risk-r0,cnt:t.length});if(s.fx.length>20)s.fx.shift()}
function tierWeights(y){return y<=2?[1,0,0]:y<=4?[.3,.7,0]:[.1,.45,.45]}

// 赌一把：概率直接写在选项上（规则透明）；结果记在 s.lastRoll 给界面显示
function gamble(s,p,win,lose){const ok=rnd(s)<p;(ok?win:lose)(s);s.lastRoll={ok,p}}
// 🎮 事件里的 10 秒小操作：选项第 4 项是玩法（slice 切 / tap 消 / align 对准），效果函数的第 2 个参数是得分 0–1
// 规则透明：效果写清楚“× 得分”。不想玩也有普通选项。模拟机器人不选它（不影响平衡统计）。
const MG={slice:{name:'切',how:'手指划过飞来的目标把它切开'},tap:{name:'消',how:'点掉亮起来的格子'},align:{name:'对准',how:'光标扫到绿区时点一下，共 5 次'}};
function mgOpt(kind,label,desc,f){return ['🎮 '+label,'10 秒小游戏：'+desc,f,kind]}
const EVENTS=[
 // ---- 好事和机会 ----
 {good:1,name:'顶会最佳论文',txt:'你的论文拿下顶会最佳论文，全行业都在讨论。',opts:[['发布技术报告','研发进度 +3',s=>s.p+=3],['拿去招人','免费获得 2 所研究院',s=>s.b.lab+=2]]},
 {good:1,name:'开发者大会刷屏',txt:'你的开发者大会冲上热搜，合作邀约挤爆邮箱。',opts:[['趁热推产品','免费获得 2 条产品线',s=>s.b.prod+=2],['开放 API 内测','融资：资金 +20',s=>fund(s,20)]]},
 {good:1,name:'对手模型翻车',txt:'对手的新模型在直播演示里当场出错。',opts:[['趁机挖人','最领先的那家对手进度 -4',s=>{const r=lead(s);r.p=Math.max(0,r.p-4)}],['抢用户','获得 ¥15',s=>s.money+=15*econ(s)]]},
 {good:1,name:'政府算力补贴',txt:'新一轮算力补贴政策落地，你的园区符合条件。',opts:[['申请现金补贴','获得 ¥20',s=>s.money+=20*econ(s)],['换成电价优惠','算力集群维护费 -15%',s=>s.m.upgpu*=.85]]},
 {good:1,name:'开源社区爆款',txt:'你开源的小模型成了社区爆款，大家都在给它提改进。',opts:[['合并社区改进','数据产出 +15%',s=>s.m.data*=1.15],['请社区帮忙测试','风险 -10',s=>s.risk-=10]]},
 // ---- 赌一把（概率写在选项上）----
 {name:'提前训练下一代',txt:'首席科学家想跳过一代，直接训练更大的模型。',opts:[['全力一搏','60%：研发进度 +6；否则：风险 +20',s=>gamble(s,.6,s=>s.p+=6,s=>s.risk+=20)],['稳一点','研发进度 +2',s=>s.p+=2]]},
 {name:'神秘的天使投资',txt:'一位不愿透露身份的投资人想给你一大笔钱，条款有点奇怪。',opts:[['接下','50%：融资：资金 +60；否则：风险 +15',s=>gamble(s,.5,s=>fund(s,60),s=>s.risk+=15)],['婉拒','无事发生',s=>{}]]},
 {name:'超算中心闲置',txt:'国家超算中心夜间有一批算力闲置，价格很低，但随时可能被收回。',opts:[['包下夜间时段','70%：免费获得 3 台算力集群；否则：资金 -10',s=>gamble(s,.7,s=>s.b.gpu+=3,s=>s.money-=10*econ(s))],['不用了','无事发生',s=>{}]]},
 {name:'芯片禁运',txt:'高端 AI 芯片和 EUV 光刻机突然被限制出口。',opts:[['高价囤货','资金 -18',s=>s.money-=18*econ(s)],['硬扛过去','失去 2 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-2)],['找走私渠道','50%：无事发生；否则：风险 +25',s=>gamble(s,.5,s=>{},s=>s.risk+=25)]]},
 {name:'核心研究员被挖',txt:'对手开出三倍年薪。',opts:[['加薪挽留','资金 -14',s=>s.money-=14*econ(s)],['放手','你失去 1 所研究院；所有对手进度 +3',s=>{s.b.lab=Math.max(0,s.b.lab-1);lead(s).p+=3}]]},
 {name:'国会听证',txt:'监管机构要求你解释模型的能力。',opts:[['全力配合','研发进度 -3，风险 -15',s=>{s.p=Math.max(0,s.p-3);s.risk-=15}],['强硬回应','风险 +15',s=>s.risk+=15]]},
 {name:'数据版权诉讼',txt:'一群作者起诉你使用了他们的作品。',opts:[['和解','资金 -16',s=>s.money-=16*econ(s)],['应诉','风险 +10，失去 1 座数据工厂',s=>{s.risk+=10;s.b.data=Math.max(0,s.b.data-1)}],['拖着不理','50%：无事发生；否则：资金 -30',s=>gamble(s,.5,s=>{},s=>s.money-=30*econ(s))]]},
 {name:'对手发布新模型',txt:'发布会刷屏，你的用户开始动摇。',opts:[['紧急跟进','资金 -12，研发进度 +4',s=>{s.money-=12*econ(s);s.p+=4}],['专注自己','无事发生',s=>{}]]},
 {name:'电力短缺',txt:'数据中心所在地区拉闸限电。',opts:[['购买绿电','资金 -10',s=>s.money-=10*econ(s)],['限电运行','失去 1 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-1)],['赌电网很快恢复','60%：无事发生；否则：失去 3 台算力集群',s=>gamble(s,.6,s=>{},s=>s.b.gpu=Math.max(0,s.b.gpu-3))],mgOpt('align','手动切换供电线路','看准时机接通线路。得分 67% 以上零损失，34–66% 失去 1 台算力集群，更低失去 2–3 台',(s,g)=>s.b.gpu=Math.max(0,s.b.gpu-Math.floor(3*(1-g)+1e-9)))]},
 {name:'投资人加注',txt:'一家主权基金想追加投资，但要求更快。',opts:[['接受','融资：资金 +30，风险 +8',s=>{fund(s,30);s.risk+=8}],['婉拒','风险 -5',s=>s.risk-=5]]},
 {name:'越狱丑闻',txt:'有人让你的模型说出了危险内容。',opts:[['公开修复','资金 -8，风险 -8',s=>{s.money-=8*econ(s);s.risk-=8}],['低调处理','风险 +14',s=>s.risk+=14],mgOpt('tap','亲自带队修补','点掉冒出来的越狱提示词。资金 -8 ×（1 − 得分），风险 -8 × 得分',(s,g)=>{s.money-=8*(1-g)*econ(s);s.risk-=8*g})]},
 {name:'论文泄露',txt:'内部技术报告被传到网上。',opts:[['顺势开源','所有对手进度 +2；你的数据产出 +15%',s=>{s.rv.forEach(r=>r.p+=2);s.m.data*=1.15}],['发律师函','资金 -6',s=>s.money-=6*econ(s)]]},
 // ---- 真实产业链（2025–2026 的真实瓶颈改编，数值为游戏设定）----
 {name:'磷化铟断供',txt:'磷化铟（InP）是光模块激光器的核心衬底材料。全球产能吃紧，交期拉到半年以上。',opts:[['高价锁定衬底','资金 -10',s=>s.money-=10*econ(s)],['改用硅光方案','研发进度 -2，风险 -3',s=>{s.p=Math.max(0,s.p-2);s.risk-=3}]]},
 {name:'CPO 良率爬坡',txt:'共封装光学（CPO）把光引擎和交换芯片封在一起，省电但难造，量产良率不及预期。',opts:[['砸钱包产线','资金 -9，研发进度 +3',s=>{s.money-=9*econ(s);s.p+=3}],['继续用可插拔光模块','失去 1 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-1)]]},
 {name:'冷却液停产',txt:'氟化液巨头退出 PFAS“永久化学品”生产，两相浸没式液冷的冷却液价格暴涨。',opts:[['囤一批冷却液','资金 -8',s=>s.money-=8*econ(s)],['改用冷板式液冷','风险 +6',s=>s.risk+=6]]},
 {name:'镓锗出口管制',txt:'镓、锗等关键矿产出口许可收紧，化合物半导体排队等料。',opts:[['走第三国渠道','资金 -6，风险 +6',s=>{s.money-=6*econ(s);s.risk+=6}],['耐心排队','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 {name:'HBM 被包圆',txt:'高带宽内存（HBM）产能被几家大厂提前包圆，新订单交期一年起。',opts:[['溢价抢货','资金 -12，研发进度 +2',s=>{s.money-=12*econ(s);s.p+=2}],['用上一代显存凑合','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 {name:'先进封装告急',txt:'2.5D 先进封装（硅中介层）产能告急，芯片流片出来了却封装不了。',opts:[['预付两年产能','资金 -10',s=>s.money-=10*econ(s)],['排队等','研发进度 -3',s=>s.p=Math.max(0,s.p-3)]]},
 {name:'变压器交期两年',txt:'大功率电力变压器交期拉到两年，新机房盖好了却通不了电。',opts:[['买二手变压器','资金 -6，风险 +5',s=>{s.money-=6*econ(s);s.risk+=5}],['先停一批机器','失去 1 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-1)]]},
 {name:'氦气短缺',txt:'中东局势紧张，氦气运输受阻。晶圆厂的冷却和检漏都离不开氦气。',opts:[['高价采购','资金 -8',s=>s.money-=8*econ(s)],['减产节约','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 {name:'光模块降价',txt:'1.6T 光模块大规模扩产，价格跳水。',opts:[['趁低价扩容','资金 -6，算力产出 +10%',s=>{s.money-=6*econ(s);s.m.gpu*=1.1}],['先观望','无事发生',s=>{}]]},
 {name:'并网审批暂停',txt:'当地电网暂停新数据中心的并网审批。',opts:[['自建燃气轮机','资金 -9，风险 +4',s=>{s.money-=9*econ(s);s.risk+=4}],['迁去电价更低的地区','失去 1 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-1)]]},
 {name:'稀土磁材涨价',txt:'稀土永磁大涨价，服务器风扇和液冷水泵的电机都跟着涨。',opts:[['照单全收','资金 -6',s=>s.money-=6*econ(s)],['改用无稀土电机','风险 +4',s=>s.risk+=4]]},
 {name:'光刻胶断供',txt:'高端光刻胶供应中断，代工厂排产延迟。',opts:[['联合采购','资金 -8',s=>s.money-=8*econ(s)],['等排产','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 // ---- 太空选址专属 ----
 {loc:'orbit',name:'太阳耀斑',txt:'太阳耀斑爆发，轨道机房里的单粒子翻转错误激增。',opts:[['上抗辐射加固','资金 -9',s=>s.money-=9*econ(s)],['靠纠错码硬扛','风险 +12',s=>s.risk+=12]]},
 {loc:'orbit',name:'太空碎片',txt:'一片碎片云正在逼近你的轨道。',opts:[['紧急变轨','资金 -8',s=>s.money-=8*econ(s)],['赌它擦肩而过','失去 2 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-2)],mgOpt('slice','亲自操控机械臂','划开飞来的碎片。资金 -8 ×（1 − 得分）；得分 80% 以上再研发进度 +1',(s,g)=>{s.money-=8*(1-g)*econ(s);if(g>=.8)s.p+=1})]},
 {loc:'orbit',name:'发射成本腰斩',txt:'可复用重型火箭再降价，每公斤入轨成本腰斩。',opts:[['加订发射','资金 -6，算力集群维护费 -15%',s=>{s.money-=6*econ(s);s.m.upgpu*=.85}],['暂不需要','无事发生',s=>{}]]},
 {loc:'moon',name:'发现水冰',txt:'月球南极永久阴影区发现水冰，可以就地制冷。',opts:[['投资开采','资金 -8，算力集群维护费 -20%',s=>{s.money-=8*econ(s);s.m.upgpu*=.8}],['暂缓','无事发生',s=>{}]]},
 {loc:'moon',name:'月尘侵入',txt:'带静电的月尘堵住了散热鳍片。',opts:[['停机清理','研发进度 -2',s=>s.p=Math.max(0,s.p-2)],['继续硬跑','风险 +10',s=>s.risk+=10],mgOpt('tap','遥控除尘机器人','点掉散热鳍片上的月尘。风险 +10 ×（1 − 得分），得分 80% 以上再研发进度 +1',(s,g)=>{s.risk+=10*(1-g);if(g>=.8)s.p+=1})]},
 {loc:'moon',name:'月夜降临',txt:'长达 14 天的月夜到来，太阳能板全部停摆。',opts:[['启用核电池','资金 -9',s=>s.money-=9*econ(s)],['降频过夜','研发进度 -3',s=>s.p=Math.max(0,s.p-3)]]},
 {loc:'mars',name:'全球沙尘暴',txt:'火星全球沙尘暴遮天蔽日，持续数周。',opts:[['启动核电备份','资金 -10',s=>s.money-=10*econ(s)],['降频运行','研发进度 -3',s=>s.p=Math.max(0,s.p-3)]]},
 {loc:'mars',name:'星际通信延迟',txt:'火星和地球的单程通信延迟最长超过 20 分钟，远程运维越来越难。',opts:[['派驻运维团队','资金 -8',s=>s.money-=8*econ(s)],['全自动运维','风险 +8',s=>s.risk+=8]]},
 {loc:'mars',name:'就地资源利用',txt:'用火星大气里的二氧化碳就地制造甲烷燃料。',opts:[['建就地燃料厂','资金 -6，算力集群维护费 -15%',s=>{s.money-=6*econ(s);s.m.upgpu*=.85}],['暂不建','无事发生',s=>{}]]},
 // ---- 地球表面专属（第 1 章）----
 {loc:'earth',name:'机房过热',txt:'热浪来袭，机柜一排排亮起高温报警。',opts:[['降频运行','研发进度 -2',s=>s.p=Math.max(0,s.p-2)],['临时加装空调','资金 -8',s=>s.money-=8*econ(s)],mgOpt('tap','亲自巡检机柜','点掉过热的机柜。资金 -8 ×（1 − 得分）；得分 80% 以上再研发进度 +1',(s,g)=>{s.money-=8*(1-g)*econ(s);if(g>=.8)s.p+=1})]},
 {name:'DDoS 攻击',txt:'有人用僵尸网络冲击你的 API，用户请求排起了长队。',opts:[['买高防服务','资金 -10',s=>s.money-=10*econ(s)],['限流硬扛','风险 +8',s=>s.risk+=8],mgOpt('slice','亲自切断攻击流量','划开飞来的攻击包。资金 -10 ×（1 − 得分），风险 -5 × 得分',(s,g)=>{s.money-=10*(1-g)*econ(s);s.risk-=5*g})]},
 {loc:'earth',good:1,name:'黑客松爆满',txt:'你办的黑客松来了一千名开发者，好几个作品当场就能上线。',opts:[['发奖金招人','免费获得 1 所研究院',s=>s.b.lab+=1],['收购最佳作品','免费获得 1 条产品线',s=>s.b.prod+=1],mgOpt('align','亲自上台评审','看准时机给作品打分。获得 ¥20 × 得分，研发进度 +2 × 得分',(s,g)=>{s.money+=20*g*econ(s);s.p+=2*g})]},
 // ---- 深海专属（第 2 章）----
 {loc:'sea',name:'海底光缆被拖断',txt:'一艘货轮在风暴里拖锚，扯断了连接岸站的海底光缆。',opts:[['租卫星链路','资金 -10',s=>s.money-=10*econ(s)],['等维修船','研发进度 -3',s=>s.p=Math.max(0,s.p-3)],mgOpt('align','派水下机器人接光纤','看准时机对准光纤。资金 -10 ×（1 − 得分）；得分 80% 以上再研发进度 +1',(s,g)=>{s.money-=10*(1-g)*econ(s);if(g>=.8)s.p+=1})]},
 {loc:'sea',name:'藤壶附着',txt:'耐压舱外的散热片长满了藤壶和海藻，散热效率直线下降。',opts:[['派潜水员清理','资金 -7',s=>s.money-=7*econ(s)],['先不管','风险 +10',s=>s.risk+=10],mgOpt('tap','遥控清洁机器人','点掉附着物。资金 -7 ×（1 − 得分），风险 -4 × 得分',(s,g)=>{s.money-=7*(1-g)*econ(s);s.risk-=4*g})]},
 {loc:'sea',name:'水母群堵塞进水口',txt:'一大群水母涌向冷却水进水口，滤网眼看就要堵死。',opts:[['停机反冲洗','研发进度 -2',s=>s.p=Math.max(0,s.p-2)],['硬扛','失去 1 台算力集群',s=>s.b.gpu=Math.max(0,s.b.gpu-1)],mgOpt('slice','开启切割格栅','划开涌来的水母。研发进度 -1.5 ～ +1.5（得分 50% 打平，越高越赚）',(s,g)=>{s.p=Math.max(0,s.p+3*g-1.5)})]},
 {loc:'sea',name:'台风过境',txt:'海面浪高十米，补给船停航一周。',opts:[['提前囤货','资金 -9',s=>s.money-=9*econ(s)],['降载运行','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 {loc:'sea',name:'舱体渗水',txt:'3 号耐压舱的密封圈老化，开始往里渗水。',opts:[['整舱更换','资金 -10',s=>s.money-=10*econ(s)],['赌还能撑一年','60%：无事发生；否则：失去 2 台算力集群和 1 座数据工厂',s=>gamble(s,.6,s=>{},s=>{s.b.gpu=Math.max(0,s.b.gpu-2);s.b.data=Math.max(0,s.b.data-1)})]]},
 {loc:'sea',good:1,name:'发现海底热泉',txt:'园区附近发现一处热液喷口，冷热温差可以发电。',opts:[['建温差电站','全部维护费 -10%',s=>s.m.up*=.9],['卖勘探数据','获得 ¥15',s=>s.money+=15*econ(s)]]},
 {loc:'sea',good:1,name:'鲸群迁徙',txt:'声呐阵列完整录下了一群座头鲸的歌声，海洋学家排队来要数据。',opts:[['开源这份数据','数据产出 +15%',s=>s.m.data*=1.15],['做成科普产品','免费获得 1 条产品线',s=>s.b.prod+=1]]},
 // ---- 低空专属（第 3 章，草稿）----
 {loc:'sky',name:'平流层急流',txt:'高空急流把你的飞艇吹离了预定空域。',opts:[['开动推进器','资金 -8',s=>s.money-=8*econ(s)],['随风漂流','研发进度 -2',s=>s.p=Math.max(0,s.p-2)]]},
 {loc:'sky',name:'雷暴云团',txt:'一团雷暴云正朝飞艇编队压过来。',opts:[['绕远路','资金 -8',s=>s.money-=8*econ(s)],['硬穿过去','风险 +12',s=>s.risk+=12],mgOpt('slice','手动驱散云团','划开逼近的雷暴云。资金 -8 ×（1 − 得分），得分 80% 以上再研发进度 +1',(s,g)=>{s.money-=8*(1-g)*econ(s);if(g>=.8)s.p+=1})]},
];
function lead(s){return s.rv.reduce((a,b)=>b.p>a.p?b:a)}
const LEVELS=['种子轮','A 轮','上市','全球竞赛','奇点前夜'];
// 选址：随关卡从地表走向深空（外观 + 专属事件，不改数值）
const LOCS={earth:{name:'地球 · 城市园区',txt:'一切从城郊的一栋旧厂房开始。'},polar:{name:'地球 · 北极圈',txt:'把机房搬到北极圈，靠冰冷的空气和水电散热。'},orbit:{name:'近地轨道',txt:'太阳能全天候供电，废热靠辐射板排向太空。小心太阳耀斑和太空碎片。'},moon:{name:'月球南极',txt:'永久阴影区接近绝对零度，是天然的冷库。月夜和月尘是最大的敌人。'},mars:{name:'火星',txt:'离地球最远的算力基地。沙尘暴和通信延迟考验你的自动化水平。'},belt:{name:'小行星带',txt:'无尽的矿产和黑暗，算力文明的边疆。'}};
const LOC_SEQ=['earth','polar','orbit','moon','mars'];
function locOf(L){return L<=LOC_SEQ.length?LOC_SEQ[L-1]:'belt'}
const LOC_EV={orbit:['orbit'],moon:['moon'],mars:['mars'],belt:['orbit','mars'],sea:['sea'],sky:['sky'],earth:['earth'],polar:['earth']};
function levelName(L){return L<=LEVELS.length?LEVELS[L-1]:'无尽 '+(L-LEVELS.length)}
const DIFFK=(typeof process!=='undefined'&&process.env.DK)?process.env.DK.split(',').map(Number):[.78,1.0,1.09,1.15,1.21];function diffMult(d){return DIFFK[d]||1}
function rivalMult(L){const k=+(typeof process!=="undefined"&&process.env.RS)||.08,n=LEVELS.length;return L<=n?1+k*(L-1):1+k*(n-1)+(+(typeof process!=="undefined"&&process.env.RE)||.03)*(L-n)}
const PERKS=[
 {id:'p1',name:'天使投资人',txt:'每关开局资金 +¥5000万',f:s=>s.money+=50},
 {id:'p2',name:'显卡库存',txt:'开局多 2 台算力集群',f:s=>s.b.gpu+=2},
 {id:'p3',name:'名校校友',txt:'开局多 1 所研究院，研究院产出 +10%',f:s=>{s.b.lab++;s.m.lab*=1.1}},
 {id:'p4',name:'数据护城河',txt:'开局多 1 座数据工厂，数据产出 +10%',f:s=>{s.b.data++;s.m.data*=1.1}},
 {id:'p5',name:'精益运营',txt:'全部维护费 -12%',f:s=>s.m.up*=.88},
 {id:'p6',name:'复购飞轮',txt:'产品线收入 +15%',f:s=>s.m.inc*=1.15},
 {id:'p7',name:'技术洁癖',txt:'研发速度 +6%',f:s=>s.m.prog*=1.06},
 {id:'p8',name:'监管关系',txt:'风险增速 -20%，开局风险 0',f:s=>{s.m.risk*=.8;s.risk=0}},
 {id:'p9',name:'批量采购',txt:'所有建筑价格 -8%',f:s=>{s.m.cgpu*=.92;s.m.cdata*=.92;s.m.clab*=.92;s.m.cprod*=.92}},
 {id:'p10',name:'行业预言家',txt:'每年战略卡多看 1 张（4 选 1）',f:s=>s.m.extra=1}
];
const FOUNDERS=[
 {id:'f0',name:'普通创业者',txt:'没有特殊规则，适合第一次玩。',f:s=>{}},
 {id:'f1',name:'技术狂人',txt:'研发速度 +15%，产品线收入 -15%。',f:s=>{s.m.prog*=1.15;s.m.inc*=.85}},
 {id:'f2',name:'连续创业者',txt:'开局资金 +¥8000万，研究院价格 +25%。',f:s=>{s.money+=80;s.m.clab*=1.25}},
 {id:'f3',name:'前监管官员',txt:'风险增速 -50%，算力产出 -3%。',f:s=>{s.m.risk*=.5;s.m.gpu*=.97}},
 {id:'f4',name:'开源布道者',txt:'对手研发速度 -6%；你的数据产出 +20%，产品线收入 -15%。',f:s=>{s.m.rival*=.94;s.m.data*=1.2;s.m.inc*=.85}},
 {id:'f5',name:'发布狂人',txt:'发布加成蓄满快一倍；产品线收入 -10%。',f:s=>{s.m.holdT=(s.m.holdT||1)*.5;s.m.inc*=.9}}
];
// ===== 局间解锁：解锁的是“更多选择”，不是更强的数值 =====
// m 是界面保存的成绩：{best 单局最高关, clears 单局通关次数, seen 已见结局, allNodes 一关抢下全部节点, maxRels 单关最多发布次数}
const UNLOCKS=[
 {id:'u1',txt:'通过第 2 关',test:m=>(m.best||0)>=2,founders:['f2'],cards:[]},
 {id:'u2',txt:'通过第 3 关',test:m=>(m.best||0)>=3,founders:['f3'],cards:['r2']},
 {id:'u3',txt:'单关发布模型 8 次',test:m=>(m.maxRels||0)>=8,founders:[],cards:['r10']},
 {id:'u4',txt:'一关里抢下全部 3 个抢先节点',test:m=>!!m.allNodes,founders:[],cards:['r5']},
 {id:'u5',txt:'以「对齐先驱」结局赢下一关',test:m=>!!(m.seen&&m.seen.safe),founders:[],cards:['r8']},
 {id:'u6',txt:'通关任意一章',test:m=>(m.clears||0)>=1,founders:['f4'],cards:['k5']},
 {id:'u7',txt:'见过 5 种不同结局',test:m=>Object.keys(m.seen||{}).length>=5,founders:['f5'],cards:[]}
];
function lockedCards(m){return UNLOCKS.filter(u=>!u.test(m||{})).flatMap(u=>u.cards)}
function lockedFounders(m){return UNLOCKS.filter(u=>!u.test(m||{})).flatMap(u=>u.founders)}
const DIFFS=['简单','普通','困难','噩梦','地狱'];
const MODS=[
 {id:'calm',name:'平稳之年',txt:'没有特殊规则。',f:s=>{}},
 {id:'ban',name:'芯片禁运',txt:'算力集群价格 ×1.35。',f:s=>s.m.cgpu*=1.35},
 {id:'winter',name:'资本寒冬',txt:'产品线收入 -30%，开局资金 +¥4000万。',f:s=>{s.m.inc*=.7;s.money+=40}},
 {id:'wave',name:'开源浪潮',txt:'你的数据产出 +35%；对手研发速度 +5%。',f:s=>{s.m.data*=1.35;s.m.rival*=1.05}},
 {id:'storm',name:'监管风暴',txt:'风险增速 ×1.4，安全路线的卡更容易出现。',f:s=>{s.m.risk*=1.4;s.m.favor='safe'}},
 {id:'migr',name:'人才大迁徙',txt:'研究院价格 -35%，人才产出 +10%。',f:s=>{s.m.clab*=.65;s.m.lab*=1.1}},
 {id:'power',name:'电力过剩',txt:'算力集群维护费 -45%。',f:s=>s.m.upgpu*=.55},
 {id:'bubble',name:'AI 泡沫',txt:'你的开局资金 +¥1亿；对手研发速度 +6%。',f:s=>{s.money+=100;s.m.rival*=1.06}},
 {id:'chaos',name:'多事之秋',txt:'突发事件频率翻倍。',f:s=>{s.m.evGap=.5}}
];

// ===== 章节：同一个游戏里按科技发展顺序解锁（地表 → 深海 → 低空 → 太空 → 月球 → 火星…）=====
// 一章 = 一局 3 关（约 5 分钟）。每章换一条“章节规则”和专属事件。base = 第 1 关的难度档位（对手速度 ×(1 + 0.08 × 档位)）
// ready：2 完整，1 草稿（可玩，规则/事件还会改），0 敬请期待
const CHAPTERS=[
 {id:'surface',n:1,icon:'🏙',name:'地球表面',env:'earth',ready:2,base:0,levels:['车库创业','种子轮','A 轮'],
  txt:'一切从城郊的一栋旧厂房开始。电网、芯片、人才，全在地面上抢。',feat:'标准规则，适合上手。地面专属事件：机房过热、黑客松。',f:s=>{}},
 {id:'sea',n:2,icon:'🌊',name:'深海',env:'sea',ready:2,base:3,levels:['海底试点舱','深海集群','洋中脊网络'],
  txt:'把机房沉进海底：海水是免费的冷却液，但每个舱都要扛住几十个大气压。',
  feat:'海水冷却：算力集群维护费 -50%，算力集群带来的风险 -30%。耐压舱：所有建筑造价 +15%。潮汐发电：每 30 秒自动获得 6 秒的产品收入。',
  f:s=>{s.m.upgpu*=.5;s.m.gpuRisk=(s.m.gpuRisk||1)*.7;s.m.costMul=(s.m.costMul||1)*1.15;s.m.tide=30;s.m.tideSec=6}},
 {id:'sky',n:3,icon:'🎈',name:'低空',env:'sky',ready:1,base:4.5,levels:['平流层飞艇','高空基站','云端舰队'],
  txt:'二十公里高的平流层飞艇：阳光不被云挡，稀薄的冷空气帮你散热。',feat:'全天光伏：产品线收入 +20%。高空多变：突发事件间隔缩短 25%。',
  f:s=>{s.m.inc*=1.2;s.m.evGap=(s.m.evGap||1)*.75}},
 {id:'orbit',n:4,icon:'🛰',name:'近地轨道',env:'orbit',ready:1,base:5.5,levels:['轨道试验星','算力星座','太空数据港'],
  txt:'太阳能全天候供电，废热靠辐射板排向太空。',feat:'太阳能全天候：全部维护费 -25%。火箭运费：算力集群造价 +25%。',
  f:s=>{s.m.up*=.75;s.m.cgpu*=1.25}},
 {id:'moon',n:5,icon:'🌕',name:'月球',env:'moon',ready:1,base:6.5,levels:['南极基地','永久阴影区','月面城市'],
  txt:'永久阴影区接近绝对零度，是天然的冷库。',feat:'天然冷库：算力产出 +20%。远离地球：数据产出 -15%。',
  f:s=>{s.m.gpu*=1.2;s.m.data*=.85}},
 {id:'mars',n:6,icon:'🔴',name:'火星',env:'mars',ready:0,base:8.5,levels:['登陆场','火星城','双星网络'],
  txt:'离地球最远的算力基地。',feat:'敬请期待。',f:s=>{}}
];
const CH_RUN=3;
function chMult(ch,L,gi){const k=+(ENV.RS||.08);return 1+k*(gi!=null?gi:ch.base+L-1)}
function chOf(id){return CHAPTERS.find(c=>c.id===id)||CHAPTERS[0]}
// 章节解锁：通关上一章（任意难度）
function chOpen(id,m){const i=CHAPTERS.findIndex(c=>c.id===id);if(i<=0)return true;const c=CHAPTERS[i];return c.ready>0&&((m||{}).chClear||{})[CHAPTERS[i-1].id]!=null}

// ===== 局外永久成长：用「专利」升级科技（每关都生效；每日挑战不生效，保证人人同一条件）=====
const TECH=[
 {id:'prog',name:'基础研究',max:5,cost:[30,50,75,105,140],txt:l=>'研发力 +'+(3*l)+'%',f:(s,l)=>s.m.prog*=1+.03*l},
 {id:'cash',name:'天使人脉',max:5,cost:[20,35,55,80,110],txt:l=>'每关开局资金 +'+(15*l)+'%',f:(s,l)=>s.money*=1+.15*l},
 {id:'inc',name:'商业化团队',max:5,cost:[25,40,60,85,115],txt:l=>'产品线收入 +'+(5*l)+'%',f:(s,l)=>s.m.inc*=1+.05*l},
 {id:'safe',name:'安全文化',max:3,cost:[25,45,70],txt:l=>'风险增速 -'+(8*l)+'%',f:(s,l)=>s.m.risk*=1-.08*l},
 {id:'rel',name:'发布工程',max:3,cost:[30,55,85],txt:l=>'发布加成上限 +'+(10*l)+'%',f:(s,l)=>s.m.relMax=(s.m.relMax||0)+.1*l},
 {id:'campus',name:'预制园区',max:2,cost:[40,90],txt:l=>'每关开局多 '+l+' 座数据工厂和 '+l+' 所研究院',f:(s,l)=>{s.b.data+=l;s.b.lab+=l}},
 {id:'reroll',name:'情报网',max:2,cost:[50,100],txt:l=>'每关可以把战略卡换一批 '+l+' 次',f:(s,l)=>s.rerolls=(s.rerolls||0)+l},
 {id:'scout',name:'猎头网络',max:1,cost:[80],txt:()=>'过关选天赋时多看 1 个（4 选 1）',f:()=>{}}
];
function techCost(id,l){const t=TECH.find(x=>x.id===id);return l<t.max?t.cost[l]:null}
function applyTech(s,tl){TECH.forEach(t=>{const l=Math.min(t.max,(tl||{})[t.id]||0);if(l)t.f(s,l)})}
// 专利收入：过一关 6 + 3×章节序号，抢先节点每个 +2；首次通关一章 +30 + 10×章节序号，再次通关 +8；难度越高 ×(1 + 0.25×难度)
function patentGain(o){const c=chOf(o.ch);let g=0;if(o.win)g+=6+3*c.n;g+=2*(o.nodes||0);if(o.chClear)g+=o.first?30+10*c.n:8;return Math.round(g*(1+.25*(o.diff||0)))}
function reroll(s){if(!s.choice||s.choice.kind!=='pick'||!(s.rerolls>0))return false;s.rerolls--;const old=s.choice.cards;s.choice.cards=draw3(s,old);return true}

// ===== 每日挑战：同一天所有人同一个种子（同一章节、创始人、天赋、规则、对手、卡牌和事件序列），只打 1 关 =====
function dailyKey(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function hashStr(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)%2147483645+1}
function dailySetup(key){let x=hashStr('agi-daily-'+key);const r=()=>(x=x*16807%2147483647)/2147483647;r();r();
 const chs=CHAPTERS.filter(c=>c.ready>=2),ch=chs[Math.floor(r()*chs.length)];const fd=FOUNDERS[Math.floor(r()*FOUNDERS.length)].id;
 const pool=PERKS.map(p=>p.id).filter(id=>id!=='p10'),perks=[];while(perks.length<2)perks.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
 const mod=pickMod(2,r());const rivals=pickRivals(r);return {key,ch:ch.id,founder:fd,perks,mod,rivals,seed:Math.floor(r()*2147483640)+1,gi:2,diff:1,level:1}}
function dailyGame(d,extra){return newGame(d.seed,Object.assign({level:1,ch:d.ch,gi:d.gi,diff:d.diff,founder:d.founder,perks:d.perks,mod:d.mod,rivals:d.rivals,locked:UNLOCKS.flatMap(u=>u.cards)},extra||{}))}
// 成绩：公开进度 ×10 + 抢先节点 ×200；赢了再 +1000，并且越早实现 AGI 越高（比第 10 年早 1 秒 +3）
function dailyScore(s){const win=!!(s.over&&s.over.why==='win'),nodes=(s.nodes||[]).filter(x=>x==='me').length;const p={prog:Math.round(Math.min(100,s.p)*10),nodes:nodes*200,win:win?1000:0,speed:win?Math.max(0,Math.round((600-s.t)*3)):0};p.total=p.prog+p.nodes+p.win+p.speed;return p}
function newGame(seed,opt){
  opt=opt||{};const L=opt.level||1;
  const ch=opt.ch?CHAPTERS.find(c=>c.id===opt.ch):null;const s=newGame0(seed);s.level=L;s.loc=ch?ch.env:locOf(L);s.ch=ch?ch.id:null;if(opt.rivals)opt.rivals.forEach((ix,k)=>{const q=RIVAL_POOL[ix];if(q&&s.rv[k]){s.rv[k].name=q.name;s.rv[k].city=q.city}});s.diff=opt.diff||0;s.locked=opt.locked||[];s.rv.forEach(r=>r.base*=(ch?chMult(ch,L,opt.gi):rivalMult(L))*diffMult(s.diff));{const d=s.diff;s.m.inc*=[1.4,1.1,1.1,1.1,1.1][d]||1;s.money*=[2,1.3,1.3,1.3,1.3][d]||1;s.m.risk*=[.7,1,1,1,1][d]||1}
  const fd=FOUNDERS.find(x=>x.id===opt.founder)||FOUNDERS[0];fd.f(s);s.founder=fd.id;
  (opt.perks||[]).forEach(id=>{const p=PERKS.find(x=>x.id===id);if(p)p.f(s)});
  const md=MODS.find(x=>x.id===opt.mod)||MODS[0];md.f(s);s.mod=md.id;if(opt.mod2){const m2=MODS.find(x=>x.id===opt.mod2);if(m2){m2.f(s);s.mod2=m2.id}}if(opt.boss){s.boss=1;s.rv[0].base*=1.06;s.rv[0].name+='（霸主）'}
  if(ch)ch.f(s);
  if(opt.tech)applyTech(s,opt.tech);
  if(opt.variant==='B')s.vB=1;
  if(s.m.evGap)s.nextEvent=22;
  return s;
}
function pickMod(L,r,avoid){if(L===1)return 'calm';const pool=MODS.slice(1).filter(m=>!(avoid||[]).includes(m.id));return pool[Math.floor((r??Math.random())*pool.length)].id}
function newGame0(seed){
  return {t:0,p:0,money:+(((typeof process!=='undefined'&&process.env)&&process.env.M0)||100),risk:5,b:{gpu:1,data:1,lab:1,prod:1},
    m:{gpu:1,data:1,lab:1,inc:1,prog:1,risk:1,rival:1,up:1,upgpu:1,cgpu:1,cdata:1,clab:1,cprod:1,flat:0,scaleLaw:0,eco:0,extra:0,evGap:0,favor:'',dYear:1,dBuild:1,dFund:1,dEvent:1},
    rv:RIVALS.map(r=>({name:r.name,base:r.base,col:r.col,p:0,pend:0,el:0,cyc:0,at:0,boost:1})),
    pend:0,hold:0,rels:0,nodes:[null,null,null],news:[],
    picks:[],tags:{},trig:{year:[],build:[],event:[],release:[]},nextYear:YEAR_SEC,nextEvent:40,broke:0,over:null,choice:null,
    seed:seed||((Date.now()%2147483646)+1),usedEv:[]};
}
function rnd(s){s.seed=s.seed*16807%2147483647;return (s.seed-1)/2147483646}
function cost(s,k){const c={gpu:'cgpu',data:'cdata',lab:'clab',prod:'cprod'}[k];return BLD[k].base*Math.pow(BLD[k].grow,s.b[k])*s.m[c]*(s.m.costMul||1)}
const MSTEP=[10,20,30,50,75,100,150,200,250,300,400,500];
function msMul(n){let m=1;for(const x of MSTEP)if(n>=x)m*=2;return m}
function nextMs(n){for(const x of MSTEP)if(n<x)return x;return null}
const RK=+(ENV.RK||3e-5),BALK=+(ENV.BALK||1.5);
// v0.2 可逆接单：产品线每 10 条一组，可以把若干组切到「内部试用」：不赚钱，也不占算力。切换后锁到下次年度评审
const TRIAL_GROUP=10;
function trialGroups(s){return Math.min(s.trial||0,Math.floor(s.b.prod/TRIAL_GROUP))}
function activeProd(s){return s.b.prod-TRIAL_GROUP*trialGroups(s)}
function trialLocked(s){return s.t<(s.trialLock||0)}
function setTrial(s,n){if(s.over||trialLocked(s))return false;n=Math.max(0,Math.min(Math.floor(s.b.prod/TRIAL_GROUP),n|0));if(n===(s.trial||0))return false;s.trial=n;s.trialLock=s.nextYear;s.trialSw=(s.trialSw||0)+1;return true}
function trialPreview(s,n){const t0=s.trial;s.trial=n;const a=stats(s);s.trial=t0;return a}
function stats(s){
  const mg=msMul(s.b.gpu),md=msMul(s.b.data),ml=msMul(s.b.lab),mp=msMul(s.b.prod),act=activeProd(s);
  const C=Math.max(0,s.b.gpu*10*mg*s.m.gpu-act*3*Math.sqrt(mp)*(s.m.serve||1)), D=(s.b.data*8*md+2)*s.m.data*(s.m.flyw?1+Math.min(.45,.015*s.b.prod):1), T=(s.b.lab*6*ml+1)*s.m.lab;
  // 研发力 = 三项的平均值 × 均衡度 × 各种加成。建一座就涨一截，卡上写 +20% 研发力就是真的 +20%
  const nC=C,nD=D*1.25,nT=T*5/3,avg=(nC+nD+nT)/3,geo=Math.cbrt(Math.max(.01,nC)*Math.max(.01,nD)*Math.max(.01,nT));
  const bal=avg>0?Math.min(1,geo/avg):1;
  let pm=s.m.prog; if(s.m.scaleLaw)pm*=1+Math.min(.6,.03*Math.floor(s.b.gpu/4)); if(s.m.eco)pm*=1+Math.min(.5,.01*s.b.prod);
  if(s.m.riskPow)pm*=1+Math.min(.45,.006*s.risk);
  for(const k in s.tags)if(s.tags[k]>=3)pm*=1.1;
  const power=avg*Math.pow(bal,BALK)*pm;
  const rate=power*RK;
  const trust=riskTrust(s);const inc=(1.1*act*mp*s.m.inc+.45)*trust+s.m.flat;
  // 维护费：同类建筑每过一个数量里程碑，这类的单座维护费 -15%（量大从优）
  const ud=n=>Math.pow(.85,MSTEP.filter(x=>n>=x).length);
  const up=(s.b.gpu*.32*s.m.upgpu*ud(s.b.gpu)+s.b.data*.13*ud(s.b.data)+s.b.lab*.22*ud(s.b.lab)+s.b.prod*.08*ud(s.b.prod))*s.m.up*.72;
  const riskRate=(.007*s.b.gpu*(s.m.gpuRisk||1)+.003*act)*s.m.risk-.004*s.b.lab;
  return {C,D,T,power,bal,rate,inc,up,net:inc-up,riskRate,trust,incChance:incidentChance(s)};
}
// 风险分档：越高，产品收入越低，并有概率发生事故
function riskTrust(s){return s.risk<=50?1:Math.max(.6,1-(s.risk-50)/125)}
function incidentChance(s){return s.risk<25?0:Math.min(.45,Math.pow((s.risk-25)/75,1.5)*.45)}
const INCIDENTS=[
 {name:'数据泄露',txt:'资金 -12%',f:s=>s.money-=Math.max(5,Math.abs(s.money)*.12)},
 {name:'模型事故',txt:'研发进度 -3',f:s=>s.p=Math.max(0,s.p-3)},
 {name:'服务宕机',txt:'失去 1 条产品线',f:s=>s.b.prod=Math.max(0,s.b.prod-1)},
 {name:'监管罚单',txt:'资金 -10%',f:s=>s.money-=Math.max(10,Math.abs(s.money)*.1)},
 {name:'舆论危机',txt:'所有对手趁机追赶，进度 +3',f:s=>s.rv.forEach(r=>r.p+=3)}
];
function riskTier(s){return s.risk<25?'安全':s.risk<50?'关注':s.risk<75?'警戒':'危险'}
const RQ=+(ENV.RQ||1),RIVK=+(ENV.RIVK||1);
function rivalRate(s,r){return RIVK*TEMPO*2*r.base*Math.pow(1+s.t/RGROW,RQ)*s.m.rival*(r.boost||1)}
function buy(s,k){const c=cost(s,k);if(s.over||s.choice||s.money<c)return false;s.money-=c;s.b[k]++;runTrig(s,'build',k,c);return true}
function buyN(s,k,n){let i=0;while(i<n&&buy(s,k))i++;return i}
function costN(s,k,n){let t=0;const b=s.b[k];for(let i=0;i<n;i++){t+=cost(s,k);s.b[k]++}s.b[k]=b;return t}
function draw3(s,avoid){const y=Math.max(1,Math.round(s.t/YEAR_SEC));const w=tierWeights(y);const pool=CARDS.filter(c=>!s.picks.includes(c.id)&&!(avoid||[]).includes(c.id)&&!(s.locked||[]).includes(c.id)&&w[c.tier-1]>0);const out=[];
 if(s.m.favor){const fi=pool.findIndex(c=>c.tag===s.m.favor);if(fi>=0)out.push(pool.splice(fi,1)[0].id)}
 while(out.length<3+(s.m.extra||0)&&pool.length){let tot=0;pool.forEach(c=>tot+=w[c.tier-1]);let r=rnd(s)*tot,j=0;for(;j<pool.length-1;j++){r-=w[pool[j].tier-1];if(r<=0)break}out.push(pool.splice(j,1)[0].id)}return out}
// ===== 发布模型 =====
// 研发先变成“训练量”，你按「发布」才会变成公开进度。攒得越久加成越高（最多 +50%），
// 但任何一家对手发布模型，你攒的加成会被砍掉一半。发布还会带来一笔产品收入（距上次发布每过 1 秒 = 0.2 秒收入，最多算 60 秒）。
const CONTRACT=+(ENV.CONTRACT||8);
const REL={max:+(ENV.RMAX||.5),hold:+(ENV.RHOLD||24),inc:+(ENV.RINC||.2),rival:1.3,zone:.7,cut:+(ENV.RCUT||.5)};
function relBonus(s){return Math.max(s.m.relMin||1,1+(REL.max+(s.m.relMax||0))*Math.min(1,(s.hold||0)/(REL.hold*(s.m.holdT||1))))}
function relFull(s){return (s.hold||0)>=REL.hold*(s.m.holdT||1)}
function news(s,x){s.news=s.news||[];x.t=s.t;s.news.push(x);if(s.news.length>30)s.news.shift()}
function release(s,auto){if(s.over||(s.choice&&!auto)||!(s.pend>0))return 0;const b=relBonus(s),g=s.pend*b;s.p+=g;s.pend=0;s.hold=0;
 const cash=REL.inc*stats(s).inc*Math.min(60,s.t-(s.lastRel||0))*b;s.lastRel=s.t;s.money+=cash;s.rels=(s.rels||0)+1;
 // v0.2：「发布时」效果按合同份数结算：每发布 CONTRACT 点进度算 1 份，余数留到下次（拆开发不会多拿）
 s.relAcc=(s.relAcc||0)+g;const k=Math.floor(s.relAcc/CONTRACT+1e-9);s.relAcc-=k*CONTRACT;for(let i=0;i<k;i++)runTrig(s,'release',g,b);news(s,{type:'rel',g,b,cash,auto:!!auto,k,acc:s.relAcc});checkNodes(s);
 if(s.p>=100){s.p=100;end(s,'win')}return g}
// 抢先节点：谁的公开进度先到，谁拿奖励
const NODES=[{at:25,name:'首个多模态模型',txt:'获得 25 秒的产品收入'},{at:50,name:'首个自主智能体',txt:'本关研发力 +10%'},{at:75,name:'首个自我改进系统',txt:'所有对手攒的训练量清零，风险 -10'}];
const NODE_RIVAL='抢到的对手本关研发速度 +6%';
// 节点奖励（f=1 全额，0.5 半额）
function nodeReward(s,i,f){if(i===0)s.money+=25*f*stats(s).inc;else if(i===1)s.m.prog*=1+.1*f;else{s.rv.forEach(r=>r.pend*=1-f);s.risk=Math.max(0,s.risk-10*f)}}
// B 组「同节点竞争」：对手先到后 NODE_FOLLOW 游戏秒内你跟进，拿半额奖励（同一时刻双方各半）；你先到后对手跟进，对手拿半额加速
const NODE_FOLLOW=11.4;
function checkNodes(s){s.nodeT=s.nodeT||[];s.nodeF=s.nodeF||[];NODES.forEach((n,i)=>{
 if(s.nodes[i]!==null&&s.nodes[i]!==undefined){if(!s.vB||s.nodeF[i])return;const dt=s.t-s.nodeT[i];if(dt>NODE_FOLLOW)return;
  if(s.nodes[i]!=='me'&&s.p>=n.at){s.nodeF[i]='me';nodeReward(s,i,.5);news(s,{type:'node',i,me:1,follow:1,same:dt<=0})}
  else if(s.nodes[i]==='me'){const r=s.rv.findIndex(x=>x.p>=n.at);if(r>=0){s.nodeF[i]=r;s.rv[r].boost=(s.rv[r].boost||1)*1.03;news(s,{type:'node',i,me:0,r,follow:1})}}return}
 if(s.p>=n.at){s.nodes[i]='me';s.nodeT[i]=s.t;nodeReward(s,i,s.vB&&s.rv.some(x=>x.p>=n.at)?.5:1);news(s,{type:'node',i,me:1});return}
 const r=s.rv.findIndex(x=>x.p>=n.at);if(r>=0){s.nodes[i]=r;s.nodeT[i]=s.t;s.rv[r].boost=(s.rv[r].boost||1)*1.06;news(s,{type:'node',i,me:0,r})}})}
function rivalCycle(s,r,first){r.delayed=0;r.cyc=30+rnd(s)*20;r.el=first?rnd(s)*r.cyc*.5:0;r.at=(REL.zone+(1-REL.zone)*rnd(s))*r.cyc}
// 对手是否进入“即将发布”区（界面会闪烁提醒）
function rivalZone(r){return r.cyc>0&&r.el>=REL.zone*r.cyc}
function step(s,dt){
  if(s.over||s.choice)return;
  const st=stats(s);
  s.t+=dt; s.pend=(s.pend||0)+st.rate*dt; s.hold=(s.hold||0)+dt; s.money+=st.net*dt; s.risk=Math.max(0,s.risk+st.riskRate*dt);
  s.rv.forEach((r,ix)=>{if(!r.cyc)rivalCycle(s,r,1);r.pend=(r.pend||0)+rivalRate(s,r)*dt;r.el+=dt;
   if(r.el>=r.at){const g=r.pend*REL.rival;r.p+=g;r.pend=0;rivalCycle(s,r);if(!s.m.steady&&!s.vB)s.hold*=REL.cut;if(s.m.copy)s.pend+=g*s.m.copy;news(s,{type:'rrel',r:ix,g,steady:!!s.m.steady});checkNodes(s)}});
  if(s.money<0)s.broke+=dt;else s.broke=0;
  s.nextRisk=(s.nextRisk??10)-dt;if(s.nextRisk<=0){s.nextRisk=10;if(rnd(s)<incidentChance(s)){const it=INCIDENTS[Math.floor(rnd(s)*INCIDENTS.length)];it.f(s);s.incidents=(s.incidents||[]);s.incidents.push(it.name);s.lastIncident={name:it.name,txt:it.txt,t:s.t}}}
  // 训练量已经够实现 AGI：自动发布
  if(s.p+s.pend*relBonus(s)>=100){release(s,1);if(s.over)return}
  if(s.p>=100){s.p=100;return end(s,'win')}
  const L=lead(s); if(L.p>=100)return end(s,'rival');
  if(s.broke>=15)return end(s,'broke');
  if(s.risk>=100){s.crises=(s.crises||0)+1;const lost=s.money>0?s.money*.25:0;s.money-=lost;s.p=Math.max(0,s.p-6);s.risk=60;s.lastIncident={name:'风险失控',txt:'资金 -25%，研发进度 -6，风险回落到 60',t:s.t};s.incidents=(s.incidents||[]);s.incidents.push('风险失控')}
  if(s.m.tide){s.nextTide=(s.nextTide??s.m.tide)-dt;if(s.nextTide<=0){s.nextTide=s.m.tide;const c=s.m.tideSec*st.inc;s.money+=c;news(s,{type:'tide',cash:c})}}
  if(s.t>=s.nextYear){s.nextYear+=YEAR_SEC;runTrig(s,'year');s.choice={kind:'pick',cards:draw3(s)};return}
  if(s.t>=s.nextEvent){s.nextEvent+=(45+rnd(s)*20)*(s.m.evGap||1);const okE=i=>!EVENTS[i].loc||(LOC_EV[s.loc]||[]).includes(EVENTS[i].loc);let pool=EVENTS.map((e,i)=>i).filter(i=>okE(i)&&!s.usedEv.includes(i));if(!pool.length){s.usedEv=[];pool=EVENTS.map((e,i)=>i).filter(okE)}const own=pool.filter(i=>EVENTS[i].loc);if(own.length&&rnd(s)<.45)pool=own;const i=pool[Math.floor(rnd(s)*pool.length)];s.usedEv.push(i);s.choice={kind:'event',ev:i}}
}
// 买到最多：safe=true 时不会把每秒净收入买成负数（产品线不受限制，它本身赚钱）
function maxBuy(s,k,safe){const b=s.b[k],m0=s.money;let n=0,t=0;while(n<200){const c=cost(s,k);if(t+c>m0)break;s.b[k]++;if(safe&&k!=='prod'&&stats(s).net<0){s.b[k]--;break}t+=c;n++}s.b[k]=b;return n}
// 预览：选这张卡后研发力 / 每秒净收入会变多少（界面显示在卡上）
function previewCard(s,id){const c=CARDS.find(x=>x.id===id);const t=JSON.parse(JSON.stringify(s));t.choice=null;t.news=[];const a=stats(t);c.f(t);const b=stats(t);return {power:a.power>0?b.power/a.power-1:0,net:b.net-a.net,money:t.money-s.money}}
function skipReward(s){return Math.max(10,stats(s).inc*20)}
function choose(s,i,mg){
  const ch=s.choice;if(!ch)return;s.lastRoll=null;
  if(i===-1){s.money+=skipReward(s);s.skips=(s.skips||0)+1;s.choice=null;return}
  if(ch.kind==='pick'){const c=CARDS.find(x=>x.id===ch.cards[i]);c.f(s);s.picks.push(c.id);s.tags[c.tag]=(s.tags[c.tag]||0)+1}
  else{EVENTS[ch.ev].opts[i][2](s,mg==null?.5:Math.max(0,Math.min(1,mg)));runTrig(s,'event')}
  s.risk=Math.max(0,s.risk);s.choice=null;
}
function topTag(s){let k=null,n=0;for(const t in s.tags)if(s.tags[t]>n){n=s.tags[t];k=t}return k}
const ENDINGS={
  scale:['算力之王','你用最多的芯片、最大的模型，第一个敲开了 AGI 的大门。'],
  eff:['以小博大','别人在堆卡，你在抠效率。最省钱的实验室，赢下了最贵的比赛。'],
  open:['开源之火','你把权重交给了全世界，全世界帮你跑完了最后一公里。'],
  safe:['对齐先驱','你没有最快的模型，但你造出了第一个让人放心的 AGI。'],
  biz:['商业帝国','产品养研发，研发养产品。你的 AGI 一上线就有十亿用户。'],
  none:['不忘初心','董事会的每一份战略建议你都退了回去。你只按自己的想法做，结果第一个做成了。'],
  danger:['危险的胜利','你赢了，但风险表已经接近红线。没人确定接下来会发生什么。'],
  rival:['被抢先一步','{r} 抢先宣布实现 AGI。你的实验室成了历史书里的一个脚注。'],
  broke:['资金链断裂','账上连续一个季度是负数，董事会按下了停止键。'],
  risk:['监管叫停','风险失控，监管部门连夜叫停了你的全部训练任务。']
};
function end(s,why){
  let key=why;
  if(why==='win')key=s.risk>=70?'danger':(topTag(s)||'none');
  const e=ENDINGS[key];
  s.over={why,key,title:e[0],txt:e[1].replace('{r}',lead(s).name),year:START_YEAR+Math.floor(s.t/YEAR_SEC),q:Math.floor((s.t%YEAR_SEC)/15)+1};
}
if(typeof module!=='undefined')module.exports={CONTRACT,setTrial,trialPreview,trialGroups,activeProd,trialLocked,TRIAL_GROUP,UNLOCKS,dailyGame,CHAPTERS,CH_RUN,chMult,chOf,chOpen,TECH,techCost,applyTech,patentGain,reroll,dailyKey,dailySetup,dailyGame,dailyScore,MG,REL,relBonus,relFull,release,NODES,NODE_RIVAL,rivalZone,maxBuy,previewCard,UNLOCKS,lockedCards,lockedFounders,RIVAL_POOL,pickRivals,LOCS,locOf,econ,msMul,nextMs,diffMult,fundAmt,KW,tierWeights,INCIDENTS,riskTier,incidentChance,riskTrust,pickMod,MODS,FOUNDERS,DIFFS,newGame,step,buy,buyN,costN,PERKS,LEVELS,levelName,choose,stats,cost,CARDS,EVENTS,BLD,lead};
