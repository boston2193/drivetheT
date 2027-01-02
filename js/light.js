import * as T from 'three';import{MAXU}from'./shine.js';import{GLOOM}from'./tubes.js';
// Underground lighting. Hundreds of tunnel lamps are too many for live lights, so each vertex stores the light that
// reaches it plus its main direction (static scenery), or a whole car shares one sample (moving things).
export const NS=12;
const DYN=`{vec4 qw=vec4(transformed,1.);
#ifdef USE_INSTANCING
qw=instanceMatrix*qw;
#endif
qw=modelMatrix*qw;float W=0.;vQL=vec3(0.);vec3 qd=vec3(0.);vQS=0.;for(int i=0;i<${NS};i++){vec3 r=qw.xyz-uQP[i].xyz;float w=1./(2.+dot(r,r));w*=w;W+=w;vQL+=uQL[i]*w;qd+=uQD[i]*w;vQS+=uQP[i].w*w;}vQL/=W;vQS/=W;vQD=(viewMatrix*vec4(qd/W,0.)).xyz;}`;
const BEGIN=()=>T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= qS*qS;').replace('getSpotLightInfo( spotLight, geometryPosition, directLight );','getSpotLightInfo( spotLight, geometryPosition, directLight ); /* where platform lamps shine already the headlights add next to nothing (the user: it is the headlights plus the lights on the platform) */ {float hl=dot(vQL,vec3(.34));directLight.color/=1.+hl*hl*9.;}');
const END=`#include <lights_fragment_end>
{ float dl=min(length(vQD),1.);vec3 Ld=normalize(vQD+1e-5);float nl=clamp(dot(normal,Ld),0.,1.);vec3 dc=diffuseColor.rgb*(1.-metalnessFactor)*.3183;
  reflectedLight.directDiffuse+=vQL*(dl*nl+(1.-dl)*.45)*dc;reflectedLight.directSpecular+=vQL*nl*dl*BRDF_GGX(Ld,geometryViewDir,normal,material);
  reflectedLight.indirectDiffuse+=vQL*.2*dc;reflectedLight.indirectSpecular+=vQL*.05*mix(vec3(.04),diffuseColor.rgb,metalnessFactor); }`;
