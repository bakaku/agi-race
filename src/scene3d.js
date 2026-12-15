// ===== 赛博朋克 2.5D 园区（Three.js）=====
const S3=(()=>{
 if(!window.THREE)return null;
 const T=THREE,box=document.getElementById('scene3d');
 let W=box.clientWidth||400,H=box.clientHeight||300;
 let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(W,H);r.setClearColor(0x000000,0);r.domElement.setAttribute('aria-hidden','true');box.appendChild(r.domElement);
 const sc=new T.Scene();sc.fog=new T.Fog(0x05040d,50,110);
 let zoom=13,zoomT=13;const cam=new T.OrthographicCamera(-1,1,1,-1,1,300);
 let ang=Math.PI/4;function place(){cam.position.set(Math.cos(ang)*60,45,Math.sin(ang)*60);cam.lookAt(0,3,0)}place();
 const hemi=new T.HemisphereLight(0x6a5cff,0x0a0018,.9);sc.add(hemi);
 const dl=new T.DirectionalLight(0xff4fd8,.7);dl.position.set(-10,20,8);sc.add(dl);
 const dl2=new T.DirectionalLight(0x00e5ff,.6);dl2.position.set(12,14,-10);sc.add(dl2);
 const g=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0x0b0820,roughness:.9}));g.rotation.x=-Math.PI/2;sc.add(g);
 let grid=null;function mkGrid(a,b,op){if(grid){sc.remove(grid);grid.geometry.dispose()}grid=new T.GridHelper(160,80,a,b);grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=op;sc.add(grid)}mkGrid(0xff2bd6,0x1b3a6b,.5);
 // 选址环境：地面/网格/雾 + 背景（CSS 画天空和星球）
 const HEMI={sea:0x2aa8ff,sky:0xffc8a0,earth:0x6a5cff,polar:0x9fdfff,orbit:0x8fc8ff,moon:0xc8ccd8,mars:0xffa070,belt:0x9a7cff};
 const ENV={sea:{g:0x041826,a:0x00c8ff,b:0x0a3a5a,op:.4,fog:0x021a2e},sky:{g:0x2a3f8a,a:0xffb86b,b:0x4a5fa8,op:.35,fog:0x3a4f9a,floor:'pad'},earth:{g:0x0b0820,a:0xff2bd6,b:0x1b3a6b,op:.5,fog:0x05040d},polar:{g:0x1a2a3a,a:0x7fe7ff,b:0x2a4a66,op:.45,fog:0x0a1420},
  orbit:{g:0x0c1018,a:0x00f0ff,b:0x16324a,op:.35,fog:0x01020a,floor:'pad'},moon:{g:0x2b2b30,a:0x9aa3b5,b:0x3c3f4a,op:.35,fog:0x000000},
  mars:{g:0x4a1c10,a:0xff7a3d,b:0x6a2a14,op:.35,fog:0x2a0c06},belt:{g:0x141018,a:0xb48cff,b:0x2a2040,op:.35,fog:0x040208,floor:'pad'}};
 let envId='earth';
 function setEnv(id){const e=ENV[id]||ENV.earth;envId=id in ENV?id:'earth';hemi.color.setHex(HEMI[envId]);g.material.color.setHex(e.g);mkGrid(e.a,e.b,e.op);sc.fog.color.setHex(e.fog);
  const pad=e.floor==='pad';g.scale.set(pad?.22:1,pad?.22:1,1);grid.scale.set(pad?.22:1,1,pad?.22:1);
  box.className=box.className.replace(/\benv-\w+/g,'').trim()+' env-'+envId}
 // ---- AGI core, evolves in 4 stages ----
 const core=new T.Group();sc.add(core);
 const coreMat=new T.MeshStandardMaterial({color:0x111133,emissive:0x00e5ff,emissiveIntensity:.25,metalness:.6,roughness:.3,flatShading:true});
 const coreGeos=[0,1,2,3].map(d=>new T.IcosahedronGeometry(1.8,d));
 const ico=new T.Mesh(coreGeos[0],coreMat);ico.position.y=6;core.add(ico);
 const wire=new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(2.6,1)),new T.LineBasicMaterial({color:0x00f0ff,transparent:true,opacity:.6}));wire.position.y=6;core.add(wire);
 const ped=new T.Mesh(new T.CylinderGeometry(2.6,3.2,1.4,6),new T.MeshStandardMaterial({color:0x14102e,metalness:.7,roughness:.4}));ped.position.y=.7;core.add(ped);
 const pe=new T.LineSegments(new T.EdgesGeometry(ped.geometry),new T.LineBasicMaterial({color:0xff2bd6}));pe.position.copy(ped.position);core.add(pe);
 const beam=new T.Mesh(new T.CylinderGeometry(.3,.3,80,8,1,true),new T.MeshBasicMaterial({color:0x00f0ff,transparent:true,opacity:0,depthWrite:false}));beam.position.y=40;core.add(beam);
 const rings=[0,1,2].map(i=>{const m=new T.Mesh(new T.TorusGeometry(3.4+i*.9,.06,6,64),new T.MeshBasicMaterial({color:i===1?0x00f0ff:0xff2bd6,transparent:true,opacity:i?0:1}));m.position.y=6;m.rotation.x=Math.PI/2+i*.5;core.add(m);return m});
 // ---- shared building parts ----
 const COL={gpu:0x00f0ff,data:0xff2bd6,lab:0xa06bff,prod:0xffd23f};
 const bodyMat=new T.MeshStandardMaterial({color:0x120f2a,metalness:.5,roughness:.45});
 const gm={};const glowM=c=>gm[c]||(gm[c]=new T.MeshBasicMaterial({color:c}));
 const lm={};const lineM=c=>lm[c]||(lm[c]=new T.LineBasicMaterial({color:c,transparent:true,opacity:.9}));
 const stripG=new T.BoxGeometry(1,.12,.5),haloG=new T.TorusGeometry(1.9,.07,6,40);
 const add=(G,geo,mat,y)=>{const m=new T.Mesh(geo,mat);m.position.y=y;G.add(m);return m};
 const outline=(G,geo,c,y)=>{const l=new T.LineSegments(new T.EdgesGeometry(geo),lineM(c));l.position.y=y;G.add(l);return l};
 // tier 0: n<5, tier 1: n<12, tier 2: rest (bigger, haloed "flagship" buildings)
 const tierOf=n=>n<5?0:n<12?1:2;
 // ---- 皮肤：外部模型包 ----
 const P=(a)=>a.map(t=>t.map(x=>Array.isArray(x)?x:[x,1]));
 const SKINS={
  neon:{name:'霓虹原版',credit:'程序生成'},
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
 let skin='neon';const tplCache={};const amb=new T.AmbientLight(0xffffff,0);sc.add(amb);
 const baseRingG=new T.RingGeometry(1.25,1.45,32);
 function prepTemplates(id,root){const sp=SKINS[id].spec,need=new Set();Object.values(sp).forEach(ts=>ts.forEach(t=>t.forEach(([n])=>need.add(n))));const out={};
  root.updateMatrixWorld(true);
  root.traverse(o=>{if(need.has(o.name)&&!out[o.name]){const w=new T.Group();const c=o.clone(true);
    // bake world transform of the node into the clone
    o.matrixWorld.decompose(c.position,c.quaternion,c.scale);w.add(c);w.updateMatrixWorld(true);
    const b=new T.Box3().setFromObject(w),ctr=b.getCenter(new T.Vector3());c.position.x-=ctr.x;c.position.z-=ctr.z;c.position.y-=b.min.y;
    const br=SKINS[id].bright||1;w.traverse(m=>{if(m.isMesh){m.material=m.material.clone();if(m.material.color&&br!==1){m.material.color.multiplyScalar(br)}if(m.material.emissive&&m.material.color){m.material.emissive.add(m.material.color.clone().multiplyScalar(.12))}if(m.material.metalness>.4)m.material.metalness=.35;if(m.material.roughness<.35)m.material.roughness=.45}});
    const sz=b.getSize(new T.Vector3());out[o.name]={g:w,sx:Math.max(sz.x,sz.z)||1,sy:sz.y||1}}});
  return out}
 function setSkin(id,cb){if(!SKINS[id])id='neon';const done=()=>{skin=id;amb.intensity=id==='neon'?0:.55;rebuild();cb&&cb(true)};
  if(id==='neon'||tplCache[id])return done();
  if(!T.GLTFLoader){cb&&cb(false);return}
  const fail=e=>{console.warn('skin load failed',e);cb&&cb(false)};
  const parse=()=>{try{const b=atob(window.__SKIN[id]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    new T.GLTFLoader().parse(u.buffer,'',g=>{tplCache[id]=prepTemplates(id,g.scene);delete window.__SKIN[id];done()},fail)}catch(e){fail(e)}};
  if(window.__SKIN&&window.__SKIN[id])return parse();
  const sc=document.createElement('script');sc.src=SKINS[id].file;sc.onload=parse;sc.onerror=fail;document.head.appendChild(sc)}
 function makeSkin(k,n){const tier=tierOf(n),sz=[1,1.25,1.5][tier],sk=SKINS[skin].scale||1,F=2.7*sz*sk,HM=[4,6.5,9.5][tier]*sk;const lib=tplCache[skin],parts=SKINS[skin].spec[k][tier];
  const G=new T.Group();let y=0;
  parts.forEach(([nm,f])=>{const t=lib[nm];if(!t)return;const s=Math.min(F*f/t.sx,HM/t.sy);const m=t.g.clone(true);m.scale.setScalar(s);m.position.y=y;
   m.rotation.y=((n*7)%4)*Math.PI/2*(nm.startsWith('Platform')||nm.startsWith('floor')?0:1);G.add(m);y+=t.sy*s});
  const ring=new T.Mesh(baseRingG,glowM(COL[k]));ring.rotation.x=-Math.PI/2;ring.position.y=.06;ring.scale.setScalar(sz*1.05);G.add(ring);
  G.userData.h=Math.max(1,y);return G}
 function make(k,n){if(skin!=='neon'&&tplCache[skin]){const G=makeSkin(k,n),tier=tierOf(n),sz=[1,1.25,1.5][tier];if(tier===2){const halo=add(G,haloG,glowM(COL[k]),G.userData.h+.6);halo.rotation.x=Math.PI/2;halo.userData.halo=1;halo.scale.setScalar(sz*.8)}G.userData.tier=tier;return G}
  return makeNeon(k,n)}
 function makeNeon(k,n){const G=new T.Group(),c=COL[k],tier=tierOf(n),sz=[1,1.25,1.5][tier];
  if(k==='gpu'){const h=(5+((n*37)%5))*[1,1.4,1.9][tier],w=2*sz;const geo=new T.BoxGeometry(w,h,w);add(G,geo,bodyMat,h/2);outline(G,geo,c,h/2);
   for(let y=.8;y<h-.4;y+=.9){const s=add(G,stripG,glowM(c),y);s.scale.set(w+.04,1,1);s.position.z=w/2-.2;const s2=add(G,stripG,glowM(c),y);s2.scale.set(w+.04,1,1);s2.rotation.y=Math.PI/2;s2.position.x=w/2-.2}
   const tip=add(G,new T.BoxGeometry(.25,.9,.25),glowM(0xff2bd6),h+.45);tip.userData.blink=n;G.userData.h=h}
  else if(k==='data'){const geo=new T.BoxGeometry(3*sz,1.8*sz,2.4*sz);add(G,geo,bodyMat,.9*sz);outline(G,geo,c,.9*sz);
   const tanks=tier===2?3:2;for(let j=0;j<tanks;j++){const x=(j-(tanks-1)/2)*1.5*sz;const cg=new T.CylinderGeometry(.45*sz,.45*sz,2.4*sz,12);const cy=add(G,cg,bodyMat,1.8*sz+1.2*sz);cy.position.x=x;const ce=outline(G,cg,c,cy.position.y);ce.position.x=x}
   const bar=add(G,new T.BoxGeometry(3*sz+.05,.14,2.4*sz+.05),glowM(c),1.8*sz+.02);G.userData.h=4.8*sz}
  else if(k==='lab'){const hh=3.6*[1,1.5,2.1][tier];const geo=new T.CylinderGeometry(1.4*sz,1.6*sz,hh,6);add(G,geo,bodyMat,hh/2);outline(G,geo,c,hh/2);
   const dome=add(G,new T.SphereGeometry(1.1*sz,14,8,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x2a1650,emissive:c,emissiveIntensity:.7,transparent:true,opacity:.85}),hh);G.userData.h=hh+1.2*sz}
  else{const hh=2.2*[1,1.6,2.4][tier];const geo=new T.BoxGeometry(2.2*sz,hh,2.2*sz);add(G,geo,bodyMat,hh/2);outline(G,geo,c,hh/2);
   const sign=add(G,new T.PlaneGeometry(2.6*sz,1.3*sz),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,side:T.DoubleSide}),hh+1.2*sz);sign.userData.spin=1;
   const se=outline(G,new T.BoxGeometry(2.6*sz,1.3*sz,.01),0xff2bd6,hh+1.2*sz);se.userData.spin=1;G.userData.h=hh+2*sz}
  if(tier===2){const halo=add(G,haloG,glowM(c),G.userData.h+.6);halo.rotation.x=Math.PI/2;halo.userData.halo=1;halo.scale.setScalar(sz*.8)}
  G.userData.tier=tier;return G}
 const slots=[];for(let ring=1;ring<=8;ring++){const n=6*ring+2,R=5+ring*3.8;for(let j=0;j<n;j++){const a=j/n*Math.PI*2+ring*.4;slots.push([Math.cos(a)*R,Math.sin(a)*R,R])}}
 let built=[];
 // ---- particles: ambient + build bursts ----
 const pg=new T.BufferGeometry(),PN=220,pp=new Float32Array(PN*3);for(let i=0;i<PN;i++){pp[i*3]=(Math.random()-.5)*90;pp[i*3+1]=Math.random()*24;pp[i*3+2]=(Math.random()-.5)*90}
 pg.setAttribute('position',new T.BufferAttribute(pp,3));sc.add(new T.Points(pg,new T.PointsMaterial({color:0x00f0ff,size:.2,transparent:true,opacity:.7})));
 const bursts=[];const shockG=new T.RingGeometry(.8,1.1,40);
 function burstAt(x,z,c){const m=new T.Mesh(shockG,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.15,z);sc.add(m);
  const col=new T.Mesh(new T.CylinderGeometry(.6,.6,14,10,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));col.position.set(x,7,z);sc.add(col);bursts.push({m,col,t:0})}
 let prog=0,risk=0,pending=[],flash=0;
 function sync(s){const want=[];['gpu','data','lab','prod'].forEach(k=>{for(let i=0;i<s.b[k];i++)want.push(k+'_'+i)});
  for(let i=built.length-1;i>=0;i--){if(!want.includes(built[i].id)){sc.remove(built[i].g);built.splice(i,1)}}
  const used=new Set(built.map(b=>b.slot));let si=0,fresh=0;
  want.forEach(id=>{if(built.find(b=>b.id===id))return;const [k,ns]=id.split('_'),n=+ns;while(used.has(si))si++;used.add(si);const g=make(k,n);const sl=slots[si%slots.length];g.position.set(sl[0],0,sl[1]);g.scale.set(1,.01,1);g.userData.grow=-fresh*.08;fresh++;sc.add(g);built.push({id,g,slot:si,k});
   if(fresh<=6)burstAt(sl[0],sl[1],COL[k]);if(n===5||n===12){flash=1}});
  const far=built.reduce((m,b)=>Math.max(m,slots[b.slot%slots.length][2]),0);zoomT=Math.max(W<520?12:13,far*.9+6);
  prog=s.p/100;risk=Math.min(1,s.risk/100)}
 function reset(){built.forEach(b=>sc.remove(b.g));built=[];prog=0;risk=0}
 function rebuild(){built.forEach(b=>{sc.remove(b.g);const [k,ns]=b.id.split('_');const g=make(k,+ns);const sl=slots[b.slot%slots.length];g.position.set(sl[0],0,sl[1]);g.userData.grow=1;sc.add(g);b.g=g})}
 function resize(){W=box.clientWidth||400;H=box.clientHeight||300;r.setSize(W,H);proj()}
 function proj(){cam.left=-zoom*W/H;cam.right=zoom*W/H;cam.top=zoom;cam.bottom=-zoom;cam.updateProjectionMatrix()}
 const ro3=new ResizeObserver(resize);ro3.observe(box);resize();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;const t0=performance.now();let lastT=t0;
 function frame(now){const t=(now-t0)/1000,dt=Math.min(.1,(now-lastT)/1000);lastT=now;
  zoom+=(zoomT-zoom)*Math.min(1,dt*2);proj();
  if(!reduce){ang=Math.PI/4+Math.sin(t*.05)*.5;place();ico.rotation.y=t*.6;ico.rotation.x=t*.3;wire.rotation.y=-t*.25;rings.forEach((m,i)=>m.rotation.z=t*(.4+i*.25)*(i%2?-1:1));
   const a=pg.attributes.position.array;for(let i=0;i<PN;i++){a[i*3+1]+=.03+prog*.05;if(a[i*3+1]>24)a[i*3+1]=0}pg.attributes.position.needsUpdate=true}
  const stage=prog>=.75?3:prog>=.5?2:prog>=.25?1:0;if(ico.geometry!==coreGeos[stage])ico.geometry=coreGeos[stage];
  rings.forEach((m,i)=>m.material.opacity+=((i<=stage-0?1:0)*(i?.8:1)-m.material.opacity)*.05);
  coreMat.emissiveIntensity=.3+prog*2.4+flash*2;const k=.8+prog*.9;ico.scale.setScalar(k);wire.scale.setScalar(k*(1+Math.sin(t*2)*.03*stage));
  beam.material.opacity=stage>=2?(prog-.45)*.9:0;flash=Math.max(0,flash-dt*1.5);
  wire.material.color.copy(new T.Color(0x00f0ff).lerp(new T.Color(0xff3355),risk));
  built.forEach(b=>{const u=b.g.userData;if(u.grow<1){u.grow=Math.min(1,u.grow+dt*2.2);const e=Math.max(0,u.grow);const o=1+Math.sin(Math.min(1,e)*Math.PI)*.12;b.g.scale.set(o,Math.max(.01,1-Math.pow(1-e,3)),o)}
   b.g.children.forEach(c=>{if(reduce)return;if(c.userData.spin)c.rotation.y=t*.8;if(c.userData.halo)c.rotation.z=t*1.2;if(c.userData.blink!==undefined)c.visible=Math.sin(t*3+c.userData.blink)>-.3})});
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.t+=dt;const e=b.t/0.8;b.m.scale.setScalar(1+e*2.5);b.m.material.opacity=Math.max(0,.9*(1-e));b.col.material.opacity=Math.max(0,.5*(1-e*1.3));b.col.scale.set(1-e*.6,1,1-e*.6);if(e>=1){sc.remove(b.m);sc.remove(b.col);b.m.material.dispose();b.col.material.dispose();b.col.geometry.dispose();bursts.splice(i,1)}}
  r.render(sc,cam);requestAnimationFrame(frame)}
 requestAnimationFrame(frame);r.render(sc,cam);
 return {setEnv,sync,reset,setSkin,SKINS,getSkin:()=>skin,burst:()=>{flash=Math.min(1,flash+.4)}};
})();
