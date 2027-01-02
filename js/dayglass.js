// By day the windows of a train are nearly black from outside: the brighter the sky on the glass, the less you see through it. At night, in a tunnel, and from inside the car nothing changes.
// Which side you are on is worked out from where you stand in the car's own frame (x across, z along), since the panes are not all drawn the same way round.
export function dayGlass(m,most=.86){const was=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=function(s,r){was?.call(this,s,r);
  s.vertexShader='varying float vOutside;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 me=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vOutside=abs(normal.z)>.7?step(abs(position.z),abs(me.z)):step(abs(position.x)-.04,abs(me.x));}');
  s.fragmentShader='varying float vOutside;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`{float sky=clamp(dot(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(1e-4)),vec3(1.2)),0.,1.);if(vOutside>.5)gl_FragColor.a=max(gl_FragColor.a,mix(opacity,${most.toFixed(2)},sky));}
#include <tonemapping_fragment>`)};m.customProgramCacheKey=()=>(key?key():'')+'day'+most;return m}
