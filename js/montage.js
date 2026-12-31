import*as T from'three';
import{Builder,M,rng}from'./geo.js';
import{buildWater,buildTrees,GROUND}from'./city.js';
import{makeLegacy}from'./fleets.js';
import{Motes}from'./fx.js';
import{stormWater}from'./rain.js';
import{PHONE,lean}from'./phone.js';
import{SPUD}from'./fade.js';
// The opening: a few shots, one after the other, behind the menu. The Longfellow, a station, and the Orange Line on the bridge over the Mystic
// before Wellington, where a 1200 does what a 1200 did there in July 2022. Everyone got off that one all right.
const X0=-206,Z0=-4116,WL=2.62,DECK=11.4,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=t=>{t=cl(t);return t*t*(3-2*t)};
// s = metres north from the middle of the river, l = to the right (east), h = above the rails
const at=(s,l=0,h=0)=>[X0+l,DECK+h,Z0-s],line={point:at};
const V0=10.5,A0=1.7,BURST=4.6,TOP=V0/A0,run=t=>t<BURST?V0*t:V0*BURST+(u=>V0*u-.5*A0*u*u)(Math.min(t-BURST,TOP));

const VS=`attribute vec4 aS;uniform float uT,uN;uniform vec2 uCar;varying vec2 vU;varying vec4 vK;
float hh(float n){return fract(sin(n)*43758.5453);}
void main(){vU=position.xy;
#ifdef SMOKE
 float life=9.+4.*aS.w;
#else
 float life=.55+.65*aS.w;
#endif
 float q=uT/life+aS.z,k=floor(q),a=fract(q),born=uT-a*life,r1=hh(k*7.1+aS.x*91.),r2=hh(k*3.7+aS.y*57.),r3=hh(k*5.3+aS.w*33.);
 // where the car was when this puff left it
 float tb=min(max(born,0.),${TOP.toFixed(4)}),x=uCar.x+${V0.toFixed(2)}*tb-.5*${A0.toFixed(2)}*tb*tb,grow=smoothstep(0.,1.4,born)*uN,e=(r1+r2-1.)*mix(3.,11.,grow);
 bool roof=r3>.62;vec3 p=vec3(roof?(r2-.5)*2.2:-1.72-.25*r2,roof?3.5:.7+1.6*r3*r1,-(x+e));
#ifdef SMOKE
 float t=a*life;p.y=max(p.y,2.6);p+=vec3(1.1*t+.10*t*t,7.4*(1.-exp(-t*.42))/.42*.62,-(.55*t+.05*t*t));p.xz+=(vec2(r1,r2)-.5)*t*.75;float s=(1.5+t*1.5)*(.65+.7*r3);vK=vec4(a,r1,exp(-t*1.9),born<0.?0.:grow*smoothstep(0.,.05,a)*(1.-a)*(1.-a));
#else
 float t=a*life;p+=vec3((roof?.6:-.25)*t,(3.6+2.6*r1)*t,-.5*t);float s=(1.25+1.9*r2*r2)*(.6+.7*a)*(1.-.30*a)*(.35+.85*grow);vK=vec4(a,r1+aS.x*7.,uT,born<0.?0.:min(1.,.35+grow));
#endif
 vec4 m=viewMatrix*vec4(p+vec3(${X0.toFixed(1)},${DECK.toFixed(2)},${Z0.toFixed(1)}),1.);
#ifdef SMOKE
 float an=r2*6.28+a*(r1-.5)*1.6;m.xy+=mat2(cos(an),-sin(an),sin(an),cos(an))*position.xy*s;
#else
 m.xy+=vec2(position.x*s*1.05,(position.y+.62)*s*1.25);
#endif
 gl_Position=vK.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m;}`;
