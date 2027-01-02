import * as T from 'three';
import{Pass,FullScreenQuad}from'three/addons/postprocessing/Pass.js';
// Soft contact shadows: the darkness where things meet - under a cable, behind a pipe, between seat and wall, below a platform edge.
// Read from the depth of the finished picture at half size, smoothed, then laid over it.
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const AO=(n,wide)=>`varying vec2 u;uniform highp sampler2D d;uniform vec2 px,pr;uniform vec2 nf;uniform float k;
float lin(vec2 q){float z=texture2D(d,q).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
vec3 pos(vec2 q){float z=lin(q);return vec3((q*2.-1.)*pr*z,-z);}
void main(){vec3 p=pos(u);float z=-p.z;if(z>140.){gl_FragColor=vec4(1.,z,0.,1.);return;}
  vec3 a=pos(u+vec2(px.x,0.))-p,b=p-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-p,e=p-pos(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(e.z)?c:e,n=normalize(cross(dx,dy)+vec3(0.,0.,1e-12));
  float R=clamp(z*.13,.045,.60),rs=min(R/(z*pr.y*2.),.16),g4=mod(floor(gl_FragCoord.x),4.),h4=mod(floor(gl_FragCoord.y),4.),t=6.2832*(mod((g4+4.*h4)*5.,16.)+.5)/16.,s=0.;
  for(int i=0;i<${n};i++){float f=(float(i)+.5)/${n}.,w=t+f*${(n*.62).toFixed(2)}*6.2832/1.62;vec2 o=vec2(cos(w),sin(w))*rs*f*vec2(pr.y/pr.x,1.);vec3 v=pos(u+o)-p;float l=dot(v,v);s+=max(0.,dot(v,n)-.012*z*.35-.004)/(l+.012*R)*smoothstep(R*R*1.6,R*R*.3,l);}
  ${wide?`{float R2=min(clamp(z*.5,.5,3.4),z*pr.y*.44),r2=R2/(z*pr.y*2.),s2=0.,j2=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<20;i++){float f=(float(i)+j2)/20.,w=6.2832*(j2*7.+f*12.36);vec2 o=vec2(cos(w),sin(w))*r2*f*vec2(pr.y/pr.x,1.);if(u.x+o.x<0.||u.x+o.x>1.||u.y+o.y<0.||u.y+o.y>1.)continue;vec3 v=pos(u+o)-p;float l=dot(v,v);s2+=max(0.,dot(v,n)-.02*z*.35-.02)/(l+.05*R2*R2)*smoothstep(R2*R2*1.5,R2*R2*.2,l);}s+=s2*R2/R*float(${n})/20.*.34;}`:''}
  float q=max(0.,1.-s*k*R*2./${n}.);q=q>=0.&&q<=1.?q:1.;q=mix(1.,q,mix(.62,1.,smoothstep(1.5,5.,z)));gl_FragColor=vec4(mix(q,1.,smoothstep(70.,140.,z)),z,0.,1.);}`;
const BL=`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,u).rg;float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texture2D(t,u+(vec2(i,j)+.5)*px).rg;float k=exp(-abs(q.y-c.y)/(.02*c.y+.01));s+=q.x*k;w+=k;}gl_FragColor=vec4(w>.001?s/w:c.x,c.y,0.,1.);}`;
const MUL=`varying vec2 u;uniform sampler2D t;void main(){float a=texture2D(t,u).r;gl_FragColor=vec4(vec3(a),1.);}`;
export class Contact extends Pass{
  constructor(n=12){super();this.needsSwap=false;this.enabled=false;this.cam=null;const o={type:T.HalfFloatType,depthBuffer:false};this.a=new T.WebGLRenderTarget(4,4,o);this.b=new T.WebGLRenderTarget(4,4,o);const v=value=>({value}),m=(f,u,x={})=>new FullScreenQuad(new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,...x}));
    this.ao=m(AO(n),{d:v(null),px:v(new T.Vector2()),pr:v(new T.Vector2()),nf:v(new T.Vector2()),k:v(1.25)});this.bl=m(BL,{t:v(this.a.texture),px:v(new T.Vector2())});this.mul=m(MUL,{t:v(this.b.texture)},{blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendEquation:T.AddEquation,transparent:true})}
  samples(n,wide=false){if(this.n==n&&this.wide==wide)return;this.n=n;if(this.wide!=wide){this.wide=wide;if(this.W)this.setSize(this.W,this.H)}this.ao.material.fragmentShader=AO(n,wide);this.ao.material.needsUpdate=true}
  setSize(w,h){this.W=w;this.H=h;const e=this.wide?0:1,W=Math.max(4,w>>e),H=Math.max(4,h>>e);this.a.setSize(W,H);this.b.setSize(W,H);this.ao.material.uniforms.px.value.set(1/w,1/h).multiplyScalar(1.5);this.bl.material.uniforms.px.value.set(1/W,1/H)}
  render(r,write,read){const c=this.cam,u=this.ao.material.uniforms;if(!c||!read.depthTexture)return;u.d.value=read.depthTexture;u.nf.value.set(c.near,c.far);const t=1/c.projectionMatrix.elements[5];u.pr.value.set(1/c.projectionMatrix.elements[0],t);
    r.setRenderTarget(this.a);this.ao.render(r);r.setRenderTarget(this.b);this.bl.render(r);const a=r.autoClear;r.autoClear=false;r.setRenderTarget(this.renderToScreen?null:read);this.mul.render(r);r.autoClear=a}
}
