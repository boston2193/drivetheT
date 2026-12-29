import*as T from'three';
// How light falls in the passenger part of a trolley: two long rows of lamps near the ceiling, what bounces off floor and walls, and the dark under the benches.
// Poles mirror the lamps, vinyl and the rubber floor catch a streak of them. The material's emissive strength says how bright the lamps are against the day outside.
// Steel is marked in the uv (js/green/cablit.js: 10 * kind). x = how far the rows of lamps are from the middle.
// how bright it is in here (user: it was too much, and the Green Line was worse than the Red)
export const DIM={room:'.62',lamp:'.72'};
export function saloonLit(m,x=.64){m.onBeforeCompile=s=>{s.uniforms.sX={value:x};
  s.vertexShader='varying vec3 sP,sN,sE;varying float sM;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nsP=transformed;sN=objectNormal;sE=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;sM=uv.x;').replace('void main() {',(m.map?'':'attribute vec2 uv;\n').replace('attribute vec2 uv;\n','')+'void main() {');
  s.fragmentShader='uniform float sX;varying vec3 sP,sN,sE;varying float sM;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 c=totalEmissiveRadiance*vColor.rgb,V=normalize(sE-sP),n=normalize(sN);if(dot(n,V)<0.)n=-n;
 if(max(vColor.r,max(vColor.g,vColor.b))>1.5)totalEmissiveRadiance=c*vec3(1.,.93,.80)*${DIM.lamp};else{
 ${m.map?'float kd=0.;':'float kd=floor(sM/10.+.02);'}float steel=step(.5,kd)*step(kd,1.5),E=.42+.05*n.y+.30*smoothstep(-.3,-.95,n.y),ax=abs(sP.x);
 for(int i=0;i<2;i++){vec2 d=vec2((i==0?sX:-sX)-sP.x,2.68-sP.y);float r=length(d)+.02;d/=r;E+=max(0.,dot(n.xy,d)*.86+.14)*max(.04,d.y)*.92/(r*.8+.32);}
 // under the seats, along the foot of the walls, up in the corners behind the housings
 E*=1.-.62*smoothstep(.52,.86,ax)*(1.-smoothstep(.62,1.02,sP.y))*step(sP.y,1.32);E*=mix(.72,1.,smoothstep(.0,.16,abs(1.24-ax)+max(0.,sP.y<2.3?.0:.1)));
 float ro=steel>.5?.16:n.y>.92&&sP.y<1.1?.30:kd>3.5?.34:.46,F0=steel>.5?.58:.04,nv=max(.02,dot(n,V)),F=F0+(max(1.-ro,F0)-F0)*pow(1.-nv,5.);vec3 R=reflect(-V,n);float S=0.;
 if(R.y>.02){float t=(2.67-sP.y)/R.y;if(t>0.){float h=abs(abs(sP.x+R.x*t)-sX),b=.015+ro*ro*1.6*t;S=(1.-smoothstep(max(0.,.115-b),.115+b,h))*.115/(.115+b*.7)*smoothstep(9.,3.,t);}}
 vec3 tint=steel>.5?mix(vec3(1.),vColor.rgb/max(.2,max(vColor.r,max(vColor.g,vColor.b))),.6):vec3(1.);
 totalEmissiveRadiance=${DIM.room}*vec3(1.,.93,.82)*(c*E*2.05*(1.-steel*.62)+emissive*tint*F*(S*3.2+.07+.10*max(0.,-R.y)+.14*max(0.,R.y)));}}`)};
  m.customProgramCacheKey=()=>'saloon'+(m.map?1:0);return m}
