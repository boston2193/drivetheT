// Years of service on a painted car body, worked out per pixel in the car's own metres: dust thrown up from the track along the skirt, streaks the rain leaves
// under roof and window edges, soot on top, joints between the panels, and sheet metal that is never quite flat, which is what a reflection shows.
const H=`varying vec3 wP,wN;
float wH(vec2 p){p=fract(p*vec2(.1031,.1030)+.37);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wH(i),wH(i+vec2(1,0)),f.x),mix(wH(i+vec2(0,1)),wH(i+vec2(1,1)),f.x),f.y);}
float wL(float a,float p,float w){float d=abs(fract(a/p+.5)-.5)*p,f=fwidth(a);return (1.-smoothstep(w,w+f*1.2+.001,d))*clamp(w*2./max(f,1e-4),0.,1.);}
`;
// up: how much higher this car sits than a trolley (subway cars: about .45). paint = true: smooth painted panels, not bare sheet metal (the trolleys, user): hardly a streak, no waves, and crisper joints
export function wear(m,k=1,up=0,paint=false){const was=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=function(s,r){was?.call(this,s,r);
  s.vertexShader='varying vec3 wP,wN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position-vec3(0.,'+up.toFixed(2)+',0.);wN=normal;');
  s.fragmentShader=H+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float wD;{vec3 n=normalize(wN);bool up=n.y>.55,fr=abs(n.z)>abs(n.x);float a=fr?wP.x:wP.z,y=wP.y,big=wV(vec2(a*.8,y*1.1)+7.),mid=wV(vec2(a*5.,y*4.)+3.),fine=wV(vec2(a*46.,y*38.));
 float dust=(1.-smoothstep(.36,.92+.35*big,y))*(.50+.5*mid),st=smoothstep(.52,.86,wV(vec2(a*19.,y*.55))*.62+wV(vec2(a*57.,y*.9))*.38)*(.35+.65*big),from=max(smoothstep(1.05,1.55,y)*(1.-smoothstep(1.55,1.75,y)),smoothstep(2.25,2.95,y));
 st*=.35+.65*from;float soot=smoothstep(2.9,3.2,y)*(up?.75:.38)*(.55+.45*mid);if(up&&y<2.9)soot=.25;
 wD=clamp(dust*.88+st*${paint?'.10':'.46'}+soot*.6+(fine-.5)*.05+(big-.5)*.10,0.,.9)*float(${k.toFixed(2)});
 vec3 dirt=mix(vec3(.105,.088,.070),vec3(.060,.057,.054),smoothstep(1.2,2.9,y));diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.10*wD),dirt,wD*.62);
 if(!up&&y>.5&&y<2.9){float j=fr?0.:wL(a+.31,1.62,.0028);j=max(j,wL(y-.985,9.,.0026)*(fr?0.:1.));diffuseColor.rgb*=1.-${paint?'.58':'.26'}*j;}
 if(up&&y>3.)diffuseColor.rgb*=1.-.35*wL(wP.z,.92,.006);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.88,max(clamp(wD*1.5,0.,1.),smoothstep(.4,.7,normalize(wN).y)*.8));')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float a=abs(wN.z)>abs(wN.x)?wP.x:wP.z,e=.05,h=wV(vec2(a*2.1,wP.y*1.5));vec3 w=vec3(wV(vec2(a*2.1+e,wP.y*1.5))-h,wV(vec2(a*2.1,wP.y*1.5+e))-h,0.)/e;normal=normalize(normal+(abs(wN.y)<.5?${paint?'.005':'.020'}:.0)*(viewMatrix*vec4(0.,w.y,0.,0.)).xyz+(abs(wN.y)<.5?${paint?'.005':'.020'}:.0)*w.x*normalize(cross(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)));}`)
  .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normal;\n#endif').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(1.-clamp(wD*1.6,0.,1.))*(1.-.92*smoothstep(.45,.75,normalize(wN).y));material.clearcoatRoughness=mix(material.clearcoatRoughness,.5,wD);\n#endif')};
  m.customProgramCacheKey=()=>(key?key():'')+'wear'+k+'u'+up+(paint?'p':'');return m}
