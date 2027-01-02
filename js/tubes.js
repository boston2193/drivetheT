import * as T from 'three';
import{PHONE}from'./phone.js';
// The light tubes in the running tunnels, worked out for every single dot on the walls instead of only at the corners of each shape.
// That is what makes a pool of light round each lamp and lets every board mark and broken edge catch it.
// Each short stretch of the line knows its few nearest tubes; they are kept in a small table the graphics chip can read.
// the user, 1 Jan 2027: "all tunnels are too bright, they are not that bright in real life, partly because the walls are dirty brown from brake dust". How much light a wall lamp gives; the film on the walls is in js/grime.js
export const GLOOM=.42;
export const N=PHONE?3:5,R=PHONE?11:14;
// a tube on its last legs is written with its blue below zero; every surface it lights, its own glass and the haze round it then flicker together
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const FLK=`uniform highp float tubeT;vec3 flk(vec3 c){if(c.b>=0.)return c;highp float k=c.r/-c.b*40.,p=tubeT+k*3.7,w=sin(p*.9)+sin(p*2.3+1.);return vec3(c.rg,-c.b)*(w>.62?(sin(p*23.)+sin(p*15.)>.35?.9:.06):w<-1.35?.03:.8);}`;
// how a lamp fares: d from 0 to 1. Dead, failing, or fine
export const fate=d=>d<.16?0:d<.26?-1:1;
const blank=new T.DataTexture(new Float32Array(4),1,1,T.RGBAFormat,T.FloatType);blank.needsUpdate=true;
export const TU={tubes:{value:blank},tubeS:{value:new T.Vector4(0,1,0,1)},tubeT:{get value(){return still?1:performance.now()/1000%900}}};// first metre, metres per cell, cells, strength
// L = [{s, p:[x,y,z], yaw, c:[r,g,b], wall: metres from the middle of the tunnel to the wall it hangs on, signed}]
const ROW=2048;// the table is folded into rows of this many cells, or it would be wider than some graphics chips can take
export function pack(L,s0,s1,strength=1){const cell=2,n=Math.ceil((s1-s0)/cell),W=ROW,B=Math.ceil(n/W),A=new Float32Array(W*B*N*2*4),at=(c,k)=>((Math.floor(c/W)*N*2+k)*W+c%W)*4,S=L.slice().sort((a,b)=>a.s-b.s);let i0=0;
  for(let c=0;c<n;c++){const s=s0+(c+.5)*cell;while(i0<S.length&&S[i0].s<s-R-2)i0++;const q=[];for(let i=i0;i<S.length&&S[i].s<s+R+2;i++){const d=Math.abs(S[i].s-s);q.push([(S[i].c[0]+S[i].c[1])*Math.max(.001,1-d/(R+2)),S[i]])}
    q.sort((a,b)=>b[0]-a[0]);for(let k=0;k<Math.min(N,q.length);k++){const t=q[k][1];A.set([...t.p,t.yaw],at(c,k*2));A.set([...t.c,t.wall],at(c,k*2+1))}}
  const t=new T.DataTexture(A,W,B*N*2,T.RGBAFormat,T.FloatType);t.needsUpdate=true;TU.tubes.value=t;TU.tubeS.value.set(s0,cell,n,strength*GLOOM)}
export const TUBEHEAD=`varying vec3 vWp;uniform highp sampler2D tubes;uniform vec4 tubeS;${FLK}`;
// goes where the lamps' light is added up. Needs vG (metres along, across, up) and vWp (the place in the world)
// (very thin wires come out as rough as can be: without the two lower limits their shine was 0 to the power 0, and they glowed white)
export const TUBELIGHT=`if(tubeS.z>0.){int tc=int((vG.x-tubeS.x)/tubeS.y);if(tc>=0&&tc<int(tubeS.z)){vec3 Nw=inverseTransformDirection(normal,viewMatrix),Vw=normalize(cameraPosition-vWp),tD=vec3(0.),tS=vec3(0.);float ro=max(material.roughness,.09),ex=max(2./(ro*ro*ro*ro)-2.,.02);
  for(int i=0;i<${N};i++){vec4 b=texelFetch(tubes,ivec2(tc%${ROW},i*2+1+tc/${ROW}*${N*2}),0);if(b.r<=0.)continue;b.rgb=flk(b.rgb);vec4 a=texelFetch(tubes,ivec2(tc%${ROW},i*2+tc/${ROW}*${N*2}),0);vec3 ax=vec3(-sin(a.w),0.,-cos(a.w)),r=vWp-a.xyz;float al=dot(r,ax),w=max(0.,1.-al*al*${(1/(R*R)).toFixed(5)});w*=w;if(w<=0.)continue;
    vec3 L=ax*clamp(al,-.52,.52)-r;float d2=dot(L,L),d=sqrt(d2);L/=d;float nl=clamp((dot(Nw,L)+.10)/1.10,0.,1.);
    // inside a recess on the lamp's own side its light cannot reach round the corner
    float oc=b.w*vG.y>0.&&abs(vG.y)>abs(b.w)+.05?.03:1.;
    float k=w*oc/(d2+.20);tD+=b.rgb*(k*nl+w*oc*.034*(.60+.40*dot(Nw,L))/(1.+d2*.05));
    vec3 H=normalize(L+Vw);float nh=max(dot(Nw,H),1e-4);tS+=b.rgb*k*nl*min((ex+2.)*.0398*pow(nh,ex),60.);}
  tD*=tubeS.w;tS*=tubeS.w;reflectedLight.directDiffuse+=tD*diffuseColor.rgb*(1.-metalnessFactor)*.3183;reflectedLight.directSpecular+=tS*mix(vec3(.04),diffuseColor.rgb,metalnessFactor)*.8;}}`;
