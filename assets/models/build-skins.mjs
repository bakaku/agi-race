import {NodeIO} from '@gltf-transform/core';
import {prune,dedup,weld} from '@gltf-transform/functions';
import fs from 'fs';
const io=new NodeIO();
const C='/tmp/kits/cyber/Cyberpunk Game Kit - Quaternius/',M='/tmp/kits/mega/kit/glTF/',K='/tmp/kits/kenney/Models/GLB format/';
const SK={
 cyber:{Platform_2x2_Empty:C+'Platforms',Platform_2x2:C+'Platforms',Platform_4x4:C+'Platforms',Platform_1x1_Empty:C+'Platforms',Platform_2x1_Empty:C+'Platforms',Platform_4x2:C+'Platforms',AC_Stacked:C+'Platforms',AC:C+'Platforms',Antenna_1:C+'Platforms',Antenna_2:C+'Platforms',Tank:C+'Pickups and Objects',Pickup_Tank:C+'Pickups and Objects',Computer_Large:C+'Platforms',Computer:C+'Platforms',Light_Square:C+'Platforms',Turret_Teleporter:C+'Enemies',TV_1:C+'Platforms',Lootbox:C+'Pickups and Objects',Sign_1:C+'Platforms',Sign_Corner_1:C+'Platforms',Sign_4:C+'Platforms'},
 mega:{Platform_Metal:M+'Platforms',Platform_DarkPlates:M+'Platforms',Platform_CenterPlate:M+'Platforms',Platform_Metal2:M+'Platforms',Prop_Crate4:M+'Props',Prop_Crate3:M+'Props',Column_Pipes:M+'Columns',Column_Astra:M+'Columns',Prop_Barrel_Large:M+'Props',Prop_Computer:M+'Props',Prop_ItemHolder:M+'Props',Prop_Chest:M+'Props',Door_Frame_SquareTall:M+'Walls',Prop_Fan_Small:M+'Props',Prop_AccessPoint:M+'Props'},
 kenney:{'floor-panel':K,'floor-detail':K,floor:K,'container-tall':K,'container-wide':K,container:K,'pipe-ring-colored':K,'table-display-planet':K,'structure-barrier-high':K,'structure':K,'computer-system':K,'display-wall-wide':K,'computer-wide':K,'table-display':K},
};
async function readOne(dir,name){for(const ext of ['.glb','.gltf']){const p=dir+'/'+name+ext;if(fs.existsSync(p))return io.read(p)}for(const sub of fs.readdirSync(dir+'/..')){for(const ext of ['.glb','.gltf']){const p=dir+'/../'+sub+'/'+name+ext;if(fs.existsSync(p))return io.read(p)}}throw new Error('missing '+name+' in '+dir)}
for(const [skin,map] of Object.entries(SK)){
 const out=new (await import('@gltf-transform/core')).Document();out.createBuffer();const scene=out.createScene('S');
 for(const [name,dir] of Object.entries(map)){const d=await readOne(dir,name);
  const before=new Set(out.getRoot().listNodes());out.merge(d);
  // collect merged scene roots
  const sc=out.getRoot().listScenes().filter(s=>s!==scene);
  const holder=out.createNode(name);scene.addChild(holder);
  sc.forEach(s=>{s.listChildren().forEach(n=>{s.removeChild(n);holder.addChild(n)});s.dispose()})}
 const bufs=out.getRoot().listBuffers();const b0=bufs[0];out.getRoot().listAccessors().forEach(a=>a.setBuffer(b0));bufs.slice(1).forEach(b=>b.dispose());
 await out.transform(dedup(),prune());
 await io.write(`/tmp/skinbuild/${skin}.glb`,out);console.log(skin,fs.statSync(`/tmp/skinbuild/${skin}.glb`).size)}
// polyfork: keep selected building nodes
{const KEEP=['prop-battery','bldg-depot','bldg-reactor','fuel-tank','bldg-ice-plant','comms-dish','bldg-hab-dome','bldg-greenhouse','bldg-observation-tower','bldg-garage','bldg-hangar','bldg-command','landing-pad','solar-array'];
 const d=await io.read('/tmp/kits/polyfork.glb');const root=d.getRoot().listScenes()[0].listChildren()[0];const seen=new Set();
 root.listChildren().forEach(n=>{const nm=n.getName();if(KEEP.includes(nm)&&!seen.has(nm)){seen.add(nm)}else{root.removeChild(n);n.dispose()}});
 await d.transform(dedup(),prune());await io.write('/tmp/skinbuild/poly.glb',d);console.log('poly',fs.statSync('/tmp/skinbuild/poly.glb').size,[...seen])}
