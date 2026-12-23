// ===== 2.5D 实验室园区（V0.4.0）=====
// 四个分区围着中央 AGI 核心：后=算力，前=数据，左=研究，右=产品。
// 每买一座：1–9 座各出现一栋小设施，11–19、21–29 逐栋升级；10/20/30/50/75/100 里程碑（产出 ×2）升级地标。只读状态，不影响玩法。
const S3=(()=>{
 if(!window.THREE||!Kit3D)return null;
 const T=THREE,box=document.getElementById('scene3d');let W=box.clientWidth||400,H=box.clientHeight||300;
 let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(W,H);r.setClearColor(0,0);r.outputEncoding=T.sRGBEncoding;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
 r.domElement.setAttribute('aria-hidden','true');box.prepend(r.domElement);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hex=c=>new T.Color(c).convertSRGBToLinear(),COL=Kit3D.COL,KEYS=['gpu','data','lab','prod'];
 const sc=new T.Scene();sc.fog=new T.Fog(0x3b2a7a,74,128);
 const cam=new T.OrthographicCamera(-1,1,1,-1,1,260);let ang=Math.PI/4,zoom=12,zoomT=12,shake=0,inset={top:0,bottom:0,left:0};
 const hemi=new T.HemisphereLight(0xb9b0ff,0x4a2d80,.95);sc.add(hemi);
 const sun=new T.DirectionalLight(0xffe0c8,1.15);sun.position.set(-16,34,22);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:4,far:90});sun.shadow.bias=-.0012;sun.shadow.normalBias=.05;sun.shadow.radius=3;sc.add(sun);
 const rim=new T.DirectionalLight(0x5fd0ff,.45);rim.position.set(24,14,-18);sc.add(rim);
 const coreLight=new T.PointLight(0x59e8ff,1.2,26,1.6);coreLight.position.set(0,5,0);sc.add(coreLight);
 // 柔光贴图（代替昂贵的全屏泛光）
 const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),k=g.createRadialGradient(32,32,0,32,32,32);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.3,'rgba(255,255,255,.45)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const halo=(c,s,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:softTex,color:hex(c),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(s,s,1);return m};
 const pool=(c,s,o)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:softTex,color:hex(c),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.scale.set(s,s,1);return m};
 // ---- 选址环境 ----
 const ENV={
  earth:{fog:0x4a2f8f,hemi:[0xc2b6ff,0x57308c],sun:0xffd9c0,plate:0x5a4fb0,edge:0xff5fd2,road:0x2f2a6b,out:'city',tone:[0x4a3f9c,0x3a3486,0x5a479f],win:[0xffd28a,0xffb0d8,0x7fe6ff]},
  sea:{fog:0x1487b0,hemi:[0xb8f0ff,0x126090],sun:0xd8faff,plate:0x3a92bc,edge:0x5ff0ff,road:0x1a5c86,out:'reef',tone:[0x2f8cae,0x2878a0,0x3aa4b8],win:[0x6ff5ff,0xff9ad0,0xb7ff9a]},
  sky:{fog:0xf0a48c,hemi:[0xffe6d0,0x7a5fae],sun:0xffe2b0,plate:0x7a74c8,edge:0xffd07a,road:0x4a4690,out:'cloud',tone:[0xffd9cc,0xf4c0d0,0xffe9da],win:[]},
  polar:{fog:0x3c7fa8,hemi:[0xe2f6ff,0x3a5f9a],sun:0xd6f4ff,plate:0x7fb0d6,edge:0x8dffe0,road:0x3f6a94,out:'rock',tone:[0xd8f0ff,0xb4dcf6,0xeefaff],win:[]},
  orbit:{fog:0x101a44,hemi:[0xc8dcff,0x24306e],sun:0xffffff,plate:0x5f73b8,edge:0x5ff0ff,road:0x2a3568,out:'panel',tone:[0x2f4fa8,0x27408c,0x3a62c4],win:[]},
  moon:{fog:0x23243c,hemi:[0xe8ecff,0x4a4c6a],sun:0xffffff,plate:0x7f86a8,edge:0x9fd0ff,road:0x4a4f6a,out:'rock',tone:[0x9a9db4,0x85889f,0xb2b5c8],win:[]},
  mars:{fog:0xb05a34,hemi:[0xffd8b8,0x7a3a30],sun:0xffd0a0,plate:0xb06a50,edge:0xffb35f,road:0x6e3a34,out:'rock',tone:[0xc8683c,0xa9522f,0xdd8450],win:[]},
  belt:{fog:0x2a1c56,hemi:[0xdcc8ff,0x3a2a70],sun:0xffe8ff,plate:0x6f5fb0,edge:0xc79bff,road:0x3a2f6e,out:'rock',tone:[0x75649c,0x5d4f86,0x8c7ab4],win:[]}};
 let envId=null,world=null,movers=[];
 const C0=7.75,CELL=2.72;
 const DIST={gpu:[-1,-1],data:[1,1],lab:[-1,1],prod:[1,-1]};// 相机在 (+,+) 方向：后、前、左、右
 function buildWorld(id){const e=ENV[id],b=Kit3D.make(),R=Kit3D.rnd(id.length*31+id.charCodeAt(0)),G=new T.Group();
  // 浮台：双层底座 + 发光包边
  b.box([0,-.9,0],[28.6,1.6,28.6],e.road);b.box([0,-2.2,0],[27,1.2,27],e.road);b.glow.box([0,-.32,0],[28.75,.16,28.75],e.edge);b.glow.box([0,-1.75,0],[27.2,.1,27.2],e.edge);
  KEYS.forEach(k=>{const [sx,sz]=DIST[k];b.box([sx*C0,-.02,sz*C0],[11.5,.24,11.5],e.plate,null,null,.1);b.glow.box([sx*C0,-.02,sz*C0],[11.62,.13,11.62],COL[k]);
   // 预留地块：空地也看得出要往哪儿扩
   cells(k).forEach(([x,z],i)=>{if(i<9){b.box([x,.115,z],[2.4,.04,2.4],e.road,null,null,0);b.box([x,.12,z],[2.2,.045,2.2],e.plate,null,null,0)}})});
  // 道路标线和路灯
  for(let i=5;i<14;i+=1.5)[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,z])=>b.glow.box([x*i,-.085,z*i],[x?.7:.09,.02,z?.7:.09],0xffe9a8));
  for(const i of [5.6,9.4,13.2])[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,z])=>{Kit3D.lamp(b,x*i+(z?1.55:0),z*i+(x?1.55:0),id==='sea'?0x8dfcff:0xffe2a8)});
  // 每区三格装饰：树、停机坪、广告牌
  KEYS.forEach(k=>cells(k).slice(9).forEach(([x,z],i)=>{const leaf={sea:0xff7fb0,polar:0xbfeaff,moon:0x9fd0ff,mars:0xffa860,orbit:0x62d8ff,belt:0xc79bff}[id];
   if(i===0){Kit3D.tree(b,x-.55,z-.4,1.15,leaf);Kit3D.tree(b,x+.6,z+.1,.9,leaf);Kit3D.tree(b,x-.1,z+.75,.75,leaf)}
   else if(i===1){b.cyl([x,.16,z],[2.1,.12,2.1],e.road,null,[20]);b.glow.ring([x,.235,z],[1.8,1.8,1],COL[k],[-Math.PI/2,0,0],[.86]);b.glow.box([x,.235,z],[.7,.02,.16],0xffffff);b.glow.box([x-.3,.235,z],[.16,.02,.8],0xffffff);b.glow.box([x+.3,.235,z],[.16,.02,.8],0xffffff)}
   else{Kit3D.tree(b,x+.5,z-.5,1,leaf);b.box([x-.35,.45,z+.35],[.9,.6,.6],0xdfe3ff);b.glow.quad([x-.35,.5,z+.66],[.6,.25,1],COL[k])}}));
  // 园区外：填满画面四周，不再是一片黑
  const o=e.out,low=-7;
  if(o==='city'){for(let gx=-9;gx<=9;gx++)for(let gz=-9;gz<=9;gz++){const x=gx*5.2,z=gz*5.2;if(Math.max(Math.abs(x),Math.abs(z))<18)continue;if(gx+gz>9)continue;const w=2.6+R()*1.3,d=2.6+R()*1.3,h=2.5+R()*R()*11*(gx+gz<-4?1.15:.65);b.box([x,low+h/2,z],[w,h,d],e.tone[R()*3|0],null,null,.5);Kit3D.windows(b,x,low+.5,z,w,h-.6,d,gx*17+gz*5+900,e.win,.8,.42);if(R()<.3){b.glow.box([x,low+h+.1,z],[w*.7,.1,d*.7],e.win[R()*3|0])}if(R()<.2){b.cyl([x,low+h+.8,z],[.1,1.6,.1],0x9a90e0,null,[5]);b.glow.sph([x,low+h+1.6,z],.28,0xff5a7a,null,[6])}}
   b.box([0,low-.2,0],[110,.4,110],0x2c2266,null,null,0);for(let i=-9;i<=9;i++){b.glow.box([i*5.2+2.6,low+.03,-8],[.14,.03,90],0xff7ac8);b.glow.box([-8,low+.03,i*5.2+2.6],[90,.03,.14],0x5fb8ff)}}
  else if(o==='reef'){b.box([0,low-1,0],[110,2,110],0x1a6a94,null,null,0);for(let i=0;i<150;i++){const a=R()*6.28,q=21+R()*24,x=Math.cos(a)*q,z=Math.sin(a)*q;if(x+z>32)continue;const s=.7+R()*2.2,c=[0xff7fa8,0xffb35f,0xb98bff,0x5fe6c8][R()*4|0];
    if(i%3===0)b.ico([x,low+s*.4,z],[s*2.2,s*1.5,s*2],e.tone[R()*3|0],[R(),R()*3,0]);else if(i%3===1){for(let j=0;j<5;j++)b.cyl([x+(R()-.5)*s,low+s*.8,z+(R()-.5)*s],[.22,s*1.7,.22],c,[(R()-.5)*.7,0,(R()-.5)*.7],[6,.5]);b.glow.sph([x,low+s*1.8,z],.3,c,null,[6])}else for(let j=0;j<7;j++)b.box([x+Math.sin(j*.9)*.3,low+j*.7,z],[.55,.75,.08],0x2fb58c,[0,j*.4,0])}}
  else if(o==='cloud'){for(let i=0;i<70;i++){const a=R()*6.28,q=19+R()*28,x=Math.cos(a)*q,z=Math.sin(a)*q;if(x+z>34)continue;const s=2+R()*4;for(let j=0;j<4;j++)b.sph([x+(j-1.5)*s*.6,low+1+R()*1.5,z+R()*s*.5],[s*1.3,s*.7,s],e.tone[j%3],null,[9])}}
  else if(o==='panel'){for(let i=0;i<26;i++){const a=R()*6.28,q=22+R()*22,x=Math.cos(a)*q,z=Math.sin(a)*q;if(x+z>30)continue;b.box([x,low+R()*4,z],[7,.14,2.6],e.tone[i%3],[.35,.3,0],null,0);b.glow.box([x,low+4.2,z],[.2,.2,.2],0xff5a7a)}for(let i=0;i<220;i++)b.glow.box([(R()-.5)*110,-14-R()*8,(R()-.5)*110],[.14,.14,.14],0xffffff)}
  else{b.box([0,low-1,0],[110,2,110],e.tone[1],null,null,0);for(let i=0;i<150;i++){const a=R()*6.28,q=20.5+R()*27,x=Math.cos(a)*q,z=Math.sin(a)*q;if(x+z>33)continue;const s=1+R()*3.6;b.ico([x,low+s*.25,z],[s*1.5,s*(id==='polar'?1.9:1.1),s*1.4],e.tone[R()*3|0],[R()*.5,R()*3,R()*.4]);if((id==='polar'||id==='belt')&&i%5===0)b.glow.ico([x+s,low+.6,z],[.5,1.4,.5],e.edge)}}
  G.add(b.done());G.children.forEach(m=>{if(m.name==='lit')m.castShadow=false});
  // 会动的东西：车流、无人机、鱼群
  movers=[];const mv=(mk,n,f)=>{for(let i=0;i<n;i++){const m=mk(i);G.add(m);movers.push({m,f,i})}};
  const carGeo=(c,l)=>{const k=Kit3D.make();k.box([0,.17,0],[.72,.2,.36],c);k.box([-.05,.32,0],[.38,.16,.3],0xdfe8ff);k.glow.box([.37,.17,0],[.04,.1,.28],0xfff3c0);k.glow.box([-.37,.17,0],[.04,.1,.28],0xff4a6a);return k.done()};
  mv(i=>carGeo([0xff6b8a,0x5fe6ff,0xffd35c,0xb98bff,0x6bffb0,0xffffff][i%6]),6,(m,t,i)=>{const q=((t*(1.6+i%3*.5)+i*9)%24)-12,s=i%2?1:-1,near=Math.abs(q)<4.6;m.visible=!near;if(i<3){m.position.set(q*s,-.08,.65*s);m.rotation.y=s>0?0:Math.PI}else{m.position.set(-.65*s,-.08,q*s);m.rotation.y=s>0?-Math.PI/2:Math.PI/2}});
  const drone=()=>{const k=Kit3D.make();k.box([0,0,0],[.42,.16,.42],0xf2f4ff);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,z])=>{k.cyl([x*.32,.08,z*.32],[.34,.03,.34],0x9fb0ff,null,[10])});k.glow.sph([0,-.1,0],.16,0x5ff0ff,null,[6]);return k.done()};
  if(o==='reef'){const fish=i=>{const k=Kit3D.make(),c=[0xffb35f,0xff7fa8,0x9ff5ff][i%3];k.sph([0,0,0],[.9,.45,.22],c,null,[10]);k.cone([-.55,0,0],[.5,.4,.12],c,[0,0,-Math.PI/2],[4]);return k.done()};mv(fish,14,(m,t,i)=>{const a=t*.16+i*.13+(i%2)*3,q=15+i%4;m.position.set(Math.cos(a)*q,3.5+Math.sin(t+i)*.6+i%3,Math.sin(a)*q);m.rotation.y=-a-Math.PI/2})}
  mv(drone,5,(m,t,i)=>{const a=t*(.22+i*.03)+i*1.9,q=6.5+i*1.5;m.position.set(Math.cos(a)*q,6.2+i*.7+Math.sin(t*1.3+i)*.25,Math.sin(a)*q);m.rotation.y=-a});
  return G}
 function setEnv(id){if(!(id in ENV))id='earth';if(id===envId)return;envId=id;const e=ENV[id];if(world){sc.remove(world);world.children.forEach(o=>o.isGroup?Kit3D.dispose(o):0)}world=buildWorld(id);sc.add(world);
  hemi.color.copy(hex(e.hemi[0]));hemi.groundColor.copy(hex(e.hemi[1]));sun.color.copy(hex(e.sun));sc.fog.color.copy(hex(e.fog));dirty();
  box.className=box.className.replace(/\benv-\w+/g,'').trim()+' env-'+id}
 // 一个分区 4×4 格：外角 2×2 是地标，其余 12 格由近核心到远；前 9 格放设施，后 3 格装饰
 function cells(k){const [sx,sz]=DIST[k],out=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++){if(i>1&&j>1)continue;out.push([i,j])}
  out.sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[0]-b[0]);const dec=[[3,0],[0,3],[3,1]],main=out.filter(c=>!dec.some(d=>d[0]===c[0]&&d[1]===c[1]));
  return main.concat(dec).map(([i,j])=>[sx*(C0+(i-1.5)*CELL),sz*(C0+(j-1.5)*CELL)])}
 const lmPos=k=>{const [sx,sz]=DIST[k];return [sx*(C0+CELL),sz*(C0+CELL)]};
 const lvOf=n=>[10,20,30,50,75,100].filter(x=>n>=x).length;
 // ---- AGI 核心：四阶段进化 ----
 const core=new T.Group();sc.add(core);let stage=-1,coreParts=null,spin=[];
 const orbM=new T.MeshBasicMaterial({color:hex(0x9ff6ff),toneMapped:false}),orb=new T.Mesh(new T.IcosahedronGeometry(.95,1),orbM);
 const shell=new T.Mesh(new T.IcosahedronGeometry(1.75,1),new T.MeshLambertMaterial({color:hex(0x3f8cff),emissive:hex(0x1238a8),transparent:true,opacity:.62,flatShading:true,depthWrite:false}));
 const wire=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.8,1)),new T.LineBasicMaterial({color:hex(0xd8ffff),transparent:true,opacity:.75}));
 const cHalo=halo(0x2478d8,11,.4),cPool=pool(0x2f9fe8,15,.45);cPool.position.y=.14;
 const orbG=new T.Group();orbG.add(orb,shell,wire,cHalo);orbG.position.y=4.6;core.add(orbG,cPool);
 const beam=new T.Mesh(new T.CylinderGeometry(.55,.95,60,16,1,true),new T.MeshBasicMaterial({color:hex(0x8ff4ff),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));beam.position.y=33;core.add(beam);
 const charge=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2,m=new T.Mesh(new T.BoxGeometry(.5,.12,.2),new T.MeshBasicMaterial({color:hex(0x38407c),toneMapped:false}));m.position.set(Math.cos(a)*3.55,.5,Math.sin(a)*3.55);m.rotation.y=-a+Math.PI/2;core.add(m);charge.push(m)}
 function setStage(s){if(s===stage)return;stage=s;if(coreParts){core.remove(coreParts);coreParts.children.forEach(o=>o.isGroup&&Kit3D.dispose(o))}
  const b=Kit3D.make();b.cyl([0,.06,0],[8.4,.3,8.4],0x4a46a4,null,[8]);b.glow.cyl([0,.1,0],[8.5,.12,8.5],0xff5fd2,null,[8]);b.cyl([0,.36,0],[6.4,.34,6.4],0x7a78dc,null,[8]);b.cyl([0,.9,0],[3.4,.9,3.4],0x5a56b8,null,[8,.78]);b.glow.cyl([0,1.38,0],[2.3,.08,2.3],0x8ff4ff,null,[8]);b.cyl([0,1.9,0],[1.2,1,1.2],0xb9c4ff,null,[8,.55]);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a),h=2.6+s*.9;b.box([x*2.6,.5+h/2,z*2.6],[.42,h,.42],0xdfe3ff);b.box([x*2.25,.5+h,z*2.25],[x?1.1:.42,.36,z?1.1:.42],0xb9c4ff);b.glow.box([x*2.83,.5+h/2,z*2.83],[.08,h*.8,.08],i%2?0xff5fd2:0x5ff0ff);if(s>=1)b.glow.sph([x*1.75,.5+h,z*1.75],.34,0xffffff)}
  if(s>=2)for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;b.cyl([Math.cos(a)*3.3,1.6,Math.sin(a)*3.3],[.5,2.3,.5],0x8d88f0,null,[6]);b.glow.ico([Math.cos(a)*3.3,3.1,Math.sin(a)*3.3],.62,0xffd35c)}
  coreParts=new T.Group();coreParts.add(b.done());spin=[];
  for(let i=0;i<=s;i++){const k=Kit3D.make();k.glow.tor([0,0,0],5+i*1.1,[0x5ff0ff,0xff5fd2,0xffd35c,0xffffff][i],null,[.012,56]);k.glow.sph([2.5+i*.55,0,0],.3,0xffffff,null,[8]);const g=k.done();g.position.y=4.6;g.rotation.x=Math.PI/2+[.25,-.45,.75,-.9][i];coreParts.add(g);spin.push(g)}
  core.add(coreParts);const s1=1+s*.16;orbG.scale.setScalar(s1);dirty()}
 // ---- 数据流：从各分区沿地面流向核心 ----
 const PER=9,flowM=new T.MeshBasicMaterial({toneMapped:false,color:0xffffff}),flow=new T.InstancedMesh(new T.BoxGeometry(.5,.1,.16),flowM,PER*4);flow.frustumCulled=false;sc.add(flow);
 KEYS.forEach((k,q)=>{for(let i=0;i<PER;i++)flow.setColorAt(q*PER+i,hex(COL[k]))});const M4=new T.Matrix4(),QT=new T.Quaternion(),Y=new T.Vector3(0,1,0),ZERO=new T.Vector3(1e-4,1e-4,1e-4),ONE=new T.Vector3(1,1,1),PV=new T.Vector3();
 const PATH={gpu:[[-9,-1.75],[-1.4,-1.75],[-1.4,-3]],data:[[9,1.75],[1.4,1.75],[1.4,3]],lab:[[-9,1.75],[-3,1.75],[-3,1.2]],prod:[[9,-1.75],[3,-1.75],[3,-1.2]]};
 function along(p,u){const L=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1])),sum=L.reduce((a,b)=>a+b,0);let d=u*sum,i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const f=Math.min(1,d/L[i]),a=p[i],b=p[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(-(b[1]-a[1]),b[0]-a[0])]}
 // ---- 旧皮肤（第三方模型包）：选了才下载，放到同样的地块上 ----
 const P=a=>a.map(t=>t.map(x=>Array.isArray(x)?x:[x,1]));
 const SKINS={
  campus:{name:'未来园区',credit:'V0.4.0 原创低多边形'},
  cyber:{name:'赛博街区',file:'skins/cyber.js',credit:'Cyberpunk Game Kit · Quaternius（CC0）',spec:{
   gpu:P([[['Platform_2x2_Empty',1],['AC_Stacked',.8]],[['Platform_2x2',1],['AC_Stacked',.85],['AC',.7]],[['Platform_4x4',1],['AC_Stacked',.8],['AC_Stacked',.8],['Antenna_1',.3]]]),
   data:P([[['Platform_2x2_Empty',1],['Tank',.8]],[['Platform_2x2_Empty',1],['Tank',.8],['Pickup_Tank',.4]],[['Platform_4x2',1],['Tank',.8],['Antenna_2',.6]]]),
   lab:P([[['Platform_1x1_Empty',1],['Computer_Large',.6]],[['Platform_2x2',1],['Computer',.7],['Light_Square',.4]],[['Platform_4x4',1],['Turret_Teleporter',.8],['TV_1',.5]]]),
   prod:P([[['Lootbox',.9]],[['Platform_2x2_Empty',1],['Lootbox',.85],['Sign_1',.8]],[['Platform_4x2',1],['Lootbox',.8],['Sign_Corner_1',.9]]])}},
  mega:{name:'科幻基地',file:'skins/mega.js',bright:2.4,scale:1.2,credit:'Modular Sci-Fi MegaKit（免费版）· Quaternius（CC0）',spec:{
   gpu:P([[['Platform_Metal',1],['Prop_Crate4',.8]],[['Platform_Metal',1],['Column_Pipes',.6]],[['Platform_Metal',1],['Prop_Crate4',.8],['Column_Pipes',.5]]]),
   data:P([[['Platform_DarkPlates',1],['Prop_Barrel_Large',.6]],[['Platform_DarkPlates',1],['Prop_Crate3',.8]],[['Platform_DarkPlates',1],['Prop_Crate3',.8],['Prop_Barrel_Large',.5]]]),
   lab:P([[['Platform_CenterPlate',1],['Prop_Computer',.5]],[['Platform_CenterPlate',1],['Prop_ItemHolder',.7]],[['Platform_CenterPlate',1],['Column_Astra',.4],['Prop_ItemHolder',.6]]]),
   prod:P([[['Platform_Metal2',1],['Prop_Chest',.8]],[['Platform_Metal2',1],['Door_Frame_SquareTall',.8]],[['Platform_Metal2',1],['Prop_Chest',.8],['Prop_AccessPoint',.6]]])}},
  kenney:{name:'太空站',file:'skins/kenney.js',credit:'Space Station Kit · Kenney（CC0）',spec:{
   gpu:P([[['floor-panel',1],['container-tall',.7]],[['floor-panel',1],['container-tall',.7],['container-tall',.7]],[['floor',1],['container-tall',.7],['container-tall',.7],['pipe-ring-colored',.4]]]),
   data:P([[['floor-detail',1],['container',.8]],[['floor-detail',1],['container-wide',.9]],[['floor',1],['container-wide',.9],['container',.7]]]),
   lab:P([[['floor-panel',1],['table-display',.8]],[['floor-panel',1],['table-display-planet',.8]],[['floor',1],['structure-barrier-high',1],['table-display-planet',.7]]]),
   prod:P([[['floor-panel',1],['computer-system',.7]],[['floor-panel',1],['display-wall-wide',.9]],[['floor',1],['structure',1],['computer-wide',.8]]])}},
  poly:{name:'月面基地',file:'skins/poly.js',scale:1.35,bright:1.15,credit:'Space Base Kit · polyfork（CC BY 4.0）',spec:{
   gpu:P([[['prop-battery',.7]],[['bldg-depot',1]],[['bldg-reactor',1.1]]]),
   data:P([[['fuel-tank',.7]],[['bldg-ice-plant',1]],[['comms-dish',1]]]),
   lab:P([[['bldg-hab-dome',.9]],[['bldg-greenhouse',1.1]],[['bldg-observation-tower',.8]]]),
   prod:P([[['bldg-garage',1]],[['bldg-hangar',1.1]],[['bldg-command',1.1]]])}}
 };
 let skin='campus';const tplCache={};
 function prepTemplates(id,root){const sp=SKINS[id].spec,need=new Set();Object.values(sp).forEach(ts=>ts.forEach(t=>t.forEach(([n])=>need.add(n))));const out={};
  root.updateMatrixWorld(true);
  root.traverse(o=>{if(need.has(o.name)&&!out[o.name]){const w=new T.Group();const c=o.clone(true);
    o.matrixWorld.decompose(c.position,c.quaternion,c.scale);w.add(c);w.updateMatrixWorld(true);
    const b=new T.Box3().setFromObject(w),ctr=b.getCenter(new T.Vector3());c.position.x-=ctr.x;c.position.z-=ctr.z;c.position.y-=b.min.y;
    const br=(SKINS[id].bright||1)*1.15;w.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material=m.material.clone();if(m.material.color)m.material.color.multiplyScalar(br);if(m.material.emissive&&m.material.color)m.material.emissive.add(m.material.color.clone().multiplyScalar(.12));if(m.material.metalness>.4)m.material.metalness=.35;if(m.material.roughness<.35)m.material.roughness=.45}});
    const sz=b.getSize(new T.Vector3());out[o.name]={g:w,sx:Math.max(sz.x,sz.z)||1,sy:sz.y||1}}});
  return out}
 function setSkin(id,cb){if(!SKINS[id])id='campus';const done=()=>{skin=id;rebuild();cb&&cb(true)};
  if(id==='campus'||tplCache[id])return done();
  if(!T.GLTFLoader){cb&&cb(false);return}
  const fail=e=>{console.warn('skin load failed',e);cb&&cb(false)};
  const parse=()=>{try{const b=atob(window.__SKIN[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    new T.GLTFLoader().parse(u.buffer,'',g=>{tplCache[id]=prepTemplates(id,g.scene);delete window.__SKIN[id];done()},fail)}catch(e){fail(e)}};
  if(window.__SKIN&&window.__SKIN[id])return parse();
  const el=document.createElement('script');el.src=SKINS[id].file;el.onload=parse;el.onerror=fail;document.head.appendChild(el)}
 function makeSkin(k,t,n){const sk=SKINS[skin].scale||1,F=1.9*Math.min(1.15,sk),HM=[2,2.8,3.6][t-1],lib=tplCache[skin],G=new T.Group();let y=.12;
  SKINS[skin].spec[k][t-1].forEach(([nm,f])=>{const q=lib[nm];if(!q)return;const s=Math.min(F*f/q.sx,HM/q.sy),m=q.g.clone(true);m.scale.setScalar(s);m.position.y=y;m.rotation.y=nm.startsWith('Platform')||nm.startsWith('floor')?0:(n%4)*Math.PI/2;G.add(m);y+=q.sy*s});
  const b=Kit3D.make();b.glow.box([0,.13,0],[2.3,.05,2.3],COL[k]);b.box([0,.15,0],[2.15,.05,2.15],0x3a3a80);G.add(b.done());return G}
 // ---- 建筑同步 ----
 const built=new Map();let prog=0,risk=0,chg=0,cnt={gpu:0,data:0,lab:0,prod:0},flash=0,demo=false,last=null,started=false;
 const lmHalo={};KEYS.forEach(k=>{const [x,z]=lmPos(k),h=pool(COL[k],11,.0);h.position.set(x,.2,z);sc.add(h);lmHalo[k]=h});
 function want(b){const o=new Map();KEYS.forEach(k=>{const n=b[k],c=cells(k);for(let i=0;i<Math.min(9,n);i++){const t=1+(n>=11+i?1:0)+(n>=21+i?1:0);o.set(k+i,{k,t,i,p:c[i],lm:0})}if(n>0)o.set(k+'L',{k,t:lvOf(n),p:lmPos(k),lm:1})});return o}
 function put(id,w,grow){const old=built.get(id);if(old){sc.remove(old.g);old.g.children.forEach(()=>0);if(!old.skin)Kit3D.dispose(old.g)}
  const useSkin=!w.lm&&skin!=='campus'&&tplCache[skin],g=useSkin?makeSkin(w.k,w.t,w.i):w.lm?Kit3D.LAND(w.k,w.t):Kit3D.MODEL(w.k,w.t,w.i+1);g.position.set(w.p[0],.1,w.p[1]);g.userData.grow=grow;if(grow<1)g.scale.set(1,.01,1);sc.add(g);built.set(id,{g,...w,skin:useSkin})}
 function dirty(){r.shadowMap.needsUpdate=true}
 function sync(s,charge){if(demo){last=s;return}last=s;const w=want(s.b),first=!started;let d=0,fresh=0;
  for(const [id,b] of built)if(!w.has(id)){sc.remove(b.g);if(!b.skin)Kit3D.dispose(b.g);built.delete(id);d=1}
  for(const [id,x] of w){const o=built.get(id);if(o&&o.t===x.t)continue;const up=o&&x.t>o.t;put(id,x,first&&!x.lm?1:-Math.min(.5,fresh*.05));d=1;
   if(!first&&fresh<8){ring(x.p[0],x.p[1],COL[x.k],x.lm?7:3);if(x.lm&&up){flash=1;pillar(x.p[0],x.p[1],COL[x.k],3.4);sparks(x.p[0],2,x.p[1],COL[x.k],40);shake=.35}else pillar(x.p[0],x.p[1],COL[x.k],1.4)}fresh++}
  if(d)dirty();started=true;KEYS.forEach(k=>cnt[k]=s.b[k]);prog=s.p/100;risk=Math.min(1,s.risk/100);chg=Math.max(0,Math.min(1,charge||0));setStage(prog>=.75?3:prog>=.5?2:prog>=.25?1:0);fit()}
 // 视野随园区扩大：开局看得近，建满时全景
 function fit(){const m=Math.max(...KEYS.map(k=>cnt[k]));const wv=(W-inset.left)/Math.max(1,H-inset.top-inset.bottom)*1.0,need=10.6+Math.min(1,m/10)*4.4+Math.min(1,m/30)*.9;zoomT=Math.max(need*.94,Math.min(19,(need+1.6)/Math.max(.6,wv)))}
 function reset(){for(const [,b] of built){sc.remove(b.g);if(!b.skin)Kit3D.dispose(b.g)}built.clear();prog=risk=0;started=false;demo=false;stage=-1;setStage(0);dirty()}
 function rebuild(){const l=[...built.entries()];l.forEach(([id,b])=>put(id,{k:b.k,t:b.t,i:b.i,p:b.p,lm:b.lm},1));dirty()}
 // 主菜单背景：展示一座建成的园区
 function setDemo(on){if(on===demo)return;if(on){reset();const b={gpu:32,data:23,lab:24,prod:31};for(const [id,x] of want(b))put(id,x,1);KEYS.forEach(k=>cnt[k]=b[k]);demo=true;setStage(3);prog=.85;risk=0;chg=1;fit();zoom=zoomT;dirty()}else{reset();if(last)sync(last)}}
 // ---- 特效 ----
 const fx=[];const ringG=new T.RingGeometry(.93,1,64);
 const fxm=(c,o)=>new T.MeshBasicMaterial({color:hex(c),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false});
 const run=(m,life,f)=>{sc.add(m);fx.push({m,life,f,t:0})};
 function ring(x,z,c,R1,life=.8){const m=new T.Mesh(ringG,fxm(c,.7));m.rotation.x=-Math.PI/2;m.position.set(x,.3,z);run(m,life,(m,e)=>{m.scale.setScalar(.4+R1*(1-Math.pow(1-e,3)));m.material.opacity=.7*(1-e)})}
 function pillar(x,z,c,w){const m=new T.Mesh(new T.CylinderGeometry(w/2,w/2,12,16,1,true),fxm(c,.45));m.position.set(x,6,z);run(m,.7,(m,e)=>{m.material.opacity=.45*(1-e);m.scale.set(1-e*.7,1,1-e*.7)})}
 function sparks(x,y,z,c,n){if(reduce)return;const g=new T.BufferGeometry(),p=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){p.set([x,y,z],i*3);const a=Math.random()*6.28,s=3+Math.random()*7;v.push([Math.cos(a)*s,6+Math.random()*9,Math.sin(a)*s])}g.setAttribute('position',new T.BufferAttribute(p,3));
  const m=new T.Points(g,new T.PointsMaterial({map:softTex,color:hex(c),size:9*Math.min(2,devicePixelRatio||1),sizeAttenuation:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;run(m,1.3,(m,e,dt)=>{for(let i=0;i<n;i++){v[i][1]-=15*dt;for(let j=0;j<3;j++)p[i*3+j]+=v[i][j]*dt}g.attributes.position.needsUpdate=true;m.material.opacity=1-e*e})}
 // 发布模型：光柱冲天 + 三重冲击波；力度随这次发布的进度增加
 let beamT=0;function release(gain,big){beamT=1.25;flash=1;const n=big?4:3;for(let i=0;i<n;i++)setTimeout(()=>ring(0,0,[0x8ff4ff,0xff5fd2,0xffd35c,0xffffff][i],13+i*3,1.1),i*130);sparks(0,5,0,0x8ff4ff,big?90:50);sparks(0,5,0,0xffd35c,big?60:24);shake=reduce?0:big?.9:.5}
 let alarm=0;function incident(){alarm=1;shake=reduce?0:.5}
 // 空气中的光尘
 const PN=90,pp=new Float32Array(PN*3);for(let i=0;i<PN;i++)pp.set([(Math.random()-.5)*44,Math.random()*15,(Math.random()-.5)*44],i*3);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));const dust=new T.Points(pg,new T.PointsMaterial({map:softTex,color:hex(0xbff6ff),size:5*Math.min(2,devicePixelRatio||1),sizeAttenuation:false,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending,fog:false}));dust.frustumCulled=false;sc.add(dust);
 function setInset(t,b,l){inset={top:t||0,bottom:b||0,left:l||0};fit()}
 function resize(){W=box.clientWidth||400;H=box.clientHeight||300;r.setSize(W,H);fit();proj()}
 // 界面浮层遮住上下边缘时，把园区中心移到露出来的区域中央
 function proj(){const vis=Math.max(.45,1-(inset.top+inset.bottom)/H),z=zoom/Math.min(1,vis+.12),sh=(inset.top-inset.bottom)/H*z;const sx=inset.left/H*z;cam.left=-z*W/H-sx;cam.right=z*W/H-sx;cam.top=z+sh;cam.bottom=-z+sh;cam.updateProjectionMatrix()}
 function place(t){const s=shake>0?shake:0;cam.position.set(Math.cos(ang)*62+(Math.random()-.5)*s,46,Math.sin(ang)*62+(Math.random()-.5)*s);cam.lookAt(0,1.6,0)}
 new ResizeObserver(resize).observe(box);setEnv('earth');setStage(0);place(0);resize();zoom=zoomT;
 const cA=hex(0x9ff6ff),cB=hex(0xff5a6a),cOn=hex(0xffd35c),cFull=hex(0xffffff),cOff=hex(0x38407c),t0=performance.now();let lastT=t0;
 function frame(now){requestAnimationFrame(frame);if(document.hidden){lastT=now;return}const t=(now-t0)/1000,dt=Math.min(.1,(now-lastT)/1000);lastT=now;
  zoom+=(zoomT-zoom)*Math.min(1,dt*2);shake=Math.max(0,shake-dt*1.4);ang=Math.PI/4+(reduce?0:Math.sin(t*.09)*(demo?.22:.12));place(t);proj();
  const T0=reduce?0:t;movers.forEach(o=>o.f(o.m,T0,o.i));orb.rotation.y=T0*.6;shell.rotation.y=-T0*.3;wire.rotation.y=-T0*.3;orbG.position.y=4.6+Math.sin(T0*1.4)*.18;spin.forEach((g,i)=>g.rotation.z=T0*(.5+i*.18)*(i%2?-1:1));
  flash=Math.max(0,flash-dt*1.4);beamT=Math.max(0,beamT-dt);alarm=Math.max(0,alarm-dt*.8);orbM.color.copy(cA).lerp(cB,Math.max(0,risk-.45)*1.5+alarm*.4);
  const pul=1+Math.sin(T0*(2+chg*5))*.05*(1+chg);cHalo.scale.setScalar((8+prog*3+chg*2+flash*9)*pul);cHalo.material.opacity=.26+prog*.12+flash*.45;cPool.material.opacity=.3+prog*.15+flash*.4;coreLight.intensity=.45+prog*.35+flash*2.5;coreLight.color.copy(orbM.color);
  beam.material.opacity=Math.max(stage>=2?.1+(prog-.5)*.3:0,Math.min(1,beamT*1.3)*.5);const bs=1+Math.min(1,beamT)*1.8;beam.scale.set(bs,1,bs);
  const on=Math.round(chg*24);charge.forEach((m,i)=>m.material.color.copy(i<on?(chg>=1&&Math.sin(t*9)>0?cFull:cOn):cOff));
  KEYS.forEach((k,q)=>{const n=cnt[k],vis=n?Math.min(PER,2+Math.floor(n/3)):0,sp=.1+Math.min(.16,n*.005);lmHalo[k].material.opacity=Math.min(.5,.1+lvOf(n)*.08);for(let i=0;i<PER;i++){if(i<vis){const [x,z,a]=along(PATH[k],(t*sp+i/vis)%1);M4.compose(PV.set(x,.12,z),QT.setFromAxisAngle(Y,a),ONE)}else M4.compose(PV.set(0,-50,0),QT,ZERO);flow.setMatrixAt(q*PER+i,M4)}});flow.instanceMatrix.needsUpdate=true;
  for(let i=0;i<PN;i++){pp[i*3+1]+=dt*(.35+prog*1.1);if(pp[i*3+1]>15)pp[i*3+1]=0}pg.attributes.position.needsUpdate=true;
  let gr=0;for(const [,b] of built){const u=b.g.userData;if(u.grow<1){gr=1;u.grow=Math.min(1,u.grow+dt*2.1);const e=Math.max(0,u.grow),q=1-Math.pow(1-e,3),o=1+Math.sin(e*Math.PI)*.16;b.g.scale.set(o,Math.max(.01,q*(1+Math.sin(e*Math.PI)*.12)),o)}}if(gr)dirty();
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;const e=Math.min(1,f.t/f.life);f.f(f.m,e,dt);if(e>=1){sc.remove(f.m);f.m.material.dispose();if(f.m.geometry!==ringG)f.m.geometry.dispose();fx.splice(i,1)}}
  r.render(sc,cam)}
 requestAnimationFrame(frame);
 return {setEnv,sync,reset,setSkin,SKINS,getSkin:()=>skin,setDemo,setInset,release,incident,node:me=>{if(me){for(let i=0;i<3;i++)setTimeout(()=>ring(0,0,0xffd35c,10+i*4,1),i*150);sparks(0,6,0,0xffd35c,80)}else incident()},burst:()=>{flash=Math.min(1,flash+.3)}};
})();