export function patch(m,dyn,more){
  m.onBeforeCompile=s=>{
    if(dyn)Object.assign(s.uniforms,dyn);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQL;varying vec3 vQD;varying float vQS;'+(dyn?'uniform vec4 uQP['+NS+'];uniform vec3 uQL['+NS+'];uniform vec3 uQD['+NS+'];':'attribute vec3 aL;attribute vec4 aD;'))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(dyn?DYN:'vQL=aL;vQS=aD.w;vQD=(viewMatrix*vec4(aD.xyz,0.)).xyz;'));
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQL;varying vec3 vQD;varying float vQS;')
      .replace('#include <lights_fragment_begin>','float qS=vQS;\n'+BEGIN()).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nirradiance*=qS;radiance*=qS;\n#endif').replace('#include <lights_fragment_end>',END);
    // Max graphics: walls, floors and steel that stay where they are show their grain up close
    if(!dyn&&more?.name!='personShader'){s.uniforms.uMax=MAXU;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMax;float gh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(uMax>.5){float up=dot(normal,vec3(viewMatrix[1]));/* floors used to get twice as smooth here; the user, twice: no MBTA floor is shiny */roughnessFactor=max(roughnessFactor,.72*smoothstep(.93,.99,up)*(1.-vQS));float gl=length(vViewPosition),gk=smoothstep(16.,3.,gl);if(gk>.01){vec3 gp=cameraPosition-vViewPosition*mat3(viewMatrix);float a0=gn(gp*46.)*.6+gn(gp*131.)*.4,a1=gn(gp*46.+vec3(.35,0.,0.))*.6+gn(gp*131.+vec3(1.,0.,0.))*.4,a2=gn(gp*46.+vec3(0.,.35,0.))*.6+gn(gp*131.+vec3(0.,1.,0.))*.4,a3=gn(gp*46.+vec3(0.,0.,.35))*.6+gn(gp*131.+vec3(0.,0.,1.))*.4;normal=normalize(normal-mat3(viewMatrix)*vec3(a1-a0,a2-a0,a3-a0)*.30*gk*(1.-metalnessFactor*.6));float gs=gn(gp*3.1)*.65+gn(gp*9.)*.35;roughnessFactor=clamp(roughnessFactor*mix(1.,.85+.30*gs,gk),.05,1.);diffuseColor.rgb*=1.+(a0-.5)*.16*gk;}}`)}
    more&&more(s);
  };
  m.customProgramCacheKey=()=>'q'+(dyn?'d':'b')+(more?more.toString().length:'');return m;
}
export const bakedMat=(m,o={})=>patch(Object.assign(m.clone(),o),null);
// Moving things: light sampled at up to NS points along the train, blended per vertex by distance.
export const dynU=()=>({uQP:{value:Array.from({length:NS},()=>new T.Vector4(0,-1e4,0,1))},uQL:{value:Array.from({length:NS},()=>new T.Vector3())},uQD:{value:Array.from({length:NS},()=>new T.Vector3(0,1,0))}});
export function sample(U,i,x,y,z,lamps,yo=0){const o=lamps.at(x,y+yo,z,TMP),k=lamps.sky(x,z);U.uQP.value[i].set(x,y,z,k);const f=(1-k)*.7;U.uQL.value[i].set(o[0]+f,o[1]+f*.92,o[2]+f*.8);U.uQD.value[i].set(o[3],o[4],o[5]);return k}
const TMP=[];
const R=17,CELL=17;
export class Lamps{
  constructor(sky){this.g=new Map();this.sky=sky;this.n=0;this.tubes=[]}
  // a light tube on a tunnel wall: moving things take it from the grid like any lamp, walls and track from the table in tubes.js
  tube(t,off){this.tubes.push(t);const f=[-Math.sin(t.yaw),-Math.cos(t.yaw)];for(const z of[-.4,.4])this.add([t.p[0]+f[0]*z+off[0],t.p[1]-.15,t.p[2]+f[1]*z+off[1]],t.c.map(v=>Math.abs(v)*(t.c[2]<0?.3:.5)*GLOOM*1.25),1)}
  add(p,c,tube=0){const k=Math.floor(p[0]/CELL)+','+Math.floor(p[2]/CELL);(this.g.get(k)||this.g.set(k,[]).get(k)).push([p[0],p[1],p[2],c[0],c[1],c[2],tube]);this.n++}
  at(x,y,z,o=[0,0,0,0,0,0],skip=false){let r=0,g=0,b=0,X=0,Y=0,Z=0,W=0;const i=Math.floor(x/CELL),j=Math.floor(z/CELL);
    for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++){const l=this.g.get(a+','+c);if(l)for(const q of l){if(skip&&q[6])continue;const dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,d2=dx*dx+dy*dy+dz*dz;if(d2>R*R)continue;const f=1-d2/(R*R),k=f*f/(d2+1.2),d=Math.sqrt(d2)+.01,w=k*(q[3]+q[4]+q[5]);r+=q[3]*k;g+=q[4]*k;b+=q[5]*k;X+=dx/d*w;Y+=dy/d*w;Z+=dz/d*w;W+=w}}
    W=W||1;o[0]=r;o[1]=g;o[2]=b;o[3]=X/W;o[4]=Y/W;o[5]=Z/W;return o}
  *bake(root){const all=[];root.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh)all.push(m)});for(const m of all){const P=m.geometry.attributes.position,n=P.count,L=new Float32Array(n*3),D=new Float32Array(n*4),o=[],sk=!!m.material.userData?.grime;let px=1e9,py=1e9,pz=1e9;
      for(let i=0;i<n;i++){if(i%3000==2999)yield;const x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(Math.abs(x-px)+Math.abs(y-py)+Math.abs(z-pz)>.06){this.at(x,y,z,o,sk);o[6]=this.sky(x,z);px=x;py=y;pz=z}L[i*3]=o[0];L[i*3+1]=o[1];L[i*3+2]=o[2];D[i*4]=o[3];D[i*4+1]=o[4];D[i*4+2]=o[5];D[i*4+3]=o[6]}
      m.geometry.setAttribute('aL',new T.BufferAttribute(L,3));m.geometry.setAttribute('aD',new T.BufferAttribute(D,4))}return root}
}
