import*as T from'three';
// Things that fly: sparks off the wheels, ballast dust, spray over the bridge, the Red Comet's tail, and lightning bolts.
// Each speck is one small card in the graphics chip's hands, drawn out along the way it flies.
const VS=`attribute vec3 aP,aV;attribute vec4 aL;/* age 0..1, size, streak, warmth */varying vec2 vU;varying vec2 vA;void main(){vec4 m=viewMatrix*vec4(aP,1.);vec3 v=(viewMatrix*vec4(aV,0.)).xyz*aL.z;float l=length(v.xy);vec2 d=l>.0001?v.xy/l:vec2(0.,1.),n=vec2(-d.y,d.x);float s=aL.y;
m.xy+=n*position.x*s+d*position.y*(s+l*.5);m.z+=position.y*v.z*.5;vU=position.xy;vA=aL.xw;gl_Position=aL.x>=1.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`;
const FS={spark:`varying vec2 vU;varying vec2 vA;void main(){float r=max(0.,1.-dot(vU,vU));float a=1.-vA.x;vec3 c=mix(vec3(2.6,.34,.03),vec3(6.5,4.0,1.5),a*vA.y);gl_FragColor=vec4(c*r*a,1.);}`,
  ember:`varying vec2 vU;varying vec2 vA;void main(){float r=max(0.,1.-dot(vU,vU));float a=1.-vA.x;vec3 c=mix(vec3(2.4,.04,.03),vec3(5.,1.5,.25),a*a*vA.y);gl_FragColor=vec4(c*r*r*a,1.);}`,
  dust:`varying vec2 vU;varying vec2 vA;void main(){float r=max(0.,1.-dot(vU,vU));float a=(1.-vA.x)*smoothstep(0.,.12,vA.x);gl_FragColor=vec4(vec3(vA.y)*vec3(1.,.95,.87),r*r*a*.42);}`,
  spray:`varying vec2 vU;varying vec2 vA;void main(){float r=max(0.,1.-dot(vU,vU));float a=(1.-vA.x)*smoothstep(0.,.06,vA.x);gl_FragColor=vec4(vec3(vA.y)*vec3(.86,.94,1.),r*a*.55);}`};
