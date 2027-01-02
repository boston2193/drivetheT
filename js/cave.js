import{ShaderChunk as CH}from'three';
// A trolley in a tunnel gets no sun and no sky. While the street above is drawn too (Kenmore lies right under it), its daylight shone straight through the ground onto every trolley down there, and they
// looked like bright balls of light (the user, 1 Jan 2027). Each tunnel mouth is a plane: whoever is beyond it has only the lamps, the headlights, and what comes out through the windows.
const U={uCa:{value:[0,0,-1e3]},uCb:{value:[0,0,1e3]},uCe:{value:1}};
// frames = one or two tunnel mouths {x,z,tx,tz}, t pointing into the tunnel
export function mouths(...f){const p=f.map(q=>{const l=Math.hypot(q.tx,q.tz);return[q.tx/l,q.tz/l,-(q.x*q.tx+q.z*q.tz)/l]});U.uCa.value=p[0];U.uCb.value=p[1]||[0,0,1e3]}
// how much of the scene's ambient light is right down there
export const caveAir=env=>{U.uCe.value=Math.min(1,.085/Math.max(env,.01))};
export function cave(m){if(!m||m.userData.cave||!m.isMeshStandardMaterial)return m;m.userData.cave=true;const was=m.onBeforeCompile,key=Object.hasOwn(m,'customProgramCacheKey')?m.customProgramCacheKey.bind(m):()=>was.toString();
  m.onBeforeCompile=function(s,r){was.call(this,s,r);Object.assign(s.uniforms,U);s.vertexShader='uniform vec3 uCa,uCb;varying float vCv;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nq=modelMatrix*q;vec3 h=vec3(q.xz,1.);vCv=smoothstep(-3.,16.,dot(uCa,h))*smoothstep(-3.,16.,dot(uCb,h));}');
    const sun='getDirectionalLightInfo( directionalLight, directLight );',chunk=CH.lights_fragment_begin.replace(sun,sun+' directLight.color*=1.-vCv;');
    s.fragmentShader='uniform float uCe;varying float vCv;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',chunk).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n{vec3 k=mix(vec3(1.),uCe*vec3(1.25,1.,.74),vCv);irradiance*=k;\n#if defined( USE_ENVMAP ) && defined( STANDARD )\nradiance*=k;\n#ifdef USE_CLEARCOAT\nclearcoatRadiance*=k;\n#endif\n#endif\n}')};
  m.customProgramCacheKey=()=>'cave'+key();return m}
