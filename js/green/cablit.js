import*as T from'three';
import{PHONE}from'../phone.js';
// How light falls inside a trolley cab. The page works out how bright it is in there (the material's color); this says where it comes from: a big bright windshield,
// the glass either side, the strips of lamps down the saloon. Plastic is pebbled and a little shiny, steel mirrors the window, and the sun, when it is out, lands
// on the desk through the glass and moves across it as the track turns.
// What a surface is made of rides along in its uv: x = 10 * kind.
export const KIND={plain:0,steel:1,rocker:2,vinyl:3,paint:4,rubber:5,cloth:6};
export const as=(b,kind,fn)=>{const a=b.n;fn();for(let i=a;i<b.n;i++)b.f[i*11+6]=kind*10+.5};
export const cabU={inv:{value:new T.Matrix4()},eye:{value:new T.Vector3()},sun:{value:new T.Vector3(0,1,0)},sunK:{value:0},sunC:{value:new T.Color(1,.95,.86)},lampK:{value:1}};
const Q=new T.Quaternion(),D=new T.Vector3();let world=null;
// the page's own sun; out = 0 under ground
export const cabSun=(sun,out,power=9)=>{world??=new T.Vector3();world.copy(sun.position);if(sun.target)world.sub(sun.target.position);world.normalize();cabU.sunK.value=out*Math.min(1,sun.intensity/power)*(power>3?1:0);cabU.sunC.value.copy(sun.color)};
const HEAD=`uniform mat4 cInv;uniform vec3 cEye,cSun,cSunC;uniform float cSunK,cLampK;uniform vec4 cW0,cW1;uniform float cKind;varying vec3 cP,cN;varying float cM;
float cH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float cNo(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cBox(float a,float lo,float hi,float s){return smoothstep(lo-s,lo+s,a)*(1.-smoothstep(hi-s,hi+s,a));}
// light from a window of area A at c, facing n
float cArea(vec3 p,vec3 n,vec3 c,vec3 fn,float A){vec3 d=c-p;float r2=dot(d,d);d/=sqrt(r2);return max(0.,dot(n,d)*.82+.18)*max(.08,dot(-d,fn))*A/(r2*2.2+A*.62);}
// what a ray from p sees: x = window light, how sharp = s
float cSee(vec3 p,vec3 r,float s){float k=0.;
 if(r.z<-.02){float z=cW0.z,t=(z-p.z)/r.z;if(t>0.){float y=p.y+r.y*t;z=mix(cW0.z,cW0.w,clamp((y-cW1.x)/(cW1.y-cW1.x),0.,1.));t=(z-p.z)/r.z;vec3 h=p+r*t;float b=s*(.12+t);k=cBox(h.x,cW0.x,cW0.y,.012+b)*cBox(h.y,cW1.x,cW1.y,.012+b)*mix(.42,1.25,smoothstep(-.25,.35,h.y+r.y*.6));}}
 if(abs(r.x)>.02){float g=sign(r.x),x=g>0.?cW1.w:cW1.z,t=(x-p.x)/r.x;if(t>0.){vec3 h=p+r*t;float b=s*(.12+t);k=max(k,cBox(h.y,-.34,.40,.02+b)*max(cBox(h.z,-.82,.20,.02+b),cBox(fract(h.z*.72)/.72,.10,1.25,.03+b)*step(.5,h.z))*mix(.40,1.05,smoothstep(-.3,.3,h.y+r.y*.5)));}}
 if(r.y>.03){float t=(.58-p.y)/r.y;vec3 h=p+r*t;float b=s*(.10+t);k=max(k,cBox(abs(h.x-cLampK*.0-(cW0.x+cW0.y)*.5),.34,.46,.015+b)*smoothstep(1.,1.6,h.z)*.95);}
 return k;}
`;
const LIT=`{vec3 n=normalize(cN),V=normalize(cEye-cP);if(dot(n,V)<0.)n=-n;float far=length(cEye-cP),kd=cKind>=0.?cKind:floor(cM/10.+.02);float hot=step(1.5,max(vC3.r,max(vC3.g,vC3.b)));
 float ro=.42,F0=.040,metal=0.;if(kd>.5&&kd<1.5){ro=.16;F0=.62;metal=1.;}else if(kd>1.5&&kd<2.5){ro=.22;F0=.05;}else if(kd>2.5&&kd<3.5){ro=.30;F0=.045;}else if(kd>3.5&&kd<4.5){ro=.55;F0=.035;}else if(kd>5.5){ro=.95;F0=.004;}else if(kd>4.5){ro=.6;F0=.03;}
 #ifdef CFINE
 if(metal<.5&&far<2.2){float q=kd>1.5&&kd<2.5?.03:kd>2.5&&kd<3.5?.045:kd>3.5&&kd<4.5?.03:.055,f=kd>2.5&&kd<3.5?520.:420.;q*=1.-smoothstep(.7,2.2,far);vec3 a=cP*f;float o=cNo(a);n=normalize(n+q*(vec3(cNo(a+vec3(.9,0,0)),cNo(a+vec3(0,.9,0)),cNo(a+vec3(0,0,.9)))-o)*2.);}
 if(metal>.5){float s=cNo(cP*vec3(900.,900.,14.))-.5;ro+=s*.05;}
 float wear=cNo(cP*9.)*.6+cNo(cP*31.)*.4;ro+=(wear-.5)*(kd<.5||kd>3.5?.22:.10);
 #endif
 float cx=(cW0.x+cW0.y)*.5;vec3 c0=vec3(cx,(cW1.x+cW1.y)*.5+.05,(cW0.z+cW0.w)*.5);
 float E=cArea(cP,n,c0,vec3(0.,-.1,.99),2.1)*1.75+cArea(cP,n,vec3(cW1.z,.06,-.25),vec3(1.,0.,0.),.75)*1.05+cArea(cP,n,vec3(cW1.w,.06,-.25),vec3(-1.,0.,0.),.75)*1.05+(.16+.10*n.y)+max(0.,dot(n,normalize(vec3(cx,.5,2.4)-cP)))*.16;
 float back=smoothstep(.25,1.5,cP.z);E=mix(E*1.5,1.,back);
 float sunl=0.;if(cSunK>.01&&dot(n,cSun)>0.){float k=0.,g;vec3 r=cSun;if(r.z<-.02){float t=(mix(cW0.z,cW0.w,.6)-cP.z)/r.z;vec3 h=cP+r*t;float z=mix(cW0.z,cW0.w,clamp((h.y-cW1.x)/(cW1.y-cW1.x),0.,1.));t=(z-cP.z)/r.z;h=cP+r*t;g=.006+.010*t;if(t>0.)k=cBox(h.x,cW0.x,cW0.y,g)*cBox(h.y,cW1.x,cW1.y,g);}
  if(abs(r.x)>.02){float x=r.x>0.?cW1.w:cW1.z,t=(x-cP.x)/r.x;vec3 h=cP+r*t;g=.006+.010*t;if(t>0.)k=max(k,cBox(h.y,-.34,.40,g)*max(cBox(h.z,-.82,.20,g),cBox(fract(h.z*.72)/.72,.10,1.25,g)*step(.5,h.z)));}sunl=k*dot(n,cSun)*cSunK;}
 float nv=max(.02,dot(n,V)),F=F0+(max(1.-ro,F0)-F0)*pow(1.-nv,5.);vec3 R=reflect(-V,n);float see=cSee(cP+n*.004,R,ro*ro*2.2);vec3 tint=metal>.5?vC3/max(.25,max(vC3.r,max(vC3.g,vC3.b))):vec3(1.);
 vec3 al=outgoingLight*(1.-metal*.72);float hi=0.;if(sunl>0.){vec3 Hh=normalize(cSun+V);float a=ro*ro+.01,d=max(0.,dot(n,Hh));d=d*d*(a*a-1.)+1.;hi=min(9.,a*a/(3.14*d*d))*F*sunl*2.2;}
 vec3 col=al*E+al*sunl*cSunC*2.6+diffuse*tint*F*(see*1.9+.07+back*.10)+diffuse*cSunC*tint*hi;
 outgoingLight=mix(col,outgoingLight,hot);}
`;
// win: x from, x to, z at the sill, z at the top; then sill height, top height, left wall, right wall
export function cabLit(m,win,kind=-1){if(!m||m.userData.lit)return m;m.userData.lit=1;const W0=new T.Vector4(...win.slice(0,4)),W1=new T.Vector4(...win.slice(4));
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{cInv:cabU.inv,cEye:cabU.eye,cSun:cabU.sun,cSunK:cabU.sunK,cSunC:cabU.sunC,cLampK:cabU.lampK,cW0:{value:W0},cW1:{value:W1},cKind:{value:kind}});
    s.vertexShader='uniform mat4 cInv;varying vec3 cP,cN;varying float cM;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmat4 cT=cInv*modelMatrix;cP=(cT*vec4(transformed,1.)).xyz;cN=mat3(cT)*normal;cM=uv.x;').replace('void main() {',(m.map?'':'attribute vec2 uv;\n').replace('attribute vec2 uv;\n','')+'void main() {');
    s.fragmentShader=HEAD+s.fragmentShader.replace('#include <opaque_fragment>',(m.vertexColors?'vec3 vC3=vColor.rgb;\n':'vec3 vC3=diffuseColor.rgb/max(diffuse,vec3(.001));\n')+LIT+'#include <opaque_fragment>')};
  if(!PHONE)m.defines={...m.defines,CFINE:1};m.customProgramCacheKey=()=>'cab'+(m.vertexColors?1:0)+(m.map?1:0);return m}
