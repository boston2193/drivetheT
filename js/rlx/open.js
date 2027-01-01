import*as T from'three';import{rest,learn}from'../rest.js';import{flat}from'../outdoor.js';import{RLX,ASHLAND,GROUND}from'../city.js';import{PORTAL_S,PORTAL_F,fork}from'../track.js';import{BRT}from'../branch.js';import{snowy,SNOW}from'../snow.js';import{lampMap,lampUse}from'../lamplight.js';import{Pools}from'../night.js';import{PHONE,lean}from'../phone.js';
// The Red Line south of Andrew, out in the open: the ramp up to daylight, Columbia Junction and JFK/UMass with everything around them.
// None of it is part of the loading: it is put together a few milliseconds at a time on the way there (js/rlx/build.js), like the tunnels (js/line.js).
const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
// The two regions. land: its corners; mouth: [where the dark behind the tunnel mouth hangs, from where on it is seen]; wake: when to start building; fast: when to hurry; near: where its street lamps are the ones that count
export const JFK={name:'rlx',land:RLX,mouth:[PORTAL_S-60,s=>s>PORTAL_S+330],wake:s=>s>10700&&s<16500||s<0,drop:s=>s<10300||s>16900,fast:s=>s>13200,near:s=>s>12000&&s<=15300,load:async()=>{const[{build},d,w]=await Promise.all([import('./build.js'),get('data/rlx.json'),get('data/brtway.json')]);return o=>build({...o,d,way:fork(o.track,w)})}};
export const ASHMONT={name:'ash',land:ASHLAND,mouth:[PORTAL_F+60,s=>s<PORTAL_F-700],wake:s=>s>13300||s<0,drop:s=>s<12900,fast:s=>s>14300,near:s=>s>15300,load:async()=>{const[{build},{upTo},d,r,w]=await Promise.all([import('../ash/build.js'),import('./build.js'),get('data/ashmont.json'),get('data/rlx.json'),get('data/brtway.json')]),road=upTo(r.roads,RLX[2][1]).filter(q=>q[1]&&q[0]>12);return o=>build({...o,d,road,way:fork(o.track,w),cut:BRT})}};
// throws a finished part away: its shapes, and every picture that nothing else in the scene shows
export function scrap(G,world,scene){const own=new Set(world?.toss||[]),used=new Set(),pics=(r,f)=>r.traverse(m=>{for(const a of[].concat(m.material||[]))for(const k in a)if(a[k]?.isTexture)f(a[k])});G.traverse(m=>{m.geometry?.dispose();if(m.isInstancedMesh)m.dispose();for(const t of m.userData.toss||[])own.add(t)});pics(G,t=>own.add(t));scene.remove(G);pics(scene,t=>used.add(t));for(const t of own)if(!used.has(t))t.dispose()}
const FAR=PHONE?450:700;let owner=null;// whose street lamps light the ground just now
export class Outdoors{
  constructor(track,mats,U,scene,o=JFK){Object.assign(this,{track,mats,U,scene,o,G:new T.Group(),warm:[],done:false,on:false,world:null});this.G.name=o.name;scene.add(this.G);
    // until then there is bare ground, so that no hole shows from above
    if(o.land){this.plain=flat(o.land.map(q=>new T.Vector2(...q)),[],GROUND-.03,mats.ground);this.plain.receiveShadow=false;scene.add(this.plain)}
    // the tunnel is only built near the train; from further off its mouth is simply dark
    if(o.mouth){const[s0]=o.mouth,f=track.frame(s0),c=this.cap=new T.Mesh(new T.PlaneGeometry(16,9),new T.MeshBasicMaterial({color:0,side:T.DoubleSide,fog:false}));c.position.set(f.x,f.y+1.5,f.z);c.rotation.y=track.yaw(s0);c.visible=false;scene.add(c)}}
  begin(){return this.job??=(async()=>{const f=await this.o.load();if(!this.gone)this.it=f({track:this.track,mats:this.mats,U:this.U});return this})().catch(e=>{this.job=null;console.warn(this.o.name+':',e)})}
  // one more step; true once everything stands
  step(){if(this.done)return true;if(!this.it)return false;const q=this.it.next(),o=q.value;if(q.done){this.world=o;this.done=true;this.it=null;if(this.plain)this.plain.visible=false;if(this.late)this.nights(...this.late);return true}
    if(o?.isObject3D){const few=new Map();o.traverse(q=>{const k=q.material?.userData?.snow;if(k)few.set(q.material,{k});if(q.material?.userData?.dry)few.set(q.material,null)});snowy(o,few);if(SNOW.on)o.winter?.(true);lean(o);o.visible=false;this.G.add(o);this.warm.push(o);const p=learn(o);if(p){o.userData.wait=true;p.then(()=>o.userData.wait=false)}}return false}
  update(s,dt,G){if(this.o.wake(s))this.begin();if(!this.done){const t=performance.now(),max=this.o.fast(s)||G?.mode=='menu'?9:3;while(this.it&&performance.now()-t<max&&!this.step());}
    // every finished part goes to the graphics card while nothing of it can be seen
    if(this.just){for(const m of this.just)m.frustumCulled=true;if(!this.on)this.just.root.visible=false;this.just=null}
    if(this.warm.length&&(s>0||this.o.below)&&(this.on||!this.warm[0].userData.wait)){const n=this.on?this.warm.length:1;for(let i=0;i<n;i++){const o=this.warm.shift();o.visible=true;if(!this.on){const L=[];o.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;L.push(m)}});L.root=o;this.just=L}}this.G.visible=true}
    if(this.on&&this.done)this.world.update(s,dt,G)}
  // small things (up to FAR/10 across) are not drawn from further off than FAR metres. By layer, because the region itself switches .visible
  thin(s){if(!this.small){this.small=[];const w=new T.Vector3();this.G.updateMatrixWorld(true);this.G.traverse(m=>{if(!m.isMesh||!m.layers.mask)return;const g=m.isInstancedMesh?m:m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere;if(!b||!(b.radius<FAR/10))return;w.copy(b.center).applyMatrix4(m.matrixWorld);this.small.push([m,w.x,w.z,m.layers.mask])})}
    const f=this.track.frame(s);for(const[m,x,z,k]of this.small){const d=(x-f.x)**2+(z-f.z)**2;if(m.layers.mask?d>(FAR+30)**2:d<FAR*FAR)m.layers.mask=d<FAR*FAR?k:0}}
  // see(s, open): s = 0 when the train is nowhere near; open = daylight is in sight
  see(s,open){if(this.cap)this.cap.visible=!!s&&this.o.mouth[1](s);const on=!!s&&open;if(on!=this.on){this.on=on;for(const o of this.G.children)if(!this.warm.includes(o))o.visible=on}this.G.visible=on||!!this.just||this.warm.length>0;if(on&&this.done&&!this.warm.length&&(!(this.tk=((this.tk||0)+1)%15)||Math.abs(s-this.at)>40)){this.at=s;this.thin(s)}if(this.nl)this.nl.g.visible=on&&this.dark;const near=this.o.near(s);if(near!=this.near){this.near=near;if(this.map&&near)lampUse(this.map),owner=this;else if(owner==this)lampUse(null),owner=null}}
  // the street lamps and the lamps of the station
  nights(on){if(!this.done){this.late=[on];return}this.dark=on;if(on&&!this.nl){this.map=lampMap(this.world.lamps,(x,z,y,l)=>y-(l[4]||6.4),{reach:8,win:640,keep:true});this.nl=new Pools(this.scene,this.world.lamps,null,{halo:1.7});if(this.near)lampUse(this.map),owner=this}if(this.nl)this.nl.lit=on}
  // a phone has no room for what lies far behind: it is thrown away, and built again should the train come back
  spare(s){if(PHONE&&this.done&&s>0&&this.o.drop?.(s))this.toss()}
  toss(){const old=this.G,dark=this.dark??this.late?.[0];scrap(old,this.world,this.scene);this.see(0,false);if(this.nl)this.scene.remove(this.nl.g);
    this.G=new T.Group();this.G.name=old.name;this.scene.add(this.G);Object.assign(this,{it:null,job:null,done:false,on:false,world:null,warm:[],just:null,small:null,nl:null,map:null,dark:undefined,late:dark==null?undefined:[dark]});if(this.plain)this.plain.visible=true}
  async settle(){await this.begin();while(this.it&&!this.step())await rest();for(const o of this.warm.splice(0))o.visible=this.on}
  winter(on){for(const o of this.G.children)o.winter?.(on)}
  // someone is quicker than the menu: the rest right now
  flush(){this.begin();while(this.it&&!this.step());for(const o of this.warm.splice(0))o.visible=this.on}}
