import{turf}from'./season.js';
// The ground of a city that nobody looks after: worn asphalt, gravel, bare dirt and weeds that run into each other, with cracks and stains up close.
// green: how much of it grows (0..1). wet: optional map {tex,x,z,w,h} of where water is; the ground is left out there.
export const earthMat=(mat,{green=.35,wet=null,key=''}={})=>{const m=mat.clone();m.defines={...m.defines,EARTH:''};m.onBeforeCompile=s=>{if(wet)s.uniforms.uWet={value:wet.tex};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <project_vertex>','#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${wet?'uniform sampler2D uWet;':''}varying vec3 vG;float UPWALL=0.;vec3 UPCOL=vec3(0.);float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.2;}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=vG.xz+vec2(.37,.61)*vG.y;/* so that nothing is drawn out into stripes where the ground stands upright */${wet?`{vec2 q=(vG.xz-vec2(${wet.x}.,${wet.z}.))/vec2(${wet.w}.,${wet.h}.);if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&texture2D(uWet,q).r>.5)discard;}`:''}
 float d=length(vG-cameraPosition),nr=1.-smoothstep(14.,60.,d),md=1.-smoothstep(60.,260.,d),a=fb(p*.021),b=fb(p*.075+9.),c=fb(p*.42+4.),e=mix(.5,fb(p*2.7),md),f=mix(.5,vn(p*11.),nr),edge=(c-.5)*.16+(e-.5)*.10+(f-.5)*.05;
 vec3 asp=vec3(.115,.112,.108)*(.70+.55*c+.25*e),grv=mix(vec3(.20,.18,.155),vec3(.27,.255,.23),b)*(.55+.55*e+.35*f),dirt=mix(vec3(.155,.115,.075),vec3(.20,.155,.105),c)*(.55+.7*e+.2*f),grs=mix(vec3(.060,.092,.024),vec3(.135,.140,.050),fb(p*.31+21.))*(.45+.75*e+.55*f);
 float k1=smoothstep(.47,.53,a+edge),k2=smoothstep(.50,.57,b+edge),k3=smoothstep(${(.66-.32*green).toFixed(3)},${(.73-.32*green).toFixed(3)},fb(p*.045+31.)*.7+c*.3+edge);
 vec3 q=mix(asp,grv,k1);q=mix(q,dirt,k2*.8);
 float cr=abs(fb(p*.33+a*2.)-.5),cr2=abs(fb(p.yx*.21+9.)-.5);q*=1.-.45*nr*(1.-k1)*(1.-k2)*max(1.-smoothstep(.002,.007,cr),1.-smoothstep(.002,.005,cr2));
 float weed=smoothstep(.60,.68,e*.6+c*.4)*(1.-k3)*md;q=mix(q,grs*1.05,weed*.75);q=mix(q,grs,k3);
 q*=.86+.28*fb(p*.009+50.);
 {vec3 n_=normalize(cross(dFdx(vG),dFdy(vG)));float up=1.-smoothstep(.22,.42,abs(n_.y));vec2 w_=vec2(vG.x+vG.z,vG.y);float jt=max(step(.985,fract(w_.x/4.3)),step(.975,fract(w_.y/2.4)));/* a cut face is held by old concrete */vec3 cw=vec3(.30,.285,.255)*(.62+.35*c+.28*e+.2*f)*(1.-.35*smoothstep(.45,.75,fb(vec2(w_.x*1.7,w_.y*.12))))*(1.-.5*jt*md);cw=mix(cw,grs,smoothstep(.62,.74,fb(vec2(w_.x*.22,w_.y*.35))+.10*e)*.8);UPWALL=up;UPCOL=cw;q=mix(q,cw,up);}
 diffuseColor.rgb=q;}`)};m.customProgramCacheKey=()=>'earth'+green+key+(wet?'w':'');return turf(m)};
