import*as T from'three';
// Ultra: the graphics level above Max, for a gaming PC. Everything in here costs nothing unless it is on: the extra shader code is only put in when the page starts with Ultra on (install),
// so nobody else compiles or downloads more of anything that matters. What it adds:
//   sunlight you can see in the air, cut by whatever stands in it · dust in the headlights · glare and glow · clouds with a real volume · shadows that go soft with distance · motion blur outside the cab
// The rule (the user, 2 Jan 2027): an effect stays only if you see it at once. Nothing heavy for a few leaves: the blades of grass, the heap of stones and the extra weeds are gone again
export const ULTRA={on:false,boot:false/* the shaders of this page know about it */,blur:0/* 1 = sitting in the cab, moving */};
// the same for every surface, whoever made it
export function install(){if(ULTRA.boot)return;ULTRA.boot=true;const C=T.ShaderChunk,sub=(k,a,b)=>{if(!C[k].includes(a))return console.warn('ultra: '+k);C[k]=C[k].replace(a,b)};
  // The sun is not a point. Three looks along the light tell how far away the thing is that throws the shadow; the further, the softer the edge. radius = 100 + dots of the shadow picture per meter (Env.focus)
  sub('shadowmap_pars_fragment','if ( frustumTest ) {',`if ( frustumTest && shadowRadius > 50.0 ) {
				float uM = shadowRadius - 100.0, uP = interleavedGradientNoise( gl_FragCoord.xy ) * PI2, uW = 1.15 / uM; vec2 uT = uM / shadowMapSize;
				for ( int j = 0; j < 3; j ++ ) { float dz = j == 0 ? 1.0 : j == 1 ? 6.0 : 30.0, w = dz * 0.0085, o = 0.0;
					for ( int i = 0; i < 3; i ++ ) o += textureLod( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 3, uP + float( j ) ) * w * uT, shadowCoord.z - dz / 899.0 ), 0.0 );
					uW = max( uW, w * smoothstep( 0.0, 0.7, 1.0 - o / 3.0 ) ); }
				float uS = 0.0; for ( int i = 0; i < 11; i ++ ) uS += textureLod( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 11, uP ) * uW * uT, shadowCoord.z - uW * 0.35 / 899.0 ), 0.0 );
				shadow = uS / 11.0;
			} else if ( frustumTest ) {`)}
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',v=value=>({value});
// ---- the clouds: a layer a kilometer and a half thick, marched through once for the whole sky and kept as a picture of it. A new picture is painted in the background, a tile at a time, and faded in, so they drift and boil slowly for next to nothing
const CLOUD=`varying vec2 u;uniform vec3 sun,sc,amb,low;uniform float cov,tm;const float RE=6371.;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 M=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float dens(vec3 p,float hh,int q){if(hh<0.||hh>1.)return 0.;vec3 w=p+vec3(tm*.011,0.,tm*.007);float c=n3(vec3(w.xz*.085,3.7))*.62+n3(vec3(w.zx*.23,9.1))*.38;/* where there are any */float big=smoothstep(1.-cov-.10,1.-cov+.28,c);if(big<=0.)return 0.;
  vec3 s=w*.95+vec3(0.,tm*.004,0.);float a=.5*n3(s);s=M*s*2.03;a+=.25*n3(s);s=M*s*2.11;a+=.125*n3(s);if(q>0){s=M*s*2.17;a+=.0625*n3(s);s=M*s*2.23;a+=.034*n3(s);s=M*s*2.3;a+=.018*n3(s);}else a+=.056;
  float top=mix(.28,1.,big),prof=smoothstep(0.,.05,hh)*(1.-smoothstep(top*.45,top,hh));return clamp((a-.5+.34*big*prof-(1.-prof)*.34)*7.,0.,1.)*prof;}
void main(){float y=u.y*u.y,az=(u.x-.5)*6.2831853,r=sqrt(max(0.,1.-y*y));vec3 d=vec3(cos(az)*r,y,sin(az)*r);const float H0=1.15,H1=2.75;float ry=RE*y,A=2.*RE*H0+H0*H0,B=2.*RE*H1+H1*H1,t0=A/(ry+sqrt(ry*ry+A)),t1=B/(ry+sqrt(ry*ry+B));t1=min(t1,t0+14.);
  const int N=60;float dt=(t1-t0)/float(N),T_=1.,mu=dot(d,sun);vec3 L=vec3(0.);float ph=mix(.0796*(1.-.36)/pow(1.36-1.2*mu,1.5),.0796*(1.-.7225)/pow(1.7225-1.7*mu,1.5),.35)*4.2+.35,dist=0.,ws=0.;
  for(int i=0;i<N;i++){float t=t0+(float(i)+.5+.6*(h3(vec3(gl_FragCoord.xy,float(i)))-.5))*dt;vec3 p=d*t;float h=t*y+t*t*(1.-y*y)/(2.*RE),hh=(h-H0)/(H1-H0),q=dens(p,hh,1);if(q<.004)continue;
    float od=0.,s=.045;vec3 l=p;float lh=h;for(int k=0;k<5;k++){l+=sun*s;lh+=sun.y*s;od+=dens(l,(lh-H0)/(H1-H0),k<1?1:0)*s;s*=1.95;}
    od*=17.;float be=exp(-od)+.42*exp(-od*.35)+.20*exp(-od*.10),pw=1.-.65*exp(-q*9.);vec3 c=sc*be*ph*pw+mix(low,amb,smoothstep(0.,.8,hh))*(.55+.45*hh);float st=exp(-q*dt*17.);L+=T_*(1.-st)*c;dist+=T_*(1.-st)*t;ws+=T_*(1.-st);T_*=st;if(T_<.01)break;}
  float far=exp(-(ws>0.?dist/ws:0.)*.030)*smoothstep(.0,.045,y);/* the far ones sink into the haze */gl_FragColor=vec4(L*far,mix(1.,T_,far));}`;
