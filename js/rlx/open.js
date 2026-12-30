import*as T from'three';import{rest,learn}from'../rest.js';import{flat}from'../outdoor.js';import{RLX,GROUND}from'../city.js';import{PORTAL_S}from'../track.js';import{snowy,SNOW}from'../snow.js';import{lampMap,lampUse}from'../lamplight.js';import{Pools}from'../night.js';
// The Red Line south of Andrew, out in the open: the ramp up to daylight, Columbia Junction and JFK/UMass with everything around them.
// None of it is part of the loading: it is put together a few milliseconds at a time on the way there (js/rlx/build.js), like the tunnels (js/line.js).
export class Outdoors{
  constructor(track,mats,U,scene){Object.assign(this,{track,mats,U,scene,G:new T.Group(),warm:[],done:false,on:false,world:null});this.G.name='rlx';scene.add(this.G);
    // until then there is bare ground, so that no hole shows from above
    this.plain=flat(RLX.map(q=>new T.Vector2(...q)),[],GROUND-.03,mats.ground);this.plain.receiveShadow=false;scene.add(this.plain);
    // the tunnel is only built near the train; from further off its mouth is simply dark
    {const f=track.frame(PORTAL_S-60),c=this.cap=new T.Mesh(new T.PlaneGeometry(16,9),new T.MeshBasicMaterial({color:0,side:T.DoubleSide,fog:false}));c.position.set(f.x,f.y+1.5,f.z);c.rotation.y=track.yaw(PORTAL_S-60);c.visible=false;scene.add(c)}}
  begin(){return this.job??=(async()=>{const[{build},d]=await Promise.all([import('./build.js'),fetch('data/rlx.json').then(r=>r.json())]);this.it=build({track:this.track,mats:this.mats,U:this.U,d});return this})().catch(e=>{this.job=null;console.warn('rlx:',e)})}
  // one more step; true once everything stands
  step(){if(this.done)return true;if(!this.it)return false;const q=this.it.next(),o=q.value;if(q.done){this.world=o;this.done=true;this.it=null;this.plain.visible=false;if(this.late)this.nights(...this.late);return true}
    if(o?.isObject3D){const few=new Map();o.traverse(q=>{const k=q.material?.userData?.snow;if(k)few.set(q.material,{k})});snowy(o,few);if(SNOW.on)o.winter?.(true);o.visible=false;this.G.add(o);this.warm.push(o);const p=learn(o);if(p){o.userData.wait=true;p.then(()=>o.userData.wait=false)}}return false}
  update(s,dt,G){if(s>10700||s<0)this.begin();if(!this.done){const t=performance.now(),max=s>13200||G?.mode=='menu'?9:3;while(this.it&&performance.now()-t<max&&!this.step());}
    // every finished part goes to the graphics card while nothing of it can be seen
    if(this.just){for(const m of this.just)m.frustumCulled=true;if(!this.on)this.just.root.visible=false;this.just=null}
    if(this.warm.length&&s>0&&(this.on||!this.warm[0].userData.wait)){const n=this.on?this.warm.length:1;for(let i=0;i<n;i++){const o=this.warm.shift();o.visible=true;if(!this.on){const L=[];o.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;L.push(m)}});L.root=o;this.just=L}}this.G.visible=true}
    if(this.on&&this.done)this.world.update(s,dt,G)}
  // see(s, open): s = 0 when the train is nowhere near; open = daylight is in sight
  see(s,open){this.cap.visible=s>PORTAL_S+330;const on=!!s&&open;if(on!=this.on){this.on=on;for(const o of this.G.children)if(!this.warm.includes(o))o.visible=on}this.G.visible=on||!!this.just||this.warm.length>0;if(this.nl)this.nl.g.visible=on&&this.dark;const near=s>12000;if(near!=this.near){this.near=near;if(this.map)lampUse(near?this.map:null)}}
  // the street lamps and the lamps of the station
  nights(on){if(!this.done){this.late=[on];return}this.dark=on;if(on&&!this.nl){this.map=lampMap(this.world.lamps,(x,z,y,l)=>y-(l[4]||6.4),{reach:8,win:640,keep:true});this.nl=new Pools(this.scene,this.world.lamps,null,{halo:1.7});if(this.near)lampUse(this.map)}if(this.nl)this.nl.lit=on}
  async settle(){await this.begin();while(this.it&&!this.step())await rest();for(const o of this.warm.splice(0))o.visible=this.on}
  winter(on){for(const o of this.G.children)o.winter?.(on)}
  // someone is quicker than the menu: the rest right now
  flush(){this.begin();while(this.it&&!this.step());for(const o of this.warm.splice(0))o.visible=this.on}}