// everything in the cab is measured from the cab itself, so where that is has to be known before its first piece is drawn
export function follow(G){const f=function(r,s,cam){cabU.inv.value.copy(G.matrixWorld).invert();cabU.eye.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(cabU.inv.value);G.getWorldQuaternion(Q).invert();if(world)cabU.sun.value.copy(D.copy(world).applyQuaternion(Q))};G.traverse(o=>{if(o.isMesh)o.onBeforeRender=f})}

// ---- the switches. A rocker is a paddle bent in the middle that tips over and stays there: off, its far half stands up; on, its near half does. The half that is
// pressed lies level with the plate. A knob turns its pointer, a push-button stays down while what it switches is on, and the rest spring back.
export const TILT=.31;const geo=new Map();
export function rocker(w=.042,h=.034,d=.060){const k=[w,h,d].join();if(geo.has(k))return geo.get(k);const b=.0024,s=new T.Shape(),v=h*.36,e=v+d/2*Math.tan(TILT),P=[[-.5,-.008],[.5,-.008],[.5,e-.0022],[.462,e-.0006],[.05,v+.0008],[-.05,v+.0008],[-.462,e-.0006],[-.5,e-.0022]].map(([z,y])=>[z*(d-2*b),y]);P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));
  const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1,curveSegments:1});g.translate(0,0,-(w-2*b)/2);g.rotateY(Math.PI/2);g.deleteAttribute('uv');geo.set(k,g);return g}
