// ===== 程序化低多边形积木（V0.4.0）=====
// 游戏场景（scene3d.js）和离线插画（tools/art）共用：把几十个小零件合并成 2–3 个网格，手机上也不会产生大量绘制调用。
const Kit3D=(()=>{
 if(typeof THREE==='undefined')return null;
 const T=THREE,cache={};
 const unit={
  box:()=>new T.BoxGeometry(1,1,1),
  cyl:(n=16,t=1)=>new T.CylinderGeometry(.5*t,.5,1,n),
  cone:(n=12)=>new T.ConeGeometry(.5,1,n),
  sph:(n=14)=>new T.SphereGeometry(.5,n,Math.max(6,n*.7|0)),
  dome:(n=18)=>new T.SphereGeometry(.5,n,8,0,Math.PI*2,0,Math.PI/2),
  ico:(d=0)=>new T.IcosahedronGeometry(.5,d),
  tor:(r=.08,n=32,a=1)=>new T.TorusGeometry(.5,r,6,n,Math.PI*2*a),
  quad:()=>new T.PlaneGeometry(1,1),
  ring:(i=.8,n=36)=>new T.RingGeometry(.5*i,.5,n)
 };
 function geo(name,a){const key=name+(a||[]).join();return cache[key]||(cache[key]=(g=>g.index?g.toNonIndexed():g)(unit[name](...(a||[]))))}
 const litM=new T.MeshLambertMaterial({vertexColors:true});
 const glowM=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
 const glassM=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide});
 const E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),SC=new T.Vector3(),C=new T.Color();
 // 用法：const b=Kit3D.make(); b.box([x,y,z],[w,h,d],0xffffff); b.glow.cyl(...); const group=b.done();
 function make(){
  const bufs={lit:[[],[],[]],glow:[[],[],[]],glass:[[],[],[]]};let base=new T.Matrix4();const stack=[];
  function put(buf,g,p,s,c,rot,grad){
   if(typeof s==='number')s=[s,s,s];
   E.set(...(rot||[0,0,0]));Q.setFromEuler(E);
   const m=new T.Matrix4().compose(V.set(...p),Q,SC.set(...s)).premultiply(base),nm=new T.Matrix3().getNormalMatrix(m);
   const gp=g.attributes.position,gn=g.attributes.normal,[P,N,K]=bufs[buf],v=new T.Vector3();
   C.setHex(c).convertSRGBToLinear();const k=grad===undefined?.34:grad;
   for(let i=0;i<gp.count;i++){
    const ly=gp.getY(i)+.5;v.fromBufferAttribute(gp,i).applyMatrix4(m);P.push(v.x,v.y,v.z);
    v.fromBufferAttribute(gn,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);
    // 底部压暗、顶部提亮：便宜的环境光遮蔽，让小模型有体积感
    const f=buf==='glow'?1:1-k+k*1.45*Math.max(0,Math.min(1,ly));K.push(C.r*f,C.g*f,C.b*f)}
   return api}
  const shapes=buf=>{const o={};Object.keys(unit).forEach(n=>{o[n]=(p,s,c,rot,args,grad)=>put(buf,geo(n,args),p,s,c,rot,grad)});return o};
  const api=Object.assign(shapes('lit'),{glow:shapes('glow'),glass:shapes('glass'),
   at(p,ry,s,fn){stack.push(base);base=base.clone().multiply(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(Array.isArray(ry)?new T.Euler(...ry):new T.Euler(0,ry||0,0)),new T.Vector3(s||1,s||1,s||1)));fn(api);base=stack.pop();return api},
   done(){const G=new T.Group();[['lit',litM],['glow',glowM],['glass',glassM]].forEach(([k,mat])=>{const [P,N,K]=bufs[k];if(!P.length)return;
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));
     const m=new T.Mesh(g,mat);if(k==='lit')m.castShadow=m.receiveShadow=true;if(k==='glass')m.renderOrder=2;m.name=k;G.add(m)});return G}});
  return api}
 function dispose(G){G.traverse(o=>{if(o.isMesh&&o.userData.own!==0&&['lit','glow','glass'].includes(o.name))o.geometry.dispose()})}
 // 四个分区的主色与界面图标一致：算力青、数据绿、研究紫、产品金
 const COL={gpu:0x27e6ff,data:0x4dffa0,lab:0xb98bff,prod:0xffc83d};
 const rnd=seed=>{let a=seed*7919+13;return ()=>{a=(a*16807)%2147483647;return (a&0xffff)/0xffff}};
 // 立面窗格：一圈发光小方块
 function windows(b,x,y0,z,w,h,d,seed,cols,step=.55,fill=.62){const r=rnd(seed),n=Math.max(1,Math.floor(w/.5)),nd=Math.max(1,Math.floor(d/.5));
  for(let y=y0+.35;y<y0+h-.2;y+=step){for(let i=0;i<n;i++)if(r()<fill)b.glow.quad([x-w/2+(i+.5)*w/n,y,z+d/2+.015],[w/n*.58,step*.42,1],cols[r()*cols.length|0]);
   for(let i=0;i<nd;i++)if(r()<fill)b.glow.quad([x+w/2+.015,y,z-d/2+(i+.5)*d/nd],[d/nd*.58,step*.42,1],cols[r()*cols.length|0],[0,Math.PI/2,0])}}
 const rack=(b,x,z,h,seed,c=COL.gpu,w=.62,d=1.15)=>{const r=rnd(seed);b.box([x,h/2,z],[w,h,d],0x39417f);b.box([x,h+.04,z],[w+.08,.08,d+.08],0x7d8ae0);
  for(let y=.22;y<h-.1;y+=.2){b.glow.quad([x,y,z+d/2+.012],[w*.74,.085,1],r()<.2?0xff5fd2:c);b.glow.quad([x+w/2+.012,y,z],[d*.78*(0.5+r()*.5),.07,1],r()<.16?0xffffff:c,[0,Math.PI/2,0])}};
 const fan=(b,x,y,z,s,c)=>{b.cyl([x,y,z],[s,.22,s],0x8e9be8);b.cyl([x,y+.12,z],[s*.82,.04,s*.82],0x141736);for(let i=0;i<4;i++)b.box([x,y+.16,z],[s*.74,.03,s*.13],0xc6d0ff,[0,i*Math.PI/4,0]);b.glow.tor([x,y+.14,z],[s*.98,s*.98,s*.98],c,[Math.PI/2,0,0],[.03,24])};
 const tree=(b,x,z,s,c)=>{b.cyl([x,.25*s,z],[.12*s,.5*s,.12*s],0x6b4a7a,null,[6]);b.ico([x,.85*s,z],[.8*s,.95*s,.8*s],c||0x36c9a0);b.ico([x+.12*s,1.25*s,z-.05*s],[.5*s,.6*s,.5*s],c?c:0x62f0bd)};
 const lamp=(b,x,z,c)=>{b.cyl([x,.6,z],[.07,1.2,.07],0x8088c8,null,[6]);b.glow.sph([x,1.24,z],[.2,.2,.2],c||0xffe2a8,null,[8])};
 // ---- 小型设施：每买一座出现一个，之后逐个升到 2、3 级 ----
 const MOD={
  gpu(b,t,s){b.box([0,.09,0],[2.35,.18,2.35],0x4a55a8);
   if(t===1){rack(b,-.62,0,1.5,s,undefined,.6,1.5);rack(b,.42,0,1.5,s+3,undefined,.6,1.5)}
   if(t===2){for(let i=0;i<3;i++)rack(b,-.78+i*.78,.05,2.2+(i===1?.35:0),s+i,undefined,.58,1.7);b.cyl([-.78,2.45,.1],[.2,.3,.2],0xb7c3ff)}
   if(t===3){b.box([0,1.7,0],[1.9,3.1,1.9],0x343c80);windows(b,0,.35,0,1.9,2.9,1.9,s,[COL.gpu,COL.gpu,0x8df4ff,0xff6ad8],.36,.8);b.box([0,3.3,0],[2.05,.16,2.05],0x8b98f0);fan(b,-.42,3.45,-.4,.8,COL.gpu);fan(b,.45,3.45,.42,.8,COL.gpu);b.cyl([1.08,1.6,.6],[.16,3,.16],0xff7adf,null,[8])}},
  data(b,t,s){b.box([0,.09,0],[2.35,.18,2.35],0x2e7a78);const tank=(x,z,h,d)=>{b.cyl([x,.18+h/2,z],[d,h,d],0xcdeee6);b.dome([x,.18+h,z],[d,d*.7,d],0xf2fffa);for(let y=.5;y<h;y+=.55)b.glow.cyl([x,.18+y,z],[d*1.03,.09,d*1.03],COL.data)};
   if(t===1){tank(-.4,-.1,1,1.15);b.box([.68,.5,.35],[.62,.65,1],0x4fa79c);b.glow.quad([.68,.55,.86],[.42,.22,1],COL.data)}
   if(t===2){tank(-.55,-.4,1.7,1.05);tank(.55,-.35,1.35,1.05);b.box([0,.5,.72],[1.9,.65,.62],0x4fa79c);for(let i=0;i<4;i++)b.glow.quad([-.68+i*.45,.55,1.04],[.28,.2,1],i%3?COL.data:0xfff3a0)}
   if(t===3){tank(-.6,-.55,2.3,1);tank(.55,-.55,2.3,1);tank(-.6,.55,1.6,1);b.box([.58,.75,.6],[.95,1.15,.95],0x4fa79c);b.glow.quad([.58,.85,1.09],[.7,.45,1],COL.data);b.cyl([0,2.1,-.55],[.14,1.2,.14],0xffd36b,[0,0,Math.PI/2],[8])}},
  lab(b,t,s){b.box([0,.09,0],[2.35,.18,2.35],0x6a55b8);
   if(t===1){b.cyl([0,.55,0],[1.75,.75,1.75],0xe9e4ff,null,[8]);b.glow.cyl([0,.6,0],[1.78,.16,1.78],COL.lab,null,[8]);b.glass.dome([0,.92,0],[1.5,1.5,1.5],0xc9a8ff);b.glow.ico([0,1.2,0],.42,0xf0ddff)}
   if(t===2){b.cyl([0,.95,0],[1.9,1.55,1.9],0xe9e4ff,null,[8]);b.glow.cyl([0,.6,0],[1.93,.16,1.93],COL.lab,null,[8]);b.glow.cyl([0,1.25,0],[1.93,.16,1.93],0xff9df0,null,[8]);b.glass.dome([0,1.72,0],[1.7,1.9,1.7],0xc9a8ff);b.glow.ico([0,2.1,0],.6,0xffffff);b.box([.95,.55,.7],[.7,.75,.7],0xb7a6f2)}
   if(t===3){b.cyl([0,1.35,0],[1.7,2.35,1.7],0xe9e4ff,null,[8]);for(let i=0;i<3;i++)b.glow.cyl([0,.7+i*.62,0],[1.73,.18,1.73],i%2?0xff9df0:COL.lab,null,[8]);b.cyl([0,2.62,0],[2.3,.22,2.3],0xb7a6f2,null,[8]);b.glass.dome([0,2.72,0],[1.9,2,1.9],0xc9a8ff);b.glow.ico([0,3.15,0],.72,0xffffff);b.glow.tor([0,3.2,0],2.2,0xff9df0,[1.2,.3,0],[.018,36])}},
  prod(b,t,s){b.box([0,.09,0],[2.35,.18,2.35],0xa8573f);
   if(t===1){b.box([0,.72,-.1],[1.8,1.1,1.5],0xff9d6b);b.box([0,1.32,-.1],[1.95,.14,1.65],0xffe0b8);b.glow.quad([0,.62,.66],[1.35,.55,1],0xfff0b0);for(let i=0;i<5;i++)b.box([-.72+i*.36,1.08,.86],[.36,.07,.5],i%2?0xffffff:0xff5a7a,[.45,0,0]);b.glow.box([0,1.65,.1],[.9,.42,.12],COL.prod)}
   if(t===2){b.box([0,1.15,-.05],[1.75,1.95,1.6],0xff9d6b);windows(b,0,.25,-.05,1.75,1.8,1.6,s,[0xfff0b0,0xffd35c],.5,.85);b.box([0,2.2,-.05],[1.9,.16,1.75],0xffe0b8);b.glow.box([0,2.75,.1],[1.4,.8,.14],COL.prod);b.glow.box([0,2.75,.18],[1.1,.18,.03],0xff4f9b)}
   if(t===3){b.box([-.2,1.75,-.1],[1.45,3.15,1.5],0xff8f63);windows(b,-.2,.25,-.1,1.45,3,1.5,s,[0xfff0b0,0xffd35c,0xffffff],.42,.85);b.box([-.2,3.4,-.1],[1.6,.16,1.65],0xffe0b8);b.box([.8,1,.2],[.7,1.65,1.5],0xffc09a);b.glow.box([.8,2.15,.2],[.12,1,1.2],0xff4f9b);b.at([-.2,3.95,-.1],Math.PI/4,1,b=>{b.glow.cyl([0,0,0],[.95,.14,.95],COL.prod,[Math.PI/2,0,0],[20]);b.glow.box([0,0,.08],[.13,.6,.05],0xa84300);b.glow.box([0,.05,.08],[.45,.11,.05],0xa84300)})}}
 };
 // ---- 地标：10、20、30、50、75、100 座里程碑（产出 ×2）时升级 ----
 const LM={
  gpu(b,l){b.box([0,.14,0],[5.1,.28,5.1],0x5661bd);b.glow.box([0,.29,0],[4.9,.03,4.9],0x2467a8);b.box([0,.32,0],[4.7,.05,4.7],0x313a7c);
   if(l===0){for(let i=0;i<3;i++)rack(b,-1.4+i*1.4,-.6,1.7,40+i,undefined,.9,1.8);b.box([0,.8,1.5],[2.4,1,1],0x6f7ce0);b.glow.quad([0,.85,2.01],[1.9,.4,1],COL.gpu);return 2.2}
   const h=[0,3.3,4.6,5.8,6.8,7.8,8.8][l];b.box([0,h/2+.3,0],[3.1,h,3.1],0x323b85);windows(b,0,.4,0,3.1,h-.2,3.1,11+l,[COL.gpu,COL.gpu,0xa8f6ff,0x5b8bff],.42,.78);
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z])=>{b.box([x*1.62,h/2+.3,z*1.62],[.34,h+.5,.34],0x8b98f0);b.glow.box([x*1.81,h/2+.3,z*1.81],[.06,h,.06],0xff62d8)});
   b.box([0,h+.45,0],[3.7,.3,3.7],0x9aa6ff);fan(b,-.8,h+.72,-.8,1.4,COL.gpu);fan(b,.8,h+.72,.8,1.4,COL.gpu);
   for(let i=0;i<Math.min(4,l+1);i++)rack(b,2.15,-1.8+i*1.2,1.5+l*.2,60+i,undefined,.55,.9);
   if(l>=2){b.cyl([-2.1,h*.35,.6],[.36,h*.7,.36],0xff86dc);b.cyl([-2.1,h*.35,-.3],[.36,h*.7,.36],0x5fd8ff)}
   if(l>=3){b.cyl([0,h+2,0],[.22,2.8,.22],0xc6d0ff,null,[8]);b.glow.sph([0,h+3.5,0],.42,0xff62d8);b.glow.tor([0,h*.62,0],5.4,COL.gpu,[Math.PI/2,0,0],[.012,48])}
   if(l>=4)b.glow.tor([0,h*.82,0],4.9,0xff62d8,[Math.PI/2,0,0],[.012,48]);
   return h+1},
  data(b,l){b.box([0,.14,0],[5.1,.28,5.1],0x3a9088);b.glow.box([0,.29,0],[4.9,.03,4.9],0x1f8a68);b.box([0,.32,0],[4.7,.05,4.7],0x236364);
   const silo=(x,z,h,d)=>{b.cyl([x,.3+h/2,z],[d,h,d],0xd6f5ee,null,[20]);b.dome([x,.3+h,z],[d,d*.62,d],0xffffff);for(let y=.6;y<h;y+=.7)b.glow.cyl([x,.3+y,z],[d*1.025,.12,d*1.025],COL.data,null,[20])};
   if(l===0){silo(-1,-1,1.5,2);b.box([1.1,.8,.6],[1.6,1,2.6],0x57b3a7);for(let i=0;i<4;i++)b.glow.quad([1.91,.9,-.3+i*.6],[.36,.34,1],COL.data,[0,Math.PI/2,0]);return 2}
   const h=1.9+l*.45;silo(-1.2,-1.2,h+.8,1.9);silo(1.1,-1.3,h+.4,1.7);silo(-1.3,1,h,1.7);
   b.box([1.1,1,1.1],[2.2,1.4,2.2],0x57b3a7);b.box([1.1,1.78,1.1],[2.35,.16,2.35],0xd6f5ee);for(let i=0;i<4;i++){b.glow.quad([2.21,1.05,.4+i*.48],[.32,.5,1],i%3?COL.data:0xfff3a0,[0,Math.PI/2,0]);b.glow.quad([.4+i*.48,1.05,2.21],[.32,.5,1],i%2?COL.data:0xfff3a0)}
   b.cyl([0,h,-1.25],[.24,1.6,.24],0xffd36b,[0,0,Math.PI/2],[8]);b.cyl([-1.25,h*.8,0],[.24,1.6,.24],0xffd36b,[Math.PI/2,0,0],[8]);
   if(l>=2){for(let i=0;i<3;i++)b.glow.box([1.1,2.3+i*.55,1.1],[1-.2*i,.3,1-.2*i],COL.data)}
   if(l>=3)b.glow.tor([-1.2,h+1.9,-1.2],2.9,0xfff3a0,[Math.PI/2,0,0],[.02,40]);if(l>=4)b.glow.tor([-1.2,h+2.5,-1.2],2.1,COL.data,[Math.PI/2,0,0],[.02,40]);return h+1.5},
  lab(b,l){b.box([0,.14,0],[5.1,.28,5.1],0x7f68d4);b.glow.box([0,.29,0],[4.9,.03,4.9],0x7a3fd0);b.box([0,.32,0],[4.7,.05,4.7],0x4b3b92);
   if(l===0){b.cyl([0,.8,0],[3.2,1,3.2],0xefeaff,null,[10]);b.glow.cyl([0,.85,0],[3.24,.22,3.24],COL.lab,null,[10]);b.glass.dome([0,1.3,0],[2.8,2.4,2.8],0xc9a8ff);b.glow.ico([0,1.8,0],.8,0xffffff);return 2.6}
   const h=1.4+l*.75;b.cyl([0,.3+h/2,0],[3.4,h,3.4],0xefeaff,null,[12]);for(let y=.65;y<h;y+=.62)b.glow.cyl([0,.3+y,0],[3.44,.22,3.44],(y*10|0)%2?0xff9df0:COL.lab,null,[12]);
   b.cyl([0,h+.4,0],[4.3,.3,4.3],0xc3b2ff,null,[12]);b.glass.dome([0,h+.55,0],[3.7,3.6,3.7],0xd0b4ff);b.glow.ico([0,h+1.3,0],1.15,0xffffff,null,[1]);b.glow.tor([0,h+1.3,0],2.3,0xff9df0,[1.1,.2,0],[.022,40]);b.glow.tor([0,h+1.3,0],2.3,0x7fe8ff,[1.9,.6,0],[.022,40]);
   [[-1.9,1.7],[1.9,1.7],[1.9,-1.7]].slice(0,l).forEach(([x,z],i)=>{b.cyl([x,.85,z],[1.1,1.1,1.1],0xb7a6f2,null,[8]);b.glass.dome([x,1.4,z],[1,1.1,1],0xffb3f2);b.glow.sph([x,1.55,z],.36,i%2?0x7fe8ff:0xffd0f8)});
   if(l>=3){b.cyl([-1.9,h*.5+.3,-1.7],[.3,h+2.6,.3],0xc3b2ff,null,[8]);b.at([-1.9,h+2,-1.7],Math.PI/4,1,b=>{b.cone([0,0,0],[1.6,.6,1.6],0xffffff,[-1.9,0,0],[20]);b.glow.sph([0,.3,.55],.26,0xff9df0)})}
   if(l>=4)b.glow.tor([0,h+1.6,0],5,COL.lab,[Math.PI/2,0,0],[.012,48]);return h+2.6},
  prod(b,l){b.box([0,.14,0],[5.1,.28,5.1],0xc96a4a);b.glow.box([0,.29,0],[4.9,.03,4.9],0xd0701c);b.box([0,.32,0],[4.7,.05,4.7],0x7d3c48);
   if(l===0){b.box([0,1.05,-.3],[3.6,1.5,2.6],0xff9d6b);b.box([0,1.88,-.3],[3.8,.18,2.8],0xffe0b8);b.glow.quad([0,.85,1.01],[2.8,.7,1],0xfff0b0);for(let i=0;i<8;i++)b.box([-1.58+i*.45,1.45,1.25],[.45,.09,.7],i%2?0xffffff:0xff5a7a,[.45,0,0]);b.glow.box([0,2.4,0],[2,.7,.18],COL.prod);return 2.6}
   const h=[0,3,4.2,5.4,6.4,7.3,8.2][l];b.box([-.6,.3+h/2,-.6],[2.7,h,2.7],0xff8f63);windows(b,-.6,.35,-.6,2.7,h-.15,2.7,21+l,[0xfff0b0,0xffd35c,0xffffff,0xff9fc0],.46,.85);b.box([-.6,h+.4,-.6],[3,.24,3],0xffe0b8);
   b.box([1.35,1.1,1],[1.6,1.6,2.4],0xffc09a);b.box([1.35,1.97,1],[1.75,.16,2.55],0xffffff);b.glow.quad([1.35,.95,2.21],[1.3,.9,1],0xfff0b0);b.glow.quad([2.16,.95,1],[2,.9,1],0xfff0b0,[0,Math.PI/2,0]);
   b.box([.98,h*.62+.3,-.6],[.12,h*.5,2.1],0x2c1c4a);b.glow.quad([1.05,h*.62+.3,-.6],[1.9,h*.46,1],0xff4f9b,[0,Math.PI/2,0]);b.glow.quad([1.06,h*.68+.3,-.6],[1.3,h*.14,1],0xffffff,[0,Math.PI/2,0]);b.glow.quad([1.06,h*.5+.3,-.6],[1.5,h*.07,1],COL.prod,[0,Math.PI/2,0]);
   b.at([-.6,h+1.5,-.6],Math.PI/4,1,b=>{b.glow.cyl([0,0,0],[1.7,.2,1.7],COL.prod,[Math.PI/2,0,0],[28]);b.glow.box([0,0,.12],[.2,1.05,.06],0xa84300);b.glow.box([0,.16,.12],[.8,.16,.06],0xa84300);b.glow.box([0,-.16,.12],[.8,.16,.06],0xa84300)});
   if(l>=2)b.glow.box([1.35,2.6,1],[.16,.9,1.9],0x5fe6ff);
   if(l>=3){b.box([-.6,h+.75,-.6],[1.6,.5,1.6],0xffc09a);b.glow.tor([-.6,h*.8,-.6],4.6,COL.prod,[Math.PI/2,0,0],[.013,48])}if(l>=4)b.glow.tor([-.6,h*.55,-.6],4.4,0xff4f9b,[Math.PI/2,0,0],[.013,48]);return h+1.8}
 };
 const MODEL=(k,t,s)=>{const b=make();MOD[k](b,t,s||1);return b.done()};
 const LAND=(k,l)=>{const b=make();const h=LM[k](b,l);const G=b.done();G.userData.h=h;return G};
 return {make,dispose,COL,rnd,windows,rack,fan,tree,lamp,MODEL,LAND,MOD,LM,litM,glowM,glassM}
})();
