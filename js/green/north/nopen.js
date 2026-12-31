import*as T from'three';import{rest,learn}from'../../rest.js';import{snowy,SNOW}from'../../snow.js';import{lampMap,lampUse,lampSee}from'../../lamplight.js';import{Pools}from'../../night.js';import{NP}from'./ntrack.js';import{carver}from'./carve.js';
// The open stretch between the tunnel and Union Square. Nothing of it is part of the loading unless you start there: it is put together a few milliseconds
// at a time on the way (js/green/north/nbuild.js), like the Red Line's stretch south of Andrew (js/rlx/open.js).
export class North{
  constructor({tk,nin,g,mats,H,U,scene}){Object.assign(this,{tk,nin,g,mats,H,U,scene,G:new T.Group(),warm:[],done:false,on:false,world:null});this.G.name='north';this.G.position.set(g.o[0],0,g.o[1]);this.G.updateMatrixWorld(true);scene.add(this.G)}
  begin(){return this.job??=(async()=>{const[{build},town]=await Promise.all([import('./nbuild.js'),fetch('data/buildings.json').then(r=>r.json())]);this.it=build({tk:this.tk,nin:this.nin,g:this.g,town,mats:this.mats,H:this.H,U:this.U});return this})().catch(e=>{this.job=null;console.warn('north:',e)})}
  // one more step; true once everything stands
  step(){if(this.done)return true;if(!this.it)return false;const q=this.it.next(),o=q.value;if(q.done){this.world=o;this.done=true;this.it=null;if(this.late)this.nights(...this.late);return true}
    if(o?.isObject3D){const cut=(this.cut??=carver([this.tk,this.nin],this.g.o))(o);if(cut)(this.cuts??=[]).push(cut);const few=new Map();o.traverse(q=>{const k=q.material?.userData?.snow;if(k)few.set(q.material,{k})});snowy(o,few);if(SNOW.on)o.winter?.(true);o.visible=false;this.G.add(o);this.warm.push(o);const p=learn(o);if(p){o.userData.wait=true;p.then(()=>o.userData.wait=false)}}return false}
  // want: the train is on its way here
  update(s,dt,want){if(want)this.begin();if(!this.done){const t=performance.now(),max=s<500?6:3;while(this.it&&performance.now()-t<max&&!this.step());}
    if(this.just){for(const m of this.just)m.frustumCulled=true;if(!this.on)this.just.root.visible=false;this.just=null}
    if(this.warm.length&&(this.on||!this.warm[0].userData.wait)){const n=this.on?this.warm.length:1;for(let i=0;i<n;i++){const o=this.warm.shift();o.visible=true;if(!this.on){const L=[];o.traverse(m=>{if(m.isMesh&&m.frustumCulled){m.frustumCulled=false;L.push(m)}});L.root=o;this.just=L}}this.G.visible=true}
    if(this.on&&this.done){this.world.water?.material.uniforms.sunColor.value.set(this.sun??0xffc27a);this.world.update(s,dt)}}
  see(on,cam){if(on!=this.on){this.on=on;for(const o of this.G.children)if(!this.warm.includes(o))o.visible=on;if(this.map)lampUse(on?this.map:null)}this.G.visible=on||!!this.just||this.warm.length>0;if(this.nl)this.nl.g.visible=on&&this.dark;if(on&&this.dark&&this.map)lampSee(cam.position.x,cam.position.z)}
  nights(on){if(!this.done){this.late=[on];return}this.dark=on;if(on&&!this.nl){this.map=lampMap(this.world.lamps,(x,z,y,l)=>y-(l[4]||6.4),{reach:8,win:640,keep:true});this.nl=new Pools(this.scene,this.world.lamps,null,{halo:1.7});if(this.on)lampUse(this.map)}if(this.nl)this.nl.lit=on}
  async settle(){await this.begin();while(this.it&&!this.step())await rest();for(const o of this.warm.splice(0))o.visible=this.on}
  winter(on){for(const o of this.G.children)o.winter?.(on)}
}
