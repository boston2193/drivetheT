import * as T from 'three';
// Nothing in the distance is allowed to pop. Things dissolve in and out dot by dot over a stretch of road instead of being switched on,
// and a detailed tree or car melts into its simpler version.
export const FADE={value:1};// how far the small things reach: more on a strong graphics level, less on a weak one
// how fast we go, 0 to 1, eased: the faster, the simpler the small things off to the sides, which nobody can look at then anyway. Straight ahead stays sharp.
export const RUSH={value:0},rush=(v,dt)=>{const x=Math.min(1,Math.max(0,(Math.abs(v)-5)/13));RUSH.value+=(x-RUSH.value)*(1-Math.exp(-dt*.6))};
const done=new WeakSet();
// give one surface the dissolve. aR.x: whole blocks, metres at which this block is gone. aF: single things, 0 = whole, + going, - its replacement coming
export function fadeable(m){if(!m||done.has(m)||m.isShaderMaterial||m.isRawShaderMaterial)return m;done.add(m);const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(s,r){old.call(this,s,r);s.uniforms.uFar=FADE;s.uniforms.uRush=RUSH;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aR,aF;uniform float uFar,uRush;flat varying float vF;varying float vRd;').replace('#include <project_vertex>','#include <project_vertex>\nvF=aF;{float q=aR*uFar*(1.-.45*uRush*smoothstep(.3,1.3,abs(mvPosition.x)/max(.1,abs(mvPosition.z))));vRd=aR>0.?1.-smoothstep(q*.78,q,length(mvPosition.xyz)):1.;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nflat varying float vF;varying float vRd;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vF!=0.||vRd<.996){float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(n>=vRd||vF>0.&&n>=vF||vF<0.&&n<-vF)discard;}')};
  m.customProgramCacheKey=()=>'fade|'+key+old.toString().length;m.needsUpdate=true;return m}
// blocks of street that know how far they reach (userData.far)
export function soft(blocks){for(const m of blocks){const f=m.userData.far;if(!(f<1e8)||m.geometry.attributes.aR)continue;m.geometry.setAttribute('aR',new T.InstancedBufferAttribute(new Float32Array([f]),1));fadeable(m.material);if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()}return blocks}
// by real distance, not by metres along the line: in a bend the far end can be close
export const inReach=(m,c)=>{const b=m.geometry.boundingSphere,r=m.userData.far*FADE.value+b.radius,x=b.center.x-c.x,y=b.center.y-c.y,z=b.center.z-c.z;return x*x+y*y+z*z<r*r};