export class Motes{
  constructor(scene,kind,n=500,{g=9.8,drag=.4,floor=null}={}){const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);this.n=n;this.P=new Float32Array(n*3);this.V=new Float32Array(n*3);this.L=new Float32Array(n*4).fill(1);this.D=new Float32Array(n);this.F=new Float32Array(n).fill(-1e9);
    const at=(k,a,s)=>{const b=new T.InstancedBufferAttribute(a,s);b.setUsage(T.DynamicDrawUsage);q.setAttribute(k,b);return b};this.A=[at('aP',this.P,3),at('aV',this.V,3),at('aL',this.L,4)];q.instanceCount=n;const add=kind=='spark'||kind=='ember';
    this.m=new T.Mesh(q,new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS[kind],transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide}));this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=8;scene.add(this.m);this.i=0;this.live=0;this.g=g;this.drag=drag}
  // p, v = where and how fast (m/s); life seconds; size metres; streak = how long a trail; warm 0..1 (or how bright, for dust); fl = height it bounces on
  one(p,v,life,size,streak=.03,warm=1,fl=-1e9){const i=this.i;this.i=(i+1)%this.n;this.P.set(p,i*3);this.V.set(v,i*3);this.L[i*4]=0;this.L[i*4+1]=size;this.L[i*4+2]=streak;this.L[i*4+3]=warm;this.D[i]=1/life;this.F[i]=fl;this.live=Math.max(this.live,life);this.m.visible=true}
  step(dt){if(!dt||!this.m.visible)return;this.live-=dt;if(this.live<0){this.m.visible=false;return}const{P,V,L,D,F}=this,k=Math.exp(-dt*this.drag);for(let i=0;i<this.n;i++){if(L[i*4]>=1)continue;L[i*4]+=dt*D[i];const j=i*3;V[j]*=k;V[j+1]=V[j+1]*k-this.g*dt;V[j+2]*=k;P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt;if(P[j+1]<F[i]){P[j+1]=F[i];V[j+1]*=-.38;V[j]*=.7;V[j+2]*=.7}}for(const a of this.A)a.needsUpdate=true}
}
const R=Math.random;
// sparks from one wheel. at(s,l,y) gives a place, f = the track's direction there, v = train speed
export function wheelSparks(M,at,f,s,l,v,n,hot=1){const p0=at(s,l,.06),o=Math.sign(l);for(let i=0;i<n;i++){const k=.25+.75*R(),w=(R()-.2)*2.6*o,u=.4+R()*R()*4.2,z=v*k+R()*2;M.one([p0[0]+(R()-.5)*.1,p0[1],p0[2]+(R()-.5)*.1],[f.tx*z+f.rx*w,u,f.tz*z+f.rz*w],.35+R()*.65,.010+R()*.010,.045,hot,p0[1]-.10)}}
// A bolt of lightning from the clouds to (x,y,z). It shows for a blink, along with the flash the storm makes
export class Bolt{
  constructor(scene){this.g=new T.Group();this.m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:true});this.h=this.m.clone();this.t=9;this.g.visible=false;scene.add(this.g)}
  strike(to,cam,top=1150){for(const c of[...this.g.children]){c.geometry.dispose();this.g.remove(c)}const[x,y,z]=to,dx=x-cam.position.x,dz=z-cam.position.z,L=Math.hypot(dx,dz)||1,ax=-dz/L,az=dx/L,w0=L*.0011,core=[],halo=[],tri=(A,a,b,w,q)=>{const ux=(b[0]-a[0]),uy=b[1]-a[1],l=Math.hypot(ux,uy)||1,nx=-uy/l*w,ny=ux/l*w,P=(p,s)=>[x+ax*(p[0]+nx*s),p[1]+ny*s,z+az*(p[0]+nx*s)];A.push(...P(a,-1),...P(a,1),...P(b,1),...P(a,-1),...P(b,1),...P(b,-1))};
    const run=(px,py,ey,w,drift,depth)=>{let a=[px,py];const n=Math.max(4,Math.round((py-ey)/34));for(let i=1;i<=n;i++){const u=i/n,b=[px+(depth?drift*u*(py-ey):(0-px)*u)+(i<n?(R()-.5)*54:0),py+(ey-py)*u];tri(core,a,b,w*(depth?1-u*.8:1));tri(halo,a,b,w*(depth?4:7));if(!depth&&i>2&&i<n-2&&R()<.34)run(b[0],b[1],b[1]-90-R()*260,w*.45,(R()<.5?-1:1)*(.4+R()*.7),1);a=b}};
    run((R()-.5)*320,top,y,w0,0,0);for(const[A,mt]of[[core,this.m],[halo,this.h]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));const q=new T.Mesh(g,mt);q.frustumCulled=false;q.renderOrder=2;this.g.add(q)}this.t=0;this.g.visible=true}
  step(dt){if(!this.g.visible)return;this.t+=dt;const t=this.t,still=matchMedia('(prefers-reduced-motion:reduce)').matches,k=still?Math.max(0,1-t/1.4)*.4:Math.exp(-t*5)+.9*Math.exp(-(((t-.26)/.07)**2));this.m.color.setRGB(9*k,10*k,14*k);this.h.color.setRGB(.10*k,.13*k,.30*k);if(t>1.4)this.g.visible=false}
}
// a soft round light, for a glow that needs no lamp
let tex;
export const glow=(col,size)=>{tex??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,1,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:col,blending:T.AdditiveBlending,fog:false/* or the fog would colour its empty corners */,depthWrite:false,transparent:true}));s.scale.setScalar(size);return s};
