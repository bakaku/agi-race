// 离线渲染卡牌、事件、创始人插画和建筑图标：node tools/art/render.js [只渲染这些键…]
// 依赖 playwright（Chromium）。输出 assets/art/*.webp 和 src/art.js。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');const only=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));for(const f of ['vendor/three.r128.min.js','src/kit3d.js','tools/art/vignettes.js'])await p.addScriptTag({content:fs.readFileSync(path.join(R,f),'utf8')+(f.includes('kit3d')?';window.Kit3D=Kit3D':'')});
 await p.evaluate(()=>{const T=THREE,L=c=>new T.Color(c).convertSRGBToLinear();const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  window.shot=(id)=>{const v=VIG[id],W=v.icon?288:v.sq?320:480,H=v.icon?288:v.sq?320:300,S=2;r.setSize(W*S,H*S,false);const sc=new T.Scene();
   sc.add(new T.HemisphereLight(0xd0c8ff,0x5a3a90,.85));const d=new T.DirectionalLight(0xffeedd,1.25);d.position.set(-5,14,9);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-7,right:7,top:7,bottom:-7});d.shadow.bias=-.0008;d.shadow.normalBias=.03;d.shadow.radius=4;sc.add(d);const rim=new T.DirectionalLight(v.icon?0x8fd0ff:v.bg[1],.7);rim.position.set(6,4,-8);sc.add(rim);
   if(v.icon){sc.add(v.g())}else{const k=Kit3D.make();if(!v.sq)PAD(k,L(v.bg[0]).lerp(L(0x2b2d66),.45).convertLinearToSRGB().getHex(),v.bg[1]);v.f(k);sc.add(k.done())}
   const cam=new T.PerspectiveCamera(v.icon?22:v.sq?20:21,W/H,.1,100);cam.position.set(11,v.icon?9:8.2,11);const q=v.sq?[0,2.1,0]:[0,1.72,0];if(v.icon){const h=new T.Box3().setFromObject(sc).max.y;cam.position.multiplyScalar(Math.max(.98,.74+h*.075));q[1]=h*.44}if(v.sq){cam.position.set(6.5,4.4,6.5)}cam.lookAt(...q);r.setClearColor(0,0);r.render(sc,cam);
   const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),hx=n=>'#'+n.toString(16).padStart(6,'0');g.imageSmoothingQuality='high';
   if(!v.icon){const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,hx(v.bg[0]));a.addColorStop(1,hx(v.bg[1]));g.fillStyle=a;g.fillRect(0,0,W,H);const o=g.createRadialGradient(W/2,H*.5,10,W/2,H*.5,W*.5);o.addColorStop(0,'rgba(255,255,255,.42)');o.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=o;g.fillRect(0,0,W,H);
    g.save();g.translate(W/2,H*.5);g.globalAlpha=.09;g.fillStyle='#fff';for(let i=0;i<14;i++){g.rotate(Math.PI/7);g.beginPath();g.moveTo(0,0);g.lineTo(W,-26);g.lineTo(W,26);g.fill()}g.restore()}
   g.drawImage(r.domElement,0,0,W,H);
   // 泛光：只取发光件（其余材质涂黑），模糊后叠加
   const sv=[];sc.traverse(m=>{if(m.isMesh&&m.name!=='glow'){sv.push([m,m.material]);m.material=new T.MeshBasicMaterial({color:0})}});r.setClearColor(0,v.icon?0:1);r.render(sc,cam);if(!v.icon){g.globalCompositeOperation='lighter';g.filter='blur(7px)';g.globalAlpha=.5;g.drawImage(r.domElement,0,0,W,H);g.filter='blur(18px)';g.globalAlpha=.38;g.drawImage(r.domElement,0,0,W,H);g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over'}
   sc.traverse(m=>m.isMesh&&m.geometry.dispose());return c.toDataURL('image/webp',v.icon?.86:.8)}});return p};
 const p0=await open(),keys=(await p0.evaluate(()=>Object.keys(VIG))).filter(k=>!only.length||only.includes(k)),ev=await p0.evaluate(()=>EVKEYS);const pages=[p0,await open(),await open()];let n=0,bytes=0;
 await Promise.all(pages.map(async p=>{while(n<keys.length){const k=keys[n++];const u=await p.evaluate(k=>shot(k),k);const buf=Buffer.from(u.split(',')[1],'base64');bytes+=buf.length;fs.writeFileSync(path.join(R,'assets/art',k+'.webp'),buf)}}));
 const E=require(path.join(R,'src/core.js')).EVENTS;if(ev.length!==E.length)throw Error('事件插画 '+ev.length+' 张，EVENTS 有 '+E.length+' 个');
 fs.writeFileSync(path.join(R,'src/art.js'),'// 由 tools/art/render.js 生成：按 EVENTS 顺序排列的插画文件名\nconst ART_EV='+JSON.stringify(ev)+';\nconst art=k=>`assets/art/${k}.webp`;\n');
 console.log(keys.length+' 张，'+(bytes/1024|0)+' KB');await b.close()})();
