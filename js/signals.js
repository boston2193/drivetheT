import * as T from 'three';import{IN,SUM,wo}from'./flip.js';import{BRT}from'./branch.js';
// Wayside signals along the line: green over red. Green as you come up to them, red behind the train, like the real blocks.
const run=(a,b,d)=>{const o=[],n=Math.round((b-a)/d);for(let i=0;i<=n;i++)o.push(Math.round(a+(b-a)*i/n));return o};
const SOUTH=[250,...run(430,1240,162),1420,1545,...run(1790,2600,162),...run(2900,4090,170),4460,4600,...run(4800,5860,176),...run(6090,6200,110),...run(6460,7370,182),7692,7898,8052,8168,8286,8404,8522,8622,8952,9072,9178,9284,9388,9584,...run(9985,10310,108),10520,10640,10760,...run(10850,11500,162),...run(11860,12960,157),...run(13190,13530,170),...(BRT?[13700,13860,14010,14160,...run(14480,19880,180),...run(20170,21190,170),...run(21420,23240,182),...run(23470,25340,187),...run(25640,28190,196),28330]:[13700,13860,14010,14160,...run(14470,15290,164),15510,15650,15800,...run(15950,16430,160),...run(16580,16900,160),17100,17260,17420,...run(17560,17860,150),18050,...run(18200,18800,150)])];
// northbound: the same places read backwards, but not the one that would stand on the platform at Park
export const BLOCKS=IN?[...SOUTH.filter(s=>s!=9584),9745].map(s=>SUM-s).sort((a,b)=>a-b):SOUTH;
export function buildSignals(track){
  const G=new T.Group(),n=BLOCKS.length,m4=new T.Matrix4(),q=new T.Quaternion(),one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0);
  const base=BLOCKS.map(s=>{const out=wo(s)>7870&&wo(s)<8930||wo(s)>13570&&(BRT||!(wo(s)>17470&&wo(s)<18848)),l=out?2.15:1.84;return{out,m:new T.Matrix4().compose(new T.Vector3(...track.point(s,l,2.62)),new T.Quaternion().setFromAxisAngle(up,track.yaw(s)-.10),one)}});
  const box=(w,h,d,c,y,z,only)=>{const l=base.filter(b=>!only||b.out),i=new T.InstancedMesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.7}),l.length);l.forEach((b,k)=>i.setMatrixAt(k,m4.makeTranslation(0,y,z).premultiply(b.m)));i.frustumCulled=false;i.castShadow=true;G.add(i)};
  /* every one stands on a post of its own, in the tunnels too: they used to hang in the air (the user, 2 Jan 2027, at Park) */box(.09,2.6,.09,0x1b1c1d,-1.55,-.06);box(.24,.05,.24,0x232425,-2.80,-.06);box(.32,.92,.16,0x0b0b0c,0,0);box(.44,1.04,.03,0x101011,0,-.06);
  const lens=new T.InstancedMesh(new T.CircleGeometry(.115,28),new T.MeshBasicMaterial(),n*2),hood=new T.InstancedMesh(new T.CylinderGeometry(.135,.135,.15,18,1,true,-1.7,3.4).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x040404,side:T.DoubleSide}),n*2);
  base.forEach((b,i)=>[.22,-.22].forEach((y,k)=>{lens.setMatrixAt(i*2+k,m4.makeTranslation(0,y,.084).premultiply(b.m));hood.setMatrixAt(i*2+k,m4.makeTranslation(0,y,.15).premultiply(b.m))}));lens.frustumCulled=hood.frustumCulled=false;G.add(lens,hood);
  const c=new T.Color(),was=[];
  const set=(i,red)=>{if(was[i]===red)return;was[i]=red;lens.setColorAt(i*2,red?c.setRGB(.004,.03,.012):c.setRGB(.15,2.6,.9));lens.setColorAt(i*2+1,red?c.setRGB(7,.16,.10):c.setRGB(.05,.004,.003));lens.instanceColor.needsUpdate=true};
  const update=s=>BLOCKS.forEach((b,i)=>set(i,s>b-1&&s<b+260));update(0);
  return{group:G,update}}