export class Clouds{
  constructor(r,FullScreenQuad,w=3072,h=576){this.r=r;const o={type:T.HalfFloatType,depthBuffer:false,wrapS:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearFilter};this.rt=[0,1,2].map(()=>new T.WebGLRenderTarget(w,h,o));this.w=w;this.h=h;this.NX=24;this.NY=8;
    this.q=new FullScreenQuad(new T.ShaderMaterial({vertexShader:VS,fragmentShader:CLOUD,depthTest:false,depthWrite:false,uniforms:{sun:v(new T.Vector3()),sc:v(new T.Color()),amb:v(new T.Color()),low:v(new T.Color()),cov:v(.4),tm:v(0)}}));this.i=0;this.k=1;this.a=0;this.ready=false;
    this.out={cl0:v(this.rt[0].texture),cl1:v(this.rt[0].texture),clk:v(0),clon:v(0)}}
  tile(rt,i){const{r,w,h,NX,NY}=this,a=w/NX,b=h/NY;rt.scissorTest=true;rt.scissor.set(i%NX*a,Math.floor(i/NX)*b,a,b);r.setRenderTarget(rt);this.q.render(r)}
  // a new time of day: the whole sky at once
  set(t,dir){const u=this.q.material.uniforms,e=Math.max(0,Math.sin(t.el*Math.PI/180)),warm=new T.Color(t.sun);u.sun.value.copy(dir);u.sc.value.copy(warm).multiplyScalar(1.15+1.1*e);u.amb.value.setRGB(.40,.52,.72).multiplyScalar(.55+.75*e);u.low.value.set(t.fog).multiplyScalar(.55+.35*e);u.cov.value=t.cov*1.12;const was=this.r.getRenderTarget();
    for(let i=0;i<this.NX*this.NY;i++){this.tile(this.rt[0],i);if(i%16==15)this.r.getContext().flush()}this.r.setRenderTarget(was);this.a=0;this.i=0;this.k=1;this.out.cl0.value=this.out.cl1.value=this.rt[0].texture;this.out.clk.value=0;this.ready=true}
  // one tile now and then, and the slow change from the last sky to the next
  tick(time){if(!this.ready)return;if(this.k<1){this.k=Math.min(1,this.k+1/300);this.out.clk.value=this.k;if(this.k<1)return;this.a=(this.a+1)%3;this.out.cl0.value=this.out.cl1.value=this.rt[this.a].texture;this.out.clk.value=0;return}
    const nx=(this.a+1)%3;if(!this.i)this.q.material.uniforms.tm.value+=6;const was=this.r.getRenderTarget();this.tile(this.rt[nx],this.i);this.r.setRenderTarget(was);if(++this.i>=this.NX*this.NY){this.i=0;this.out.cl1.value=this.rt[nx].texture;this.k=0}}
  dispose(){for(const t of this.rt)t.dispose();this.q.material.dispose();this.q.dispose();this.out.clon.value=0;this.ready=false}
}
// ---- light in the air, and motion blur. Both read the finished picture's depth
const HEAD=`varying vec2 u;uniform highp sampler2D d;uniform sampler2D t;uniform vec2 px,pr,nf;uniform mat4 cw;
float lin(vec2 q){float z=texture2D(d,q).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
vec3 pos(vec2 q){float z=lin(q);return vec3((q*2.-1.)*pr*z,-z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export const BEAMS=HEAD+`uniform highp sampler2DShadow sm;uniform mat4 S;uniform vec3 sun,col;uniform float R,den,gy,tm;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 p=pos(u);float D=length(p),z=-p.z,L=min(D,R),j=ign(gl_FragCoord.xy),a=0.,pt=0.;vec3 o=cw[3].xyz,r=normalize((cw*vec4(p,0.)).xyz);
  for(int i=0;i<20;i++){float f=(float(i)+j)/20.,t=L*f*sqrt(f),dt=t-pt;pt=t;vec3 w=o+r*t;vec4 q=S*vec4(w,1.);float s=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)s=textureLod(sm,q.xyz,0.);a+=s*dt*exp(-max(0.,w.y-gy)*.022)*(.55+.9*n3(w*vec3(.09,.16,.09)+vec3(tm*.12,0.,tm*.07)))*exp(-t*den*1.5);}
  float mu=dot(r,sun),g=.76,ph=.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)+.016;gl_FragColor=vec4(col*min(a*den*ph,.42),z);}`;
export const MOVE=HEAD+`uniform mat4 pv;uniform float k,near;void main(){vec4 c=texture2D(t,u);vec3 p=pos(u);float z=-p.z;vec4 w=pv*(cw*vec4(p,1.));vec2 q=w.xy/w.w*.5+.5,m=(u-q)*k;float l=length(m);if(z<near||l<.0006||w.w<=0.){gl_FragColor=c;return;}m*=min(1.,.030/l);float j=ign(gl_FragCoord.xy)-.5,W=1.;vec3 s=min(c.rgb,vec3(12.));
  for(int i=0;i<8;i++){vec2 e=u+m*((float(i)+.5+j)/8.-.5);if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)continue;float y=lin(e),x=step(near,y)*smoothstep(.25,.6,y/z);s+=min(texture2D(t,e).rgb,vec3(12.))*x;W+=x;}gl_FragColor=vec4(s/W,c.a);}`;
// The headlights in the dust: every look through the dark adds up how much of the beam it crosses. Cheap, because nothing has to be looked up
export const DUST=HEAD+`uniform vec3 lp,ld,col;uniform float den,tm;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 p=pos(u);float D=length(p),L=min(D,75.),j=ign(gl_FragCoord.xy),a=0.,pt=0.;vec3 o=cw[3].xyz,r=normalize((cw*vec4(p,0.)).xyz);
  for(int i=0;i<12;i++){float f=(float(i)+j)/12.,t=L*f*f,dt=t-pt;pt=t;vec3 w=o+r*t,q=w-lp;float d=length(q)+.01,c=dot(q/d,ld);a+=dt*smoothstep(.90,1.,c)*smoothstep(.90,1.,c)/(1.+d*d*.004)*(.35+1.3*n3(w*.55+vec3(tm*.25,tm*-.08,tm*.16)));}
  gl_FragColor=vec4(col*min(a*den,.13),-p.z);}`;
// how thick the air is, by time of day
export const haze=(t,name='')=>t.storm?(t.dens>.003?.0010:t.dens>.0006?.0005:.0003):t.dawn?.00105:t.night?.00030:/sunset|dusk/.test(name)||t.el<14?.00085:.00036;
