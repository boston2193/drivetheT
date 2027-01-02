// The cab you sit in is a plain box, wider and higher than the car around it. With your head out of the window its bare corners stood out through the skin: a white block at the end of the train (the user, 2 Jan).
// While you lean out, whatever of the cab lies outside the car's own outline is not drawn. half(y): half the width of the car at y metres over the rail; kx: how much the cab is squeezed across
import*as T from'three';
const N=14,Y0=.80,DY=.215;
// half the width at any height, from a wall [[y, x]…] and a roof [[x, y]…]
export const halfOf=(wall,roof)=>y=>{const L=[...wall,...roof.map(([x,h])=>[h,x])];if(y<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(y<=L[i][0]&&L[i][0]>L[i-1][0]){const[a,A]=L[i-1],[b,B]=L[i];return A+(B-A)*(y-a)/(b-a)}return 0};
export function cabSkin(group,half,floor,kx=1){const U={uOut:{value:0},uHalf:{value:Float32Array.from({length:N},(_,i)=>half(Y0+i*DY)/kx-.012)},uInv:{value:new T.Matrix4()}},seen=new Set();
  group.traverse(o=>{for(const m of o.material?[].concat(o.material):[]){if(seen.has(m)||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial))continue;seen.add(m);const f=m.onBeforeCompile,k=m.customProgramCacheKey.bind(m),own=Object.hasOwn(m,'customProgramCacheKey'),k0=own?'':k()/* the usual key is the text of the hook, which is about to be replaced */;
    m.onBeforeCompile=(s,r)=>{f?.call(m,s,r);Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSkin;uniform mat4 uInv;').replace('#include <project_vertex>','#include <project_vertex>\nvSkin=(uInv*modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vSkin;uniform float uOut;uniform float uHalf[${N}];`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nif(uOut>.5){float q=clamp((vSkin.y+${(floor-Y0).toFixed(4)})/${DY.toFixed(4)},0.,${(N-1.001).toFixed(3)});int i=int(q);if(abs(vSkin.x)>mix(uHalf[i],uHalf[i+1],q-float(i)))discard;}`)};
    m.customProgramCacheKey=()=>(own?k():k0)+'skin';m.needsUpdate=true}});
  return out=>{U.uOut.value=out?1:0;if(out)U.uInv.value.copy(group.matrixWorld).invert()}}
