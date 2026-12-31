import*as T from'three';import{Outdoors}from'../rlx/open.js';import{earthMat}from'../earth.js';import{rest}from'../rest.js';import{snowy}from'../snow.js';import{belts}from'../woods.js';import{locator}from'../brt/way.js';import{PHONE}from'../phone.js';import{END}from'../orange/otrack.js';
// The two ends of the Orange Line, in the open: three pieces of about a mile to Oak Grove, four to Forest Hills.
// One is built at a time, long before the train gets there, and thrown away again when it lies far behind (like js/brt/open.js).
const CUT=[[-3700,-2440],[-2440,-1220],[-1220,0],[END,11180],[11180,12420],[12420,13580],[13580,14840]],get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
const AHEAD=2300,SEEN=1500,BACK=3000,gap=(p,s)=>Math.max(0,p.o.a-s,s-p.o.b);
const piece=(i,x)=>{const[a,b]=CUT[i];return{name:'orx'+i,a,b,below:true/* metres below zero count here */,wake:s=>s>a-AHEAD&&s<b+AHEAD,fast:s=>s>a-1200&&s<b+1200,near:s=>s>a&&s<=b,load:async()=>{const[{build},d]=await Promise.all([import('./build.js'),get(`data/orx/${i}.json`)]);return o=>build({...o,...x,d})}}};
export class Ends{
  // at: where the train is; inner: the lamps underground (js/orange/ostations.js), sOf: which metre of the line a place belongs to
  constructor({track,mats,U,scene,at,inner,sOf}){Object.assign(this,{track,mats,U,scene,at,x:{inner,sOf}});this.P=CUT.map((_,i)=>this.fresh(i));this.far=[];
    // what winter does to the trees goes through here
    this.g=new T.Group();this.g.winter=on=>{for(const p of this.P)p.winter(on)};
    for(const k of[0,1])get(`data/orx/far${k}.json`).then(f=>{const m=land(f,mats,track,k);m.add(canopy(f,track));m.visible=false;this.far[k]=m;scene.add(m);snowy(m)}).catch(e=>console.warn('far:',e))}
  fresh(i){return new Outdoors(this.track,this.mats,this.U,this.scene,piece(i,this.x))}
  around(s){return this.P.filter(p=>p.o.wake(s)).sort((p,q)=>gap(p,s)-gap(q,s))}
  get done(){return this.around(this.at()).every(p=>p.done)}
  // the pieces near s, one after the other
  update(s,dt,G){let busy=false;for(const q of this.around(s)){if(q.done&&!q.warm.length||!busy){q.update(s,dt,G);busy||=!q.done}else if(q.on)q.world?.update(s,dt,G)}
    this.P.forEach((q,i)=>{if((q.job||q.done)&&gap(q,s)>BACK)this.toss(i)})}
  toss(i){const p=this.P[i];p.it=null;p.gone=true;const G=p.G,own=new Set();G.traverse(m=>{m.geometry?.dispose();if(m.isInstancedMesh)m.dispose();for(const t of m.userData.toss||[])own.add(t)});for(const t of p.world?.toss||[])own.add(t);for(const t of own)t.dispose();this.scene.remove(G);if(p.nl)this.scene.remove(p.nl.g);p.see(0,false);const dark=p.dark??p.late?.[0];this.P[i]=this.fresh(i);if(dark!=null)this.P[i].nights(dark)}
  see(s,open){for(const k of[0,1])if(this.far[k])this.far[k].visible=open&&(k?s>8900:s<2600);for(const p of this.P)p.see(gap(p,s)<SEEN?s||1:0,open)}
  nights(on){for(const p of this.P)p.nights(on)}
  near_(m=900){return this.around(this.at()).filter(p=>gap(p,this.at())<m)}
  flush(){for(const p of this.near_())if(p.it||p.done)p.flush();else p.begin()}
  async settle(m=500){for(const p of this.near_(m)){await p.settle();await rest()}}
}
// treetops all over the land further out
function canopy(f,way){const L=locator(way),B=[],h=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};for(let j=1;j<f.nz-1;j++)for(let i=1;i<f.nx-1;i++){const y=f.v[j*f.nx+i]/10,x=f.x+i*f.g,z=f.z+j*f.g;if(y<1.6)continue;for(let k=0;k<(PHONE?1:2);k++){const a=h(i,j+k*200),b=h(i+300,j+k*200),c=h(i,j+500+k*200);if(c<.16)continue;const px=x+(a-.5)*f.g,pz=z+(b-.5)*f.g,q=L(px,pz,16);if(q&&Math.abs(q[1])<620)continue;B.push([px,pz,y-1,110+50*a,11+7*c])}}const m=belts(B,9);m.receiveShadow=false;return m}
// the shape of the land further out, one point every 120 m. It lies lower under the pieces, which bring their own ground, and under the rest of the line
function land(f,mats){const P=[],I=[],C=[];for(let j=0;j<f.nz;j++)for(let i=0;i<f.nx;i++){P.push(f.x+i*f.g,f.v[j*f.nx+i]/10,f.z+j*f.g);C.push(1,1,1)}
  for(let j=0;j<f.nz-1;j++)for(let i=0;i<f.nx-1;i++){const q=j*f.nx+i;if([q,q+1,q+f.nx,q+f.nx+1].every(k=>f.v[k]<15))continue;I.push(q,q+f.nx,q+1,q+1,q+f.nx,q+f.nx+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,earthMat(mats.ground,{green:.95,key:'far'}));m.name='far';m.receiveShadow=false;return m}
