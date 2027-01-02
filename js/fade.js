import * as T from 'three';import{ULTRA}from'./ultra.js';
// Nothing in the distance is allowed to pop. Things dissolve in and out dot by dot over a stretch of road instead of being switched on,
// and a detailed tree or car melts into its simpler version.
// Potato graphics: only the cab, the track and what you need to stop at. Everything reads this while drawing, so it can be switched at any time
export const SPUD={on:false,far:460,fog:.0042};
export const FADE={value:1};// how far the small things reach: more on a strong graphics level, less on a weak one
// how fast we go, 0 to 1, eased: the faster, the simpler the small things off to the sides, which nobody can look at then anyway. Straight ahead stays sharp.
export const RUSH={value:0},rush=(v,dt,cab=false)=>{ULTRA.blur=cab&&Math.abs(v)>1?1:0;const x=Math.min(1,Math.max(0,(Math.abs(v)-5)/13));RUSH.value+=(x-RUSH.value)*(1-Math.exp(-dt*.6))};
const done=new WeakSet(),SOFT=[];
// in potato graphics some surfaces only reach this far (metres); what is not listed keeps its reach
const NEAR={trim:95,cloth:70,iron:45,detail:55,sign:150,lsign:150,copper:160,hedge:90,mesh:80,rock:160,forest:260,far:0,pane:120,flat:200,slate:260,tar:0};
const reach=m=>{const u=m.userData,f=SPUD.on?Math.min(u.far0,NEAR[u.k]??1e9):u.far0;if(u.far==f)return;u.far=f;const a=m.geometry.attributes.aR;a.array[0]=Math.max(1,f);a.needsUpdate=true};
export const respud=()=>SOFT.forEach(reach);
// give one surface the dissolve. aR.x: whole blocks, metres at which this block is gone. aF: single things, 0 = whole, + going, - its replacement coming
export function fadeable(m){if(!m||done.has(m)||m.isShaderMaterial||m.isRawShaderMaterial)return m;done.add(m);const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(s,r){old.call(this,s,r);s.uniforms.uFar=FADE;s.uniforms.uRush=RUSH;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aR,aF;uniform float uFar,uRush;varying float vF;varying float vRd;').replace('#include <project_vertex>','#include <project_vertex>\nvF=aF;{float q=aR*uFar*(1.-.45*uRush*smoothstep(.3,1.3,abs(mvPosition.x)/max(.1,abs(mvPosition.z))));vRd=aR>0.?1.-smoothstep(q*.78,q,length(mvPosition.xyz)):1.;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vF;varying float vRd;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(vF)>.0005||vRd<.996){float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(n>=vRd||vF>.0005&&n>=vF||vF<-.0005&&n<-vF)discard;}')};
  m.customProgramCacheKey=()=>'fade|'+key+old.toString().length;m.needsUpdate=true;return m}
// blocks of street that know how far they reach (userData.far)
export function soft(blocks){for(const m of blocks){const f=m.userData.far;if(!(f<1e8)||m.geometry.attributes.aR)continue;m.geometry.setAttribute('aR',new T.InstancedBufferAttribute(new Float32Array([f]),1));fadeable(m.material);if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();m.userData.far0=f;SOFT.push(m);if(SPUD.on)reach(m)}return blocks}
// by real distance, not by metres along the line: in a bend the far end can be close
export const inReach=(m,c)=>{if(!m.userData.far)return false;const b=m.geometry.boundingSphere,r=m.userData.far*FADE.value+b.radius,x=b.center.x-c.x,y=b.center.y-c.y,z=b.center.z-c.z;return x*x+y*y+z*z<r*r};