const NO=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float f2(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.29+n2(p*4.3+9.)*.16;}`;
const FIRE=`varying vec2 vU;varying vec4 vK;${NO}
void main(){float y=vU.y*.5+.5,n=f2(vec2(vU.x*1.9+vK.y*9.,vU.y*1.3-vK.z*2.9+vK.y*5.)),m=f2(vec2(vU.x*3.7-vK.y*7.,vU.y*2.2-vK.z*4.3)),w=mix(.86,.22,pow(y,1.1));float x=abs(vU.x+(n-.5)*1.7*y+(m-.5)*.35)/w;
 float d=(1.-smoothstep(.0,1.,x))*smoothstep(0.,.34,y)*(1.-smoothstep(.30,.95,y+(n-.5)*1.1))*smoothstep(.22,.60,m*.7+n*.55);d*=smoothstep(.0,.12,vK.x)*(1.-smoothstep(.5,1.,vK.x));float heat=d*(1.25-.7*y);
 vec3 c=mix(vec3(1.5,.13,.008),vec3(2.9,.62,.04),smoothstep(.05,.5,heat));c=mix(c,vec3(3.6,1.7,.30),smoothstep(.5,1.05,heat));gl_FragColor=vec4(c*d*vK.w,1.);}`;
const SMOKE=`varying vec2 vU;varying vec4 vK;uniform vec3 uL;${NO}
void main(){float r=length(vU),n=f2(vU*1.7+vK.y*19.),d=smoothstep(1.,.30,r+(n-.5)*1.25)*smoothstep(.16,.62,f2(vU*2.6-vK.y*31.+vK.x*1.2)+.18*(1.-r));if(d<.01)discard;float lit=.55+.45*vU.y+.5*(n-.5);
 vec3 c=mix(vec3(.020,.019,.020),vec3(.17,.162,.155)*uL,smoothstep(.0,.6,vK.x))*(.35+1.35*lit);c+=vec3(2.6,.62,.07)*vK.z*n*n*1.5;gl_FragColor=vec4(c,min(.74,d*vK.w*1.25));}`;
const puffs=(n,smoke,U)=>{const q=new T.InstancedBufferGeometry(),r=rng(smoke?5:9),a=new Float32Array(n*4);q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);for(let i=0;i<n*4;i++)a[i]=i%4==2?((i>>2)+r()*.6)/n:r();q.setAttribute('aS',new T.InstancedBufferAttribute(a,4));q.instanceCount=n;
  const m=new T.Mesh(q,new T.ShaderMaterial({defines:smoke?{SMOKE:1}:{},uniforms:U,vertexShader:VS,fragmentShader:smoke?SMOKE:FIRE,transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=smoke?7:8;return m};
const glow=()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.25,'#8c8c8c');q.addColorStop(.6,'#262626');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};

function bridge(mats){
  const G=new T.Group(),c=new Builder(),g=new Builder(),b=new Builder(),st=new Builder(),wd=new Builder(),ir=new Builder(),L=430,N=[X0,0,Z0],box=(B,s,l,y,len,w,h,col)=>B.box(w,h,len,M(X0+l,y,Z0-s),col);
  // two tracks for the Orange Line, a third beside them for the express service that never came
  const TAN=[2.3,1.62,1.15];for(const l of[-3.6,1.2,6.4,11.2])for(let s=-L/2;s<L/2;s+=33)box(g,s+16.5,l,DECK-2.35,32.85,.42,2.1,TAN);
  for(const l of[-3.83,11.43])for(let s=-L/2+1.6;s<L/2;s+=3.3)box(g,s,l,DECK-2.35,.10,.10,2.0,[2.0,1.4,1.0]);for(const l of[-3.6,11.2])for(const y of[-1.32,-3.40])box(g,0,l,DECK+y,L,.72,.08,TAN);
  box(c,0,3.8,DECK-1.02,L,17.2,.56,[.92,.88,.80]);for(const l of[-4.72,12.3]){box(c,0,l,DECK-.55,L,.24,.86,[1,.96,.88]);for(const h of[.42,.82])box(ir,0,l,DECK+h,L,.05,.05,[1.6,1.6,1.6]);for(let s=-L/2;s<=L/2;s+=2.75)box(ir,s,l,DECK+.40,.06,.06,.95,[1.6,1.6,1.6])}
  box(b,0,3.8,DECK-.62,L,16.6,.28);
  for(const l of[0,4.5,9])for(const r of[-.75,.75]){box(st,0,l+r,DECK-.07,L,.07,.14,[.8,.62,.5])}for(const l of[0,4.5,9])for(let s=-L/2;s<L/2;s+=PHONE?1.3:.65)box(wd,s,l,DECK-.24,.24,2.6,.18);
  for(const l of[1.55,2.95])box(wd,0,l,DECK+.13,L,.28,.05,[1.5,1.35,1.1]);
  for(let s=-L/2;s<=L/2+1;s+=33){box(c,s,3.8,DECK-4.0,2.0,18.2,1.25,[.95,.90,.80]);for(const l of[-1.3,8.9]){box(c,s,l,(DECK-4.6+0)/2,1.9,3.1,DECK-4.6,[.86,.80,.70]);box(c,s,l,WL+.05,3.0,4.3,1.1,[.62,.55,.45])}}
  // the abutments and the banks the line runs away on
  for(const e of[-1,1])box(c,e*(L/2+60),3.8,DECK/2-.4,120,18.6,DECK-.8,[.8,.76,.68]);
  G.add(c.mesh(mats.concrete),g.mesh(mats.paint),b.mesh(mats.ballast,false),st.mesh(mats.steel,false),wd.mesh(mats.wood,false),ir.mesh(mats.iron));return G}
function boats(){const b=new Builder(),d=new Builder(),r=rng(31),G=new T.Group(),W=[.92,.93,.93],K=[.03,.04,.05];
  const boat=(x,z,ry,L)=>{const m=M(x,WL,z,ry),q=(w,h,l,X,Y,Z,c,rx=0)=>b.box(w,h,l,m.clone().multiply(M(X,Y,Z,0,rx)),c),w=L*.32;q(w,1.0,L*.62,0,.5,L*.16,W);for(let i=0;i<6;i++){const k=1-i/6.2;q(w*Math.sqrt(k),.98,L*.066,0,.5+.03*i,-L*.15-i*L*.063,W)}q(w+.03,.09,L*.62,0,.86,L*.16,[.05,.12,.30]);
    q(w*.80,.85,L*.36,0,1.4,L*.10,W);q(w*.82,.34,L*.30,0,1.55,L*.09,K);q(w*.74,.10,L*.42,0,1.88,L*.10,W);if(L>10){q(w*.6,.6,L*.18,0,2.2,L*.12,W);q(w*.62,.26,L*.12,0,2.32,L*.08,K);q(w*.62,.07,L*.24,0,3.3,L*.12,W);for(const g of[-1,1])q(.06,.9,.06,g*w*.27,2.9,L*.2,W)}q(.05,1.7,.05,0,2.9,L*.16,W)};
  for(const[x0,z0,n]of[[-62,96,7],[-96,118,7],[30,122,6],[64,96,5]]){const x=X0+x0,z=Z0+z0;d.box(n*6.2,.35,2.2,M(x,WL+.18,z),[.5,.42,.33]);for(let i=0;i<n;i++)boat(x-n*3.1+3+i*6.1,z-(i%2?5.6:-5.6),(i%2?0:Math.PI)+(r()-.5)*.06,8+r()*6)}
  G.add(b.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.35})),d.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.9})));return G}

export class Montage{
  constructor({scene,mats,U,cap,fade,hide}){Object.assign(this,{cap,fade,hide});this.t=0;this.i=0;this.T=0;this.V=[0,1].map(()=>{const v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.className='clip';v.style.display='none';document.getElementById('c').after(v);return v});this.on=false;this.still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const G=this.group=new T.Group(),r=rng(77);G.visible=false;scene.add(G);
    // the river widens toward the marina; the banks wander
    const P=[],bank=(x,k)=>k*(150+16*Math.sin(x*.013+k)+9*Math.sin(x*.041+2*k)+(k>0?46*Math.exp(-(((x+40)/170)**2)):0));for(let x=-900;x<=900;x+=30)P.push(X0+x,Z0+bank(x,-1));for(let x=900;x>=-900;x-=30)P.push(X0+x,Z0+bank(x,1));
    const w=this.water=buildWater({river:P},U,PHONE?256:512);w.position.y=WL;stormWater(w);{const draw=w.onBeforeRender;let n=0;w.onBeforeRender=function(...a){if(n++%2)return;const h=hide().filter(o=>o&&o.visible);for(const o of h)o.visible=false;draw.apply(this,a);for(const o of h)o.visible=true}}
    G.add(w,this.br=bridge(mats),boats());
    const L=[];for(let i=0;i<(PHONE?210:420);i++){const k=r()<.42?-1:1,x=-430+r()*860,o=5+r()*r()*75;if(Math.abs(x-4)<17)continue;L.push([X0+x,Z0+bank(x,k)+k*o,.75+r()*.75])}this.trees=buildTrees(L);G.add(this.trees);
    const t=this.train=makeLegacy(line,{series:1200,dest:'OAK GROVE',cars:6,first:1246,seed:12});G.add(t.group);
    const u=this.u={uT:{value:0},uN:{value:1},uCar:{value:new T.Vector2()},uL:{value:new T.Color(1,1,1)}};
    G.add(this.smoke=puffs(PHONE?90:170,true,u),this.fire=puffs(PHONE?90:170,false,u));this.spark=new Motes(G,'spark',PHONE?200:420,{});
    // fire inside the car, seen through its windows; soot creeping up its side; the light it throws around
    const car=this.car=t.cars[1],inside=new T.Mesh(new T.PlaneGeometry(17.5,1.7),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vU;uniform float uT,uN;${NO}
      void main(){float n=f2(vec2(vU.x*13.,vU.y*2.4-uT*1.9)),k=smoothstep(.2,2.6,uT)*uN*smoothstep(.62,.12,abs(vU.x-.5));float a=smoothstep(.62-.5*k,.9-.4*k,n+.35*(1.-vU.y));gl_FragColor=vec4(mix(vec3(1.6,.22,.02),vec3(6.5,2.6,.45),a*n)*(.3+a),a*k);}`}));
    const sc=document.createElement('canvas');sc.width=512;sc.height=128;{const g=sc.getContext('2d');for(let i=0;i<150;i++){const x=256+(r()+r()+r()-1.5)*270,y=r()*128,R=12+r()*40,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(10,8,7,.34)');q.addColorStop(1,'rgba(10,8,7,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}g.globalCompositeOperation='destination-in';const q=g.createLinearGradient(0,0,512,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.25,'#000');q.addColorStop(.75,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,512,128)}
    const st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;this.soot=new T.Mesh(new T.PlaneGeometry(17,2.25),new T.MeshStandardMaterial({map:st,transparent:true,roughness:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
    // car 1 is turned round, and the camera stands on its left: that side is the same whichever way it faces, because these hang on the car and not on its body
    inside.position.set(-1.02,2.45,0);this.soot.position.set(-1.585,2.0,0);for(const m of[inside,this.soot]){m.rotation.y=-Math.PI/2;car.add(m)}inside.renderOrder=3;this.soot.renderOrder=3;this.inside=inside;
    const gt=glow(),gm=(o)=>new T.MeshBasicMaterial({map:gt,color:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,...o});this.halo=new T.Sprite(new T.SpriteMaterial({map:gt,color:0,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false/* or the fog would colour its empty corners */}));this.halo.scale.set(34,24,1);this.halo.renderOrder=6;
    this.wash=new T.Mesh(new T.PlaneGeometry(34,5.2),gm({polygonOffset:true,polygonOffsetFactor:-4}));this.wash.rotation.y=-Math.PI/2;G.add(this.halo,this.wash);
    lean(G)}
  // shots: [seconds, what the camera does]. The menu is on the left, so on a wide screen the subject stands to the right of the middle
  // 'clip' = filmed from this game beforehand (tools/introfilm.js): the other lines, night and snow would each need a world of their own. One that has not arrived in time is left out this round
  get list(){const v=n=>({d:7.45,k:'clip',src:'clips/intro-'+n+'.mp4'});return this.L??=[{d:9,k:'long'},v('street'),{d:this.still?1e9:16.5,k:'orange'},v('night'),{d:8,k:'under'},v('rain'),{d:8.5,k:'near'},v('bridge'),v('snow'),v('woods')]}
  get clip(){return this.on&&this.k=='clip'}
  film(i){return this.V[this.list.slice(0,i).filter(q=>q.k=='clip').length%2]}
  fetch(){if(this.still||this.dull||SPUD.on||navigator.connection?.saveData)return;for(let n=1;n<=2;n++){const i=(this.i+n)%this.list.length,q=this.list[i];if(q.k!='clip')continue;const v=this.film(i);if(v.src_==q.src)return;if(this.clip&&v==this.film(this.i))return;v.src_=q.src;v.src=q.src;v.load();return}}
  next(){const L=this.list;do{this.i=(this.i+1)%L.length}while(L[this.i].k=='clip'&&!(!SPUD.on&&!this.dull&&this.film(this.i).src_==L[this.i].src&&this.film(this.i).readyState>=3));this.show()}
  show(){for(const v of this.V)if(!this.clip||v!=this.film(this.i)){v.style.display='none';if(!v.paused)v.pause()}if(this.clip){const v=this.film(this.i);v.currentTime=0;v.style.display='block';v.play().catch(()=>{/* some phones play nothing by themselves while saving power */if(this.clip&&v.paused&&v.style.display=='block'){this.dull=true;this.t=1e3}})}}
  get k(){return this.on?this.list[this.i].k:''}get deep(){return this.k=='under'}
  warm(k){this.on=true;this.i=this.list.findIndex(q=>q.k==k);this.t=k=='orange'?BURST+3:1}
  stop(){if(!this.on)return;this.on=false;for(const v of this.V){v.style.display='none';if(v.src_){v.src_='';v.pause();v.removeAttribute('src');v.load()}}this.group.visible=false;this.cap.className='';this.fade.classList.remove('on')}
  // call it before the picture is drawn while the menu is up
  step(dt){this.T+=dt;if(!this.on){this.on=true;this.i=this.t=0;this.spark.live=0}if(this.still)return;const q=this.list[this.i];this.t+=dt;if(this.t>.8)this.fetch();if(this.t>q.d-.34)this.fade.classList.add('on');if(this.t>q.d){this.next();this.t=0;this.burst=false;setTimeout(()=>this.on&&this.fade.classList.remove('on'),130)}
    const o=this.k=='orange';this.group.visible=o;const u=this.t-BURST;this.cap.className=o&&u>1.5&&this.t<q.d-.3?u>3.7?'on two':'on':'';if(o)this.orange(dt)}
  orange(dt){const t=this.t,u=t-BURST,s=-66+run(t),f=cl(u/.25);this.train.place(s,undefined,1);const cs=at(s-32.35),c=-66+V0*BURST-32.35;
    this.u.uT.value=Math.max(0,u);this.u.uCar.value.set(c,0);this.fire.visible=this.smoke.visible=this.inside.visible=u>0;const j=.82+.18*Math.sin(t*23)*Math.sin(t*13.7+1)+.1*Math.sin(t*41),fl=u>0?1+2.6*Math.exp(-u*5):0,p=this.u.uN;p.value=u>0?.55+.45*ez(u/3)+.5*Math.exp(-u*3):0;
    this.soot.material.opacity=ez(u/7);this.halo.material.color.setRGB(1.5*fl*j,.42*fl*j,.05*fl*j).multiplyScalar(.55);this.halo.position.set(cs[0]-2,cs[1]+2.2,cs[2]);this.wash.material.color.setRGB(1.25*fl*j,.34*fl*j,.04*fl*j).multiplyScalar(.7);this.wash.position.set(X0-4.86,DECK-1.9,cs[2]);
    // the bang, then a steady rain of sparks into the river
    if(u>0&&dt){const n=this.burst?dt*46:PHONE?90:210;this.burst=true;for(let i=0;i<n;i++){const b=n>40,a=Math.random()*6.28,w=b?2+Math.random()*9:.6+Math.random()*1.6;if(!b&&Math.random()>n%1&&i>=Math.floor(n))continue;this.spark.one([cs[0]-1.7,cs[1]+.7+Math.random()*1.4,cs[2]+(Math.random()-.5)*(b?8:13)],[-Math.abs(Math.cos(a))*w-.4,(b?3+Math.random()*8:Math.random()*2.4),Math.sin(a)*w],b?.9+Math.random()*1.3:1.2+Math.random()*.9,b?.05:.035,.05,1)}}this.spark.step(dt)}
  // where the camera stands for this shot; false = the ordinary view of the Longfellow
  camera(cam,env,{track,spotAt}){const k=this.k,t=this.t,W=innerWidth,side=W>900?1:0,mid=side?700/W:0/* the middle of what the menu leaves free, -1..1 */,aim=(p,q,fov)=>{cam.fov=fov;cam.position.set(...p);cam.lookAt(...q);cam.rotateY(Math.atan(mid*Math.tan(fov*Math.PI/360)*cam.aspect))};
    if(k=='orange'){cam.near=1;const e=ez(t/16),b=ez((t-BURST)/2.5);aim([X0-92+e*14,WL+5.2+e*2.6,Z0-74+e*8],[X0,DECK+1.6+b*3.2,Z0+20-b*2],side?27:32);env.focus(X0,DECK,Z0+10,110);return true}
    if(k=='near'){cam.near=.5;const s=8462,p=track.point(s,17-t*.25,1.3+t*.12),q=track.point(s-46+t*3.4,-1,2.0);aim(p,q,side?38:46);env.focus(q[0],q[1],q[2],95);return true}
    if(k=='under'){cam.near=.05;const S=this.spot??=spotAt(9330),q=track.point(this.s-6,0,1.9),l=track.point(S.s-60,0,1.7),e=cl((this.s-(S.s-64))/40);aim(S.p,q.map((v,i)=>l[i]+(v-l[i])*e),side?46:54);env.focus(...q,60);return true}
    return false}
  // where the Red Line train is in each shot
  place(T0){const k=this.k,t=this.t;return this.s=k=='near'?8392+t*11:k=='under'?9262+Math.min(60,t*12.5-.42*t*t):null}
}
