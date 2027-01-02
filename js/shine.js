import*as T from'three';
import{Pass,FullScreenQuad}from'three/addons/postprocessing/Pass.js';
// Reflections in floors, wet track, steel and glass, light thrown back by coloured walls, and shafts of low sun. All of it is worked out from the finished picture:
// every solid surface leaves a note in the picture's spare channel saying how much of a mirror it is (1 = not at all).
// Only water, glass and polished metal count: platform floors, yellow edges and ballast are dull and dirty, "no mbta floor is sparkling" (the user, 28 Dec)
T.ShaderChunk.opaque_fragment+=`
#if defined(STANDARD)&&defined(OPAQUE)
{float sR=clamp(roughnessFactor,0.,1.),sV=1.-clamp(dot(normal,geometryViewDir),0.,1.),sF=mix(.045,.55,metalnessFactor);gl_FragColor.a=1.-clamp((sF+(1.-sF)*sV*sV*sV*sV)*smoothstep(.40,.10,sR),0.,.5);}
#endif`;
export const MAXU={value:0};// 1 while Max graphics is on: close surfaces show their grain (js/light.js)
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const HEAD=`varying vec2 u;uniform highp sampler2D d;uniform sampler2D t;uniform vec2 px,pr;uniform vec2 nf;
float lin(vec2 q){float z=texture2D(d,q).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
vec3 pos(vec2 q){float z=lin(q);return vec3((q*2.-1.)*pr*z,-z);}
bool bad(vec3 c){uvec3 b=floatBitsToUint(c)&0x7f800000u;return any(equal(b,uvec3(0x7f800000u)));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
const LIGHT=(n,g,m,wide=0)=>HEAD+`
void main(){vec3 p=pos(u);float z=-p.z;if(z>160.){gl_FragColor=vec4(0.,0.,0.,z);return;}vec4 c=texture2D(t,u);if(bad(c.rgb))c=vec4(0.,0.,0.,1.);
  vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),e=pos(u+vec2(0.,px.y))-p,f=p-pos(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(e.z)<abs(f.z)?e:f,N=normalize(cross(dx,dy)+vec3(0.,0.,1e-12)),o=vec3(0.);float j=ign(gl_FragCoord.xy),k=1.-c.a;
  ${n?`if(k>.02&&k<.9){vec3 v=normalize(p),r=normalize(reflect(v,N)+(vec3(ign(gl_FragCoord.yx+17.),ign(gl_FragCoord.xy+41.),j)-.5)*.045);float s=.05+.012*z,l=0.;s*=.6+.8*j;
    for(int i=0;i<${n};i++){vec3 P=p+r*s;if(P.z>-.05)break;vec2 q=P.xy/(-P.z)/pr*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break;float D=-P.z-lin(q);
      if(D>.0&&D<.10+(s-l)*1.6){float lo=l,hi=s;for(int h=0;h<${m};h++){float md=(lo+hi)*.5;vec3 M=p+r*md;vec2 w=M.xy/(-M.z)/pr*.5+.5;if(-M.z-lin(w)>0.){hi=md;q=w;}else lo=md;}vec2 E=smoothstep(vec2(0.),vec2(.12),q)*smoothstep(vec2(1.),vec2(.88),q);vec3 h=texture2D(t,q).rgb;h=bad(h)?vec3(0.):min(h,vec3(1.4));o+=h*k*E.x*E.y*smoothstep(${(n*1.6).toFixed(1)},${(n*.5).toFixed(1)},s)*smoothstep(160.,90.,z);break;}
      l=s;s*=${(1+3.6/n).toFixed(4)};s+=.015;}}`:''}
  ${g?`{float R=clamp(z*.42,.35,${wide?'4.2':'2.6'}),rs=min(R/(z*pr.y*2.),.34);vec3 s=vec3(0.);for(int i=0;i<${g};i++){float w=(float(i)+j)/${g}.,A=6.2832*(j+w*${(g*.618).toFixed(3)});vec2 q=u+vec2(cos(A),sin(A))*rs*sqrt(w)*vec2(pr.y/pr.x,1.);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 v=pos(q)-p;float l=dot(v,v)+.0004;vec3 tq=texture2D(t,q).rgb;if(bad(tq))continue;s+=min(tq,vec3(3.5))*max(0.,dot(v,N)/sqrt(l)-.06)*smoothstep(R*R*1.8,R*R*.2,l);}
    float mx=max(c.r,max(c.g,c.b));vec3 al=c.rgb/(mx+.10);o+=s/${g}.*1.05*al*smoothstep(4.,1.2,mx)*smoothstep(110.,50.,z);}`:''}
  if(bad(o))o=vec3(0.);gl_FragColor=vec4(o,z);}`;
const BL=`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,u);vec3 s=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec4 q=texture2D(t,u+vec2(i,j)*px);float k=exp(-abs(q.a-c.a)/(.02*c.a+.01)-float(i*i+j*j)*.16);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/max(w,.001),c.a);}`;
const RAYS=n=>`varying vec2 u;uniform highp sampler2D d;uniform sampler2D t;uniform vec3 sun;uniform vec3 col;uniform float asp;void main(){vec2 v=sun.xy-u;float L=length(v*vec2(asp,1.));vec2 s=v/${n}.*min(1.,.75/max(L,.001));vec2 q=u+s*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float a=0.,w=1.;for(int i=0;i<${n};i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&texture2D(d,q).r>.99999)a+=w*min(1.,dot(texture2D(t,q).rgb,vec3(.3)));q+=s;w*=.96;}gl_FragColor=vec4(col*a/${n}.*sun.z*exp(-L*2.1),1.);}`;
const PUT='varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*k,0.);}';
export class Shine extends Pass{
  constructor(){super();this.needsSwap=false;this.enabled=false;this.cam=null;this.env=null;const o={type:T.HalfFloatType,depthBuffer:false};this.a=new T.WebGLRenderTarget(4,4,o);this.b=new T.WebGLRenderTarget(4,4,o);this.r=new T.WebGLRenderTarget(4,4,o);const v=value=>({value}),m=(f,u,x={})=>new FullScreenQuad(new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,...x}));
    this.li=m(LIGHT(16,0,3),{d:v(null),t:v(null),px:v(new T.Vector2()),pr:v(new T.Vector2()),nf:v(new T.Vector2())});this.bl=m(BL,{t:v(this.a.texture),px:v(new T.Vector2())});this.ra=m(RAYS(24),{d:v(null),t:v(null),sun:v(new T.Vector3()),col:v(new T.Color()),asp:v(1)});
    this.put=m(PUT,{t:v(null),k:v(1)},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,blendEquation:T.AddEquation,transparent:true});this.V=new T.Vector3();this.full=false}
  // mirror = steps a reflection may travel, bounce = places light may come back from, full = at full sharpness
  set(mirror,bounce,rays,full,sharp=false){this.enabled=!!(mirror||rays);this.mirror=mirror;this.raysOn=rays;if(this.key!=(this.key=mirror+','+bounce+','+sharp)){this.li.material.fragmentShader=LIGHT(mirror||4,sharp?0:bounce,sharp?7:full?5:3);if(sharp){/* Ultra: reflections at full size, the soft bounced light on its own at half */this.gi??=Object.assign(new FullScreenQuad(this.li.material.clone()),{c:this.a.clone(),e:this.a.clone()});this.gi.material.fragmentShader=LIGHT(0,bounce,0,1);this.gi.material.needsUpdate=true}this.li.material.needsUpdate=true}if(this.full!=full||this.sharp!=sharp){this.full=full;this.sharp=sharp;if(this.W)this.setSize(this.W,this.H)}}
  setSize(w,h){this.W=w;this.H=h;const k=this.sharp?1:2,W=Math.max(4,Math.round(w/k)),H=Math.max(4,Math.round(h/k));if(this.gi)for(const t of[this.gi.c,this.gi.e])this.sharp?t.setSize(Math.max(4,w>>1),Math.max(4,h>>1)):t.setSize(4,4);this.a.setSize(W,H);this.b.setSize(W,H);this.r.setSize(Math.max(4,w>>2),Math.max(4,h>>2));this.li.material.uniforms.px.value.set(1.5/w,1.5/h);this.bl.material.uniforms.px.value.set(1/W,1/H)}
  render(r,write,read){const c=this.cam;if(!c||!read.depthTexture)return;const ac=r.autoClear,e=c.projectionMatrix.elements,add=(tx,k)=>{r.autoClear=false;const u=this.put.material.uniforms;u.t.value=tx;u.k.value=k;r.setRenderTarget(this.renderToScreen?null:read);this.put.render(r);r.autoClear=ac};
    let ray=0;if(this.raysOn&&this.env?.dir&&!this.env.storm&&!this.env.night){const V=this.V.copy(this.env.dir).transformDirection(c.matrixWorldInverse);if(V.z<-.05){const x=V.x/-V.z*e[0]*.5+.5,y=V.y/-V.z*e[5]*.5+.5,o=Math.max(Math.abs(x-.5),Math.abs(y-.5));ray=Math.max(0,1-Math.max(0,o-.5)/.6)*Math.min(1,.35+.65*Math.max(0,(30-this.env.t.el)/22));if(ray>.02){const u=this.ra.material.uniforms;u.d.value=read.depthTexture;u.t.value=read.texture;u.sun.value.set(x,y,ray);u.col.value.set(this.env.t.sun);u.asp.value=c.aspect;r.setRenderTarget(this.r);this.ra.render(r)}else ray=0}}
    if(this.mirror){const u=this.li.material.uniforms;u.d.value=read.depthTexture;u.t.value=read.texture;u.nf.value.set(c.near,c.far);u.pr.value.set(1/e[0],1/e[5]);const soft=(from,to)=>{const q=this.bl.material.uniforms;q.t.value=from.texture;q.px.value.set(1/from.width,1/from.height);r.setRenderTarget(to);this.bl.render(r)};r.setRenderTarget(this.a);this.li.render(r);soft(this.a,this.b);if(this.sharp&&this.gi){const g=this.gi,q=g.material.uniforms;for(const n in u)if(n!='px')q[n].value=u[n].value;q.px.value.copy(u.px.value);r.setRenderTarget(g.c);g.render(r);soft(g.c,g.e);add(g.e.texture,1)}add(this.b.texture,1)}
    if(ray)add(this.r.texture,1.1)}
}