// a black pointer knob: put(geometry, height above the plate, colour, kind) for what stays still; returns the pointer, which turns
export function knob(put){put(new T.CylinderGeometry(.027,.029,.006,28),.003,[.05,.05,.052],0);put(new T.CylinderGeometry(.017,.019,.024,24),.016,[.018,.018,.019],2);const b=new T.BoxGeometry(.013,.020,.052);b.translate(0,.024,0);const l=new T.BoxGeometry(.003,.002,.024);l.translate(0,.0350,-.012);return[[b,[.020,.020,.021],2],[l,[.85,.85,.82],4]]}
const RX=new T.Matrix4(),ez=t=>t*t*(3-2*t);
// how far something is along its way: snaps over in a tenth of a second
export const along=(q,to,dt)=>{if(q.k==null){q.k=to;return true}if(q.k==to)return false;q.k=to>q.k?Math.min(to,q.k+dt/.09):Math.max(to,q.k-dt/.09);return true};
// everything on a trolley's desk that moves by itself. add(what for, how: rock | turn | push, where it stands, [[shape, colour, kind], ...])
export function bank(G,mat,Buf){const L=[],ID=new T.Matrix4(),seen=new Map(),pose={rock:k=>RX.makeRotationX(TILT*(1-2*k)),turn:k=>RX.makeRotationY(.7-1.4*k),push:(k,d)=>RX.makeTranslation(0,-d*k,0)},lay=q=>{q.m.matrix.multiplyMatrices(q.at,pose[q.how](ez(q.k??0),q.d));q.m.matrixWorldNeedsUpdate=true};
  return{add(id,how,at,parts,d=.005){const key=how=='rock'?parts[0][1].join():null;let g=key&&seen.get(key);if(!g){const b=new Buf();for(const[s,c,k]of parts)as(b,k,()=>b.add(s,ID,c));g=b.geometry();if(key)seen.set(key,g)}const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;G.add(m);/* the door switches rest in the middle: flicked up to open, down to close, and back by themselves */const mid=how=='rock'&&/^[LR]1?$/.test(id||''),q={id,how,at:at.clone(),d,m,mid,to:mid?.5:0,k:mid?.5:null};L.push(q);lay(q)},
    set(f){for(const q of L){const v=q.id?f(q.id):0;q.to=q.mid?.5+.5*Math.sign(v||0):q.id=='volume'?v||0:v?1:0}},step(dt){for(const q of L)if(along(q,q.to,dt))lay(q)}}}
