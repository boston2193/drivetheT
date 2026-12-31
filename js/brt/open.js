import*as T from'three';import{Outdoors,ASHMONT}from'../rlx/open.js';import{flat}from'../outdoor.js';import{earthMat}from'../earth.js';import{rest}from'../rest.js';import{snowy}from'../snow.js';import{belts}from'../woods.js';import{locator}from'./way.js';import{PHONE}from'../phone.js';
// The way to Braintree, in the open: first the stretch it shares with the Ashmont branch (js/ash), then eight pieces of its own, about a mile each.
// One is built at a time, long before the train gets there, and thrown away again when it lies far behind: they are never all in memory.
const CUT=[16400,18000,19640,21050,22500,24090,25790,27200,29000],get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
const AHEAD=2300,SEEN=1500,BACK=3000;
const piece=(i,way)=>{const a=CUT[i],b=CUT[i+1];return{name:'brt'+i,a,b,wake:s=>s>a-AHEAD&&s<b+AHEAD||s<0,fast:s=>s>a-1300&&s<b+1300,near:s=>s>a&&s<=b,load:async()=>{const[{build},d]=await Promise.all([import('./build.js'),get(`data/brt/${i}.json`)]);return o=>build({...o,d,last:i==CUT.length-2})}}};
export class Quincy{
  // way: the track to Braintree; old: the one to Ashmont, for the shared stretch; at: where the train is
  constructor(way,old,mats,U,scene,at){Object.assign(this,{way,mats,U,scene,at});this.ash=new Outdoors(old,mats,U,scene,{...ASHMONT,wake:s=>s>13300&&s<17600||s<0,near:s=>s>15300&&s<=16400});this.P=CUT.slice(1).map((_,i)=>this.fresh(i));this.world=null;this.far=null;
    get('data/brt/far.json').then(f=>{this.far=land(f,mats);this.far.add(canopy(f,way));scene.add(this.far);snowy(this.far)}).catch(e=>console.warn('far:',e))}
  fresh(i){return new Outdoors(this.way,this.mats,this.U,this.scene,piece(i,this.way))}
  get done(){return this.ash.done}
  get on(){return this.ash.on}
  // the pieces that matter at s, the nearest first
  around(s){return this.P.filter(p=>p.o.wake(s)).sort((p,q)=>gap(p,s)-gap(q,s))}
  begin(){const s=this.at();return s<17600?this.ash.begin():this.around(s)[0]?.begin()}
  update(s,dt,G){const menu=s<0,p=menu?this.at():s;if(p<17600||this.ash.on)this.ash.update(menu?-1:s,dt,G);const busy=!this.ash.done&&p<16300;
    // one after the other
    let t=busy;for(const q of this.around(p)){if(q.done&&!q.warm.length||!t){q.update(menu?-1:p,dt,G);t||=!q.done}else if(q.on)q.world?.update(p,dt,G)}
    this.P.forEach((q,i)=>{if((q.job||q.done)&&!menu&&gap(q,p)>BACK)this.toss(i)})}
  toss(i){const p=this.P[i];p.it=null;p.gone=true;const G=p.G,own=new Set();G.traverse(m=>{m.geometry?.dispose();if(m.isInstancedMesh)m.dispose();for(const t of m.userData.toss||[])own.add(t)});for(const t of p.world?.toss||[])own.add(t);for(const t of own)t.dispose();this.scene.remove(G);if(p.nl)this.scene.remove(p.nl.g);p.see(0,false);const dark=p.dark??p.late?.[0];this.P[i]=this.fresh(i);if(dark!=null)this.P[i].nights(dark)}
  see(s,open){this.ash.see(s&&s<17900?s:0,open);if(this.far)this.far.visible=open&&s>15000;for(const p of this.P)p.see(s&&gap(p,s)<SEEN?s:0,open)}
  nights(on){this.ash.nights(on);for(const p of this.P)p.nights(on)}
  winter(on){this.ash.winter(on);for(const p of this.P)p.winter(on)}
  near_(){const s=this.at();return[...(s<17600?[this.ash]:[]),...this.around(s).filter(p=>gap(p,s)<900)]}
  flush(){for(const p of this.near_())if(p.it||p.done)p.flush();else p.begin()}
  async settle(all=false){for(const p of this.near_()){await p.settle();await rest()}}
}
const gap=(p,s)=>Math.max(0,p.o.a-s,s-p.o.b);
// treetops all over the land further out, so that it does not lie there like a golf course; the hills carry the highest ones
function canopy(f,way){const L=locator(way),B=[],h=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};for(let j=1;j<f.nz-1;j++)for(let i=1;i<f.nx-1;i++){const y=f.v[j*f.nx+i]/10,x=f.x+i*f.g,z=f.z+j*f.g;if(y<1.6||x<2350&&z<11990)continue;for(let k=0;k<(PHONE?1:2);k++){const a=h(i,j+k*200),b=h(i+300,j+k*200),c=h(i,j+500+k*200);if(c<.16)continue;const px=x+(a-.5)*f.g,pz=z+(b-.5)*f.g,q=L(px,pz,16);if(q&&Math.abs(q[1])<620)continue;B.push([px,pz,y-1,110+50*a,11+7*c])}}const m=belts(B,9);m.receiveShadow=false;return m}
// the shape of the land further out, one point every 120 m. It lies lower under the pieces, which bring their own ground
function land(f,mats){const P=[],I=[],C=[];for(let j=0;j<f.nz;j++)for(let i=0;i<f.nx;i++){const y=f.v[j*f.nx+i]/10;P.push(f.x+i*f.g,y,f.z+j*f.g);C.push(1,1,1)}
  for(let j=0;j<f.nz-1;j++)for(let i=0;i<f.nx-1;i++){const x=f.x+i*f.g,z=f.z+j*f.g;if(x+f.g<2350&&z+f.g<12000)continue;const q=j*f.nx+i;I.push(q,q+f.nx,q+1,q+1,q+f.nx,q+f.nx+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,earthMat(mats.ground,{green:.95,key:'far'}));m.name='far';m.receiveShadow=false;return m}
