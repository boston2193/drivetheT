import * as T from 'three';
// Night: the pools of light under the street lamps, and the headlights and tail lights of the cars. Everything else about it is a time of day like the others (env.js).
// The light the lamps throw is in lamplight.js; here is the glow around each lamp.
export const night=n=>n=='night';
const glow=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);for(const[a,v]of[[0,1],[.18,.80],[.38,.44],[.6,.17],[.8,.05],[1,0]])q.addColorStop(a,`rgb(${v*255|0},${v*255|0},${v*255|0})`);g.fillStyle=q;g.fillRect(0,0,128,128);t=new T.CanvasTexture(c);return t}})();
const mat=(o={})=>new T.MeshBasicMaterial({map:glow(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,...o});
// where the lamps are: every separate lump of a mesh that uses the lamp material is one lamp
export function lampsIn(root,material){const L=new Map(),v=new T.Vector3(),C=1.1;root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.material!=material)return;const P=o.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const k=Math.round(v.x/C)+','+Math.round(v.z/C),q=L.get(k)||L.set(k,[0,0,0,0]).get(k);q[0]+=v.x;q[1]+=v.y;q[2]+=v.z;q[3]++}});
  const o=[];for(const q of L.values()){const p=[q[0]/q[3],q[1]/q[3],q[2]/q[3]];if(!o.some(e=>Math.hypot(e[0]-p[0],e[2]-p[2])<1.7))o.push(p)}return o}