// a square push-button: a cap with rolled edges, slightly hollow on top so a finger finds it
export function dish(w,h,d){const k='d'+[w,h,d];if(geo.has(k))return geo.get(k);const n=12,g=new T.BoxGeometry(w,h,d,n,1,n),P=g.attributes.position,b=Math.min(w,d)*.16;for(let i=0;i<P.count;i++){if(P.getY(i)<0)continue;const x=P.getX(i),z=P.getZ(i),e=Math.min(w/2-Math.abs(x),d/2-Math.abs(z)),roll=e<b?1-Math.sqrt(Math.max(0,1-(1-Math.max(0,e)/b)**2)):0,r=Math.hypot(x/w,z/d)*2;P.setY(i,h/2-roll*b*.55-Math.max(0,1-r*r)*h*.14)}g.computeVertexNormals();geo.set(k,g);return g}
// a round one, standing on y = -h/2
export function cap(r,h){const k='c'+[r,h];if(geo.has(k))return geo.get(k);const t=h/2,P=[[0,t-.10*r],[r*.35,t-.08*r],[r*.66,t-.02*r],[r*.82,t],[r*.93,t-.04*r],[r*.985,t-.14*r],[r,t-.28*r],[r,-t]].map(q=>new T.Vector2(...q)).reverse(),g=new T.LatheGeometry(P,40);geo.set(k,g);return g}
// a mushroom head on its stem
export function mushroom(r,h){const k='m'+[r,h];if(geo.has(k))return geo.get(k);const t=h/2,P=[[r*.60,-t],[r*.60,-t+h*.38],[r*.92,-t+h*.40],[r,-t+h*.50],[r*.99,-t+h*.66],[r*.90,-t+h*.82],[r*.66,-t+h*.94],[r*.32,t-.0004],[0,t]].map(q=>new T.Vector2(...q)),g=new T.LatheGeometry(P,44);geo.set(k,g);return g}
