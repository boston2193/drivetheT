import{WIND}from'./wind.js';import{SEASON,NOW}from'./season.js';import * as T from 'three';
import{W,STREAK,FRAG,quads,mk,DRY,DRYU,pick}from './rain.js';
// Snow mode, shared by all three rides. One live number (AMT) whitens whatever faces the sky, so switching it on never rebuilds a material.
// AMT.z = how wet everything outdoors is (rain on the Green Line, js/green/rainy.js). AMT.x = the outdoors, AMT.y = things that also run underground (trolleys), kept at 0 while you are down there.
class Live extends T.Vector3{clone(){return this}}
export const AMT=new Live(0,0,0),SNOW={on:false};
for(const k of['standard','physical'])T.ShaderLib[k].uniforms.uSnow={value:AMT};
T.ShaderChunk.normal_pars_fragment+=`
uniform vec3 uSnow;
#ifdef SNOW
float snH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float snN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snH(i),snH(i+vec2(1,0)),f.x),mix(snH(i+vec2(0,1)),snH(i+vec2(1,1)),f.x),f.y);}
#endif
`;
T.ShaderChunk.normal_fragment_maps+=`
#ifdef SNOW
{float sA=
#ifdef SNOWT
uSnow.y;
#else
uSnow.x;
#endif
if(sA>.001){vec3 sN=normalize((vec4(nonPerturbedNormal,0.)*viewMatrix).xyz),sP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float a=snN(sP.xz*.55)*.55+snN(sP.xz*2.7+4.)*.30+snN(sP.xz*9.)*.15;
 float k=smoothstep(.42,.74,sN.y+(a-.5)*.42);k*=mix(1.,smoothstep(.10,.42,a+float(SNOW)-.55),step(float(SNOW),.95));k=max(k,.10*smoothstep(.55,.8,a)*step(-.2,sN.y));
#ifdef SNOWR
 {vec3 r=(SNOWR*vec4(sP,1.)).xyz;k*=1.-(1.-smoothstep(53.,55.,abs(r.z)))*smoothstep(3.6,5.2,abs(r.x))*(1.-step(13.2,abs(r.x)))*(1.-step(4.7,r.y));}
#endif
#ifdef SNOWDIM
 k*=smoothstep(.36,.60,vColor.r);
#endif
#ifdef SNOWY
 k*=smoothstep(-.05,.05,sP.y-float(SNOWY));
#endif
#ifdef SNOWQ
 k*=vQS*vQS;
#endif
 k*=sA;float near=1.-smoothstep(12.,45.,length(vViewPosition));vec3 sC=vec3(.76,.785,.83)*(.90+.16*a)+near*(step(.988,snH(floor(sP.xz*70.)))*.25);
 diffuseColor.rgb=mix(diffuseColor.rgb,sC,k*.97);roughnessFactor=mix(roughnessFactor,.88,k);metalnessFactor*=1.-k;normal=normalize(mix(normal,nonPerturbedNormal+(viewMatrix*vec4(snN(sP.xz*1.4)-.5,0.,snN(sP.zx*1.4+7.)-.5,0.)).xyz*.22,k*.85));}
#ifndef SNOWT
if(uSnow.z>.01){vec3 sN=normalize((vec4(nonPerturbedNormal,0.)*viewMatrix).xyz),sP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float up=smoothstep(.80,.985,sN.y),pd=smoothstep(.44,.58,snN(sP.xz*.30)*.62+snN(sP.xz*1.35)*.38)*up*uSnow.z,pave=
#if defined(EARTH)||defined(STONES)||defined(SNOWDIM)||defined(USE_ALPHATEST)
0.;
#else
1.-smoothstep(1.03,1.14,diffuseColor.g/max(max(diffuseColor.r,diffuseColor.b),.02))*step(float(SNOW),1.5)/* grass stays grass */;
#endif
pd*=pave;float fl=.76*up*uSnow.z*pave;POOL=max(pd*.95,fl);/* puddles stand on pavement; earth and ballast only go dark */
 diffuseColor.rgb*=mix(1.,.56,uSnow.z*(.35+.65*up))*mix(1.,.72,fl);roughnessFactor=mix(roughnessFactor,mix(mix(.80,.22,pave),.06,pd),uSnow.z*(.25+.75*up));normal=normalize(mix(normal,nonPerturbedNormal,max(up*uSnow.z*.45*pave,pd*.96)));}
#endif
}
#endif
`;
// which things can go white. over: material -> {k: how much of it (1 all, .6 patchy), t: also runs underground, dim, y, q} or null to leave alone
export function snowy(root,over=new Map(),base={k:1}){const seen=new Set();root.traverse(o=>{for(const m of o.material?[].concat(o.material):[]){if(!m||seen.has(m)||!m.isMeshStandardMaterial||m.transparent||m.defines?.SNOW!=null||m.alphaTest>0&&!over.has(m))continue;seen.add(m);const q=over.has(m)?over.get(m):base;if(!q)continue;m.defines={...m.defines,SNOW:(q.k??1).toFixed(2)};if(q.t)m.defines.SNOWT='';if(q.dim)m.defines.SNOWDIM='';if(q.y!=null)m.defines.SNOWY=q.y.toFixed(2);if(q.q)m.defines.SNOWQ='';if(q.r)m.defines.SNOWR='mat4('+q.r.elements.map(e=>e.toFixed(6)).join(',')+')';m.needsUpdate=true}})}
// winter twigs: the same branches with no leaves, a line of snow along the top of each
export function bareTexture(S=512,snow=true){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let q=5;const r=()=>(q=(q*16807)%2147483647)/2147483647,L=[];
  const twig=(x,y,a,l,w)=>{let X=x,Y=y;const n=5;for(let i=0;i<n;i++){const b=a+(r()-.5)*.34,u=X+Math.cos(b)*l/n,v=Y+Math.sin(b)*l/n;L.push([X,Y,u,v,w*(1-i/n*.5)]);X=u;Y=v;if(w>1.9&&i)for(const s of[-1,1])if(r()<.62)twig(X,Y,a+s*(.5+r()*.6),l*(.62-.08*i)*(.7+.5*r()),w*.60)}};twig(256,508,-1.5708,440,7);twig(256,480,-2.3,330,5);twig(256,480,-.84,330,5);twig(256,420,-1.95,300,4);twig(256,420,-1.2,300,4);
  g.lineCap='round';for(const[p,e]of snow?[[0,1],[1,.5]]:[[0,1]])for(const[a,b,u,v,w]of L){if(p&&Math.abs(u-a)<Math.abs(v-b)*.45&&w<4)continue;g.strokeStyle=p?'#e9edf3':'#51463d';g.lineWidth=Math.max(p?1.6:2.6,w*e);g.beginPath();g.moveTo(a,b-(p?w*.36+.6:0));g.lineTo(u,v-(p?w*.36+.6:0));g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.premultiplyAlpha=true;return t}
let bare=null,dry=null;
// with a line of snow on the twigs, or without in a winter that has none yet. TWIG is what the trees show now, for every one of them
/* a bare crown is mostly sky: in winter only some of the cards stay (four corners each), evergreens keep them all */export const thin=(s,keep,ever='false')=>{s.uniforms.uSeasV={value:NOW};s.uniforms.uSnowV={value:AMT};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uSeasV;uniform vec3 uSnowV;').replace('#include <project_vertex>','if((uSnowV.x>.5||uSeasV.w>.5)&&!('+ever+')&&fract(sin(float(gl_VertexID/4)*12.9898)*43758.5453)>'+keep.toFixed(2)+')transformed=vec3(0.);\n#include <project_vertex>')};
export const TWIG={value:null},BARE=()=>TWIG.value=SEASON.bare&&!SNOW.on?dry??=bareTexture(512,false):bare??=bareTexture();
// ---- what falls: a near cloud of soft flakes that wander as they come down, and a thicker one behind it
const v=x=>({value:x}),V3=T.Vector3,S={amt:v(0),vel:v(new V3),off:v(new V3),t:v(0)},V=new V3;
function flakes(n,box,size,alpha){return mk(quads(n,'aR',4,(a,i)=>{for(let k=0;k<4;k++)a[i+k]=Math.random()}),{uniforms:{...pick('cv','fwd','H','sky','flash','hp','hd','hk',...DRYU),off:S.off,vel:S.vel,amt:S.amt,t:S.t,box:v(new V3(...box))},fragmentShader:FRAG.replace('float a=vA*(1.-smoothstep(.15,.5,abs(vQ.x)))*(1.-smoothstep(.2,.5,abs(vQ.y)));','float a=vA*(1.-smoothstep(.16,.5,length(vQ)));'),
  vertexShader:`attribute vec4 aR;uniform vec3 off,vel,cv,fwd,box;uniform float amt,t;${DRY}${STREAK}
  void main(){vec3 c=cameraPosition+fwd*box.z*.32,s=vec3(sin(t*(.7+aR.w)+aR.x*40.),0.,cos(t*(.6+aR.y)+aR.z*40.))*.30,p=mod(aR.xyz*box+off*(.70+.60*floor(aR.w*4.)/3.)+s-c,box)-box*.5+c;if(aR.y*.999>amt||dry(p)){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 e=abs(p-c)/(box*.5);float f=1.-smoothstep(.7,1.,max(e.x,max(e.y,e.z))),w=${size.toFixed(4)}*(.55+.9*aR.w);vec3 rel=(vel-cv)*.016;float l=length(rel);rel*=max(l,w)/max(l,1e-4);streak(p,rel,w,${alpha.toFixed(2)}*f/(1.+l*5.));}`})}
export class Snowfall{
  constructor(scene,own){if(!own){W.plW.value.set(0,0,0,-1);W.roofB.value.x=-1}this.g=new T.Group();this.g.add(flakes(5200,[20,12,20],.026,.95),flakes(11000,[64,28,64],.040,.85));this.g.visible=false;scene.add(this.g);this.k=0;this.t=0;this.cp=new V3}
  // open: how much sky is over the camera. o.own = keep the rain code's camera numbers (Red Line); otherwise they are worked out here
  update(dt,cam,open,o={}){this.k=SNOW.on?open:0;this.t+=dt;S.t.value=this.t;S.amt.value=this.k;this.g.visible=this.k>.02;const sw=Math.min(3.2,.25+WIND.mph/8),w=WIND.live?[WIND.dir.x*sw,WIND.dir.z*sw]:o.wind||[.8,.5],g=1+.5*Math.sin(this.t*.31)+.3*Math.sin(this.t*.83+1);S.vel.value.set(w[0]*g*1.3,-1.35,w[1]*g*1.3);S.off.value.addScaledVector(S.vel.value,dt);
    if(!o.own){W.H.value=o.H||900;W.sky.value.copy(o.sky);W.flash.value=0;cam.getWorldDirection(W.fwd.value);if(dt>0){V.copy(cam.position).sub(this.cp).divideScalar(dt);if(V.length()>40)V.set(0,0,0);W.cv.value.lerp(V,1-Math.exp(-dt*12));this.cp.copy(cam.position)}W.hk.value=0;if(o.car){W.car.value.copy(o.car).invert();W.carH.value.set(o.hw||1.45,2.1,o.half||12.4)}else W.carH.value.set(-1,-1,-1)}}}