export class Pools{
  // lamps: [x,y,z,strength]; ground(x,z,y) = how high the ground is under it (null: no ground to light)
  // heads: also draw a small bright panel at every lamp (for lamps that have no lit part of their own)
  constructor(scene,lamps,ground,{color=0xffc88f,k=.5,wide=1.4,heads=false,halo=0,discs=false}={}){this.g=new T.Group();this.g.visible=false;scene.add(this.g);this.m=mat({color,opacity:k});const B=new Map(),q=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3();
    if(discs)for(const l of lamps){const[x,y,z,s=1]=l,gr=(a,b)=>ground(a,b,y,l),h=gr(x,z);if(h==null)continue;const up=Math.max(2,Math.min(9,y-h)),r=up*wide+1.2,e=1.5,gx=((gr(x+e,z)??h)-(gr(x-e,z)??h))/(2*e),gz=((gr(x,z+e)??h)-(gr(x,z-e)??h))/(2*e),c=v=>Math.max(-.12,Math.min(.12,v));Y.set(-c(gx),1,-c(gz)).normalize();X.set(1,c(gx),0).normalize();Z.crossVectors(X,Y).normalize();
      q.makeBasis(X.multiplyScalar(r),Y,Z.multiplyScalar(r)).setPosition(x,h+.07,z);const b=Math.floor(x/160)+','+Math.floor(z/160);(B.get(b)||B.set(b,[]).get(b)).push([q.clone(),s*Math.min(1.25,5.2/up)])}
    // a block of the city at a time, so what is behind you is not drawn
    const geo=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),col=new T.Color();for(const L of B.values()){const m=new T.InstancedMesh(geo,this.m,L.length);L.forEach(([a,s],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,col.setScalar(s))});m.computeBoundingSphere();m.renderOrder=2;m.castShadow=m.receiveShadow=false;this.g.add(m)}
    if(halo)this.halo(lamps,halo,color);
    if(heads){const m=new T.InstancedMesh(new T.BoxGeometry(.5,.05,.5),new T.MeshBasicMaterial({color:new T.Color(4.6,4.2,3.4),fog:false}),lamps.length);lamps.forEach(([x,y,z],i)=>m.setMatrixAt(i,q.makeTranslation(x,y,z)));m.computeBoundingSphere();this.g.add(m)}}
  // the glow around the lamp itself, all of them in one go
  halo(L,size,color){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L.flatMap(p=>p.slice(0,3)),3));const p=new T.Points(g,new T.PointsMaterial({map:glow(),color,size,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.renderOrder=3;p.frustumCulled=false;this.g.add(p)}
  set(on,k){this.g.visible=on;if(k!=null)this.m.opacity=k}
}
// two warm lights and a patch of lit road in front of each car, two red ones behind. put(i, matrix of the car, which way it points along its own x or z, on or not)
export class CarLights{
  constructor(scene,n,{nose=2.25,tail=2.2,y=.66,half=.62}={}){this.o={nose,tail,y,half};this.g=new T.Group();this.g.visible=false;scene.add(this.g);const im=(g,m,k)=>{const e=new T.InstancedMesh(g,m,k);e.frustumCulled=false;e.castShadow=e.receiveShadow=false;this.g.add(e);return e};
    this.pool=im(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),mat({color:0xfff0d2,opacity:.34}),n);this.pool.renderOrder=2;const s=new T.SphereGeometry(.085,8,6);this.front=im(s,new T.MeshBasicMaterial({color:new T.Color(5.2,4.7,3.9),fog:false}),n*2);this.back=im(s,new T.MeshBasicMaterial({color:new T.Color(2.4,.06,.03),fog:false}),n*2);this.m=new T.Matrix4();this.e=new T.Matrix4();this.off=new T.Matrix4().makeTranslation(0,-900,0);for(let i=0;i<n;i++)this.hide(i)}
  hide(i){this.pool.setMatrixAt(i,this.off);for(const k of[0,1]){this.front.setMatrixAt(i*2+k,this.off);this.back.setMatrixAt(i*2+k,this.off)}}
  // m: the car's own matrix, its nose toward -x like every car here (js/roadcars.js)
  put(i,m){const{nose,tail,y,half}=this.o,e=this.e;this.pool.setMatrixAt(i,this.m.copy(m).multiply(e.makeScale(5.2,1,2.3).setPosition(-nose-4.3,.09,0)));for(const k of[0,1]){const x=(k?1:-1)*half;this.front.setMatrixAt(i*2+k,this.m.copy(m).multiply(e.makeTranslation(-nose,y,x)));this.back.setMatrixAt(i*2+k,this.m.copy(m).multiply(e.makeTranslation(tail,y+.12,x)))}}
  done(){for(const e of[this.pool,this.front,this.back])e.instanceMatrix.needsUpdate=true}
}
// windows that are plain dark glass by day: at night some of them are lit, a different warmth in each
export function litPanes(m){const u={value:0},old=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.uniforms.uNight=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aNr;flat varying float vNr;varying vec3 vNw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNr=aNr;vNw=(modelMatrix*vec4(position-normal*.8,1.)).xyz;/* a step into the room: on the wall itself the rounding below could fall either way, and the window flickered */');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nflat varying float vNr;varying vec3 vNw;uniform float uNight;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 c=floor(vNw/vec3(3.3,2.9,3.3));float r=vNr>0.?vNr:fract(sin(dot(c,vec3(12.9898,78.233,37.719)))*43758.5453);totalEmissiveRadiance+=uNight*step(.62,r)*mix(vec3(1.,.62,.28),vec3(1.,.86,.62),fract(r*37.))*(.5+fract(r*91.));}')};m.customProgramCacheKey=()=>key+'night2';m.needsUpdate=true;return u}
// each pane is lit or dark as a whole: one number for all its four corners, the same for panes of one room. Without it a window could be cut in two, one half lit
export function paneRooms(root,m){root.updateMatrixWorld(true);const v=new T.Vector3(),n=new T.Vector3(),h=(a,b,c)=>{const x=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return Math.max(.001,x-Math.floor(x))};root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material!=m||o.geometry.attributes.aNr)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,A=new Float32Array(P.count);if(P.count%4)return;
  for(let i=0;i<P.count;i+=4){v.set(0,0,0);for(let k=0;k<4;k++)v.add(n.fromBufferAttribute(P,i+k));v.multiplyScalar(.25);if(N)v.addScaledVector(n.fromBufferAttribute(N,i),-.8);v.applyMatrix4(o.matrixWorld);A.fill(h(Math.floor(v.x/3.3),Math.floor(v.y/2.9),Math.floor(v.z/3.3)),i,i+4)}g.setAttribute('aNr',new T.BufferAttribute(A,1))})}
