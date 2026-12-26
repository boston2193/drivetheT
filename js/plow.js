import*as T from'three';import{Builder,M}from'./geo.js';
// Snow plows for snow mode: a dump truck full of salt, a curved blade that throws to the right, amber lights, a cleared lane behind it.
// Same way round as the road cars: the front is -x, the right-hand side is -z, the road is y = 0. Everything moving is shared by all of them.
const TH=.52,CS=Math.cos(TH),SN=Math.sin(TH),BX=-4.05;
export const PLOWCOL=[[.86,.40,.012],[.84,.22,.012],[.88,.50,.012]],PLOWLEN=2.1; // the blue of the paint carries the speed, see `puff`
let kit=null;
// a smooth skin over a grid of points; back = facing the other way
const hs=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const skin=(n,m,f,back)=>{const g=new T.BufferGeometry(),p=[],x=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)p.push(...f(i,j));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+1,c=a+m+2,d=a+m+1;back?x.push(a,c,b,a,d,c):x.push(a,b,c,a,c,d)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(x);g.computeVertexNormals();return g},ID=new T.Matrix4();
const face=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function make(){
  const P=new Builder(),K=new Builder(),G=new Builder(),L=new Builder(),A=new Builder(),B=new Builder(),W=new Builder(),S=new Builder(),wh=[1,1,1],bk=[.02,.02,.021],gy=[.16,.165,.17];
  // a side view pushed out to a width, with its edges rolled over
  const slab=(b,pts,w,z,col,r=.05)=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:w-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelOffset:-r,bevelSegments:4,curveSegments:8});b.add(g,M(0,0,z-w/2+r),col)};
  const arc=(x,y,r,a,c,n)=>Array.from({length:n+1},(_,i)=>{const t=a+(c-a)*i/n;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
  // frame, bonnet, cab
  K.box(7.0,.24,.86,M(.25,.72,0),bk);slab(P,[[-3.22,.78],[-3.26,1.32],[-3.14,1.52],[-2.0,1.74],[-1.96,.78]],1.62,0,wh,.09);
  slab(P,[[-2.05,.70],[-2.05,1.70],[-1.62,2.50],[-1.50,2.60],[-.52,2.62],[-.40,2.52],[-.40,.70]],2.16,0,wh,.08);
  {const q=(a,b,c,d)=>G.quad(a,b,c,d,[0,0,1,0,1,1,0,1]);// windscreen and side windows, a hair proud of the cab
    q([-2.045,1.77,-.92],[-2.045,1.77,.92],[-1.675,2.44,.90],[-1.675,2.44,-.90]);for(const s of[1,-1]){const z=s*1.086,V=[[-1.86,1.72,z],[-.74,1.72,z],[-.74,2.40,z],[-1.56,2.40,z]];s>0?q(...V):q(V[1],V[0],V[3],V[2]);K.box(.018,1.55,.012,M(-.66,1.55,z),bk);K.box(.018,.95,.012,M(-1.93,1.22,z),bk);K.box(.16,.03,.03,M(-.80,1.58,z),gy);
      K.add(new T.CylinderGeometry(.018,.018,.55,8),M(-2.02,2.0,s*1.24),bk);K.box(.07,.42,.22,M(-2.02,2.02,s*1.32),bk);K.box(.62,.07,.26,M(-1.2,.52,s*1.04),gy)}}
  for(let i=0;i<6;i++)K.box(.03,.05,1.02,M(-3.265,.90+i*.085,0),i%2?gy:bk);K.add(new T.CylinderGeometry(.065,.065,1.9,14),M(-.30,2.1,-.96),[.42,.43,.44]);
  // wheels: two in front, four pairs behind, under round guards
  const tyre=(x,z,w)=>{K.add(new T.CylinderGeometry(.51,.51,w,28),M(x,.51,z,0,Math.PI/2),[.018,.018,.019]);K.add(new T.CylinderGeometry(.29,.29,w+.012,20),M(x,.51,z,0,Math.PI/2),[.34,.34,.33]);K.add(new T.CylinderGeometry(.10,.12,w+.08,12),M(x,.51,z,0,Math.PI/2),gy)};
  for(const s of[1,-1]){tyre(-2.62,s*.98,.30);tyre(1.62,s*.90,.54);tyre(2.76,s*.90,.54);const g=[...arc(-2.62,.51,.68,2.9,.12,14),...arc(-2.62,.51,.60,.12,2.9,14)];slab(P,g,.40,s*.99,wh,.02);K.box(.03,.5,.56,M(3.42,.55,s*.90),bk)}
  // the dump body: ribbed sides, a sloping headboard, a heap of salt, the spreader and the back door
  {const x0=-.18,x1=3.62,y0=1.10,y1=2.18,w=1.18;for(const s of[1,-1]){slab(P,[[x0,y0],[x0-.06,y1+.18],[x0+.25,y1+.18],[x0+.45,y1],[x1,y1],[x1+.08,y0]],.09,s*w,wh,.03);for(let x=x0+.45;x<x1;x+=.62)P.box(.09,y1-y0,.07,M(x,(y0+y1)/2,s*(w+.06)),[.88,.88,.88]);P.add(new T.CylinderGeometry(.055,.055,x1-x0-.4,12),M((x0+x1)/2+.2,y1,s*(w+.02),0,0,Math.PI/2),wh)}
    P.box(.08,1.28,2.3,M(x0,(y0+y1)/2+.10,0),wh);P.box(3.8,.08,2.3,M((x0+x1)/2,y0,0),[.7,.7,.7]);P.box(.08,y1-y0-.04,2.26,M(x1+.03,(y0+y1)/2,0,0,0,.07),wh);slab(P,[[x0+.04,y1+.12],[x0-1.0,y1+.52],[x0-1.0,y1+.57],[x0+.10,y1+.24]],2.2,0,wh,.02);
    const n=14,m=8,hg=(i,j)=>{const u=i/n,v=j/m*2-1;return[x0+.08+(x1-x0-.12)*u,y1-.32+.52*Math.sin(u*Math.PI)**.7*(1-v*v)+.05*Math.sin(i*2.3+j*1.7),-v*(w-.06)]};W.add(skin(n,m,hg),ID,[.72,.74,.76]);
    K.box(.42,.36,1.5,M(x1+.26,.98,0),gy);K.add(new T.CylinderGeometry(.30,.30,.05,20),M(x1+.36,.50,0),gy);K.add(new T.CylinderGeometry(.05,.05,.4,10),M(x1+.36,.70,0),bk)}
  // the blade: one curl of steel, taller at the end it throws from, on a push frame with two rams
  const at=(t,f,y)=>[BX+t*1.58*SN-f*CS,y,-t*1.58*CS-f*SN],cv=(t,k)=>{const a=-1.28+2.42*k,h=1+.17*(t+1);return at(t,.42-.60*Math.cos(a),.63*h+.60*h*Math.sin(a))},N=16,J=10;
  for(const bk2 of[false,true]){P.add(skin(N,18,(i,j)=>cv(i/N*2-1,.10+.90*j/18),bk2),ID,wh);K.add(skin(N,2,(i,j)=>cv(i/N*2-1,.10*j/2),bk2),ID,[.10,.10,.10])}
  const rod=(b,a,c,r,col)=>{const p=new T.Vector3(...a),q=new T.Vector3(...c),d=q.clone().sub(p),l=d.length();b.add(new T.CylinderGeometry(r,r,l,12),new T.Matrix4().compose(p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),col)};
  for(const t of[-.95,-.5,0,.5,.95])for(let j=1;j<J;j++){const p=cv(t,j/J),q=cv(t,(j+1)/J),b=v=>[v[0]+.05*CS,v[1],v[2]+.05*SN];rod(K,b(p),b(q),.045,gy)}
  for(const s of[1,-1]){rod(K,[-3.0,.62,s*.42],at(-s*.55,-.22,.48),.075,bk);rod(K,[-3.2,.78,s*.55],at(-s*.62,-.20,.72),.05,[.5,.5,.5]);const m=at(s*.97,-.05,1.25+.2*s);rod(K,m,[m[0],m[1]+.75,m[2]],.018,[.85,.16,.01])}
  slab(K,[[-3.5,.55],[-3.5,1.12],[-3.28,1.30],[-3.20,.55]],.9,0,bk,.03);
  // lamps: raised plow lights, tail lights, two amber beacons and a bar at the back
  for(const s of[1,-1]){rod(K,[-3.05,1.45,s*.66],[-3.12,1.86,s*.72],.022,bk);K.box(.16,.20,.30,M(-3.10,1.94,s*.72),bk);L.box(.02,.14,.23,M(-3.19,1.94,s*.72),[5,4.7,4.0]);L.box(.02,.12,.12,M(3.80,1.02,s*1.0),[1.6,.03,.01])}
  const lamp=(b,x,y,z)=>{b.add(new T.CylinderGeometry(.095,.115,.17,14),M(x,y,z),wh);K.add(new T.CylinderGeometry(.13,.13,.04,14),M(x,y-.10,z),bk)};lamp(A,-.95,2.84,.72);lamp(B,-.95,2.84,-.72);A.box(.04,.10,.26,M(3.74,2.06,.86),wh);B.box(.04,.10,.26,M(3.74,2.06,-.86),wh);
  // what it leaves: the snow it is pushing, a ridge along its right-hand side (smooth, so nobody sees it slide)
  {const n=72,m=20,rl=(i,j)=>{const t=i/n*2-1,a=j/m*Math.PI,r=(.17+.30*(i/n))*Math.min(1,.35+6*Math.min(i/n,1-i/n))*(.78+.34*vn(i*.17,j*.30)+.22*vn(i*.47+9,j*.62)+.10*vn(i*1.1+30,j*1.2)),p=at(t*1.02,.42+Math.cos(a)*r*1.35,.02+Math.sin(a)*r*1.5);return p};W.add(skin(n,m,rl),ID,[.80,.83,.87]);
    const X=[-3.25,-2.9,-2,0,3,7,11,15],h=[.10,.42,.40,.36,.30,.22,.12,0],o=[[-.42,0],[-.26,.62],[-.05,1],[.14,.72],[.34,0]];W.add(skin(X.length-1,o.length-1,(a,b)=>[X[a],h[a]*o[b][1]+.01,-1.78-o[b][0]*(.5+h[a]*1.5)]),ID,[.78,.81,.85])}
  for(let x=-2.8;x<21;x+=2.2)S.quad([x,.03,1.28],[x+2.2,.03,1.28],[x+2.2,.03,-1.42],[x,.03,-1.42],[0,0,1,0,1,1,0,1].map((v,i)=>i%2?v:(x+2.8+v*2.2)/24.2));
  const sign=(t,w,h,m)=>[new T.PlaneGeometry(w,h).applyMatrix4(m),new T.MeshStandardMaterial({map:t,roughness:.6})];
  const tail=face(1024,340,g=>{g.fillStyle='#f6b400';g.fillRect(0,0,1024,340);g.lineWidth=16;g.strokeStyle='#121212';g.strokeRect(16,16,992,308);g.fillStyle='#121212';g.textAlign='center';g.font='900 112px Helvetica,Arial';g.fillText('KEEP BACK 100 FT',512,142,940);g.font='700 74px Helvetica,Arial';g.fillText('Still ahead of your trolley',512,262,940)}),door=face(512,256,g=>{g.fillStyle='#f4f3ee';g.fillRect(0,0,512,256);g.fillStyle='#10202c';g.textAlign='center';g.font='900 74px Helvetica,Arial';g.fillText('SNOW CREW',256,104,470);g.font='700 44px Helvetica,Arial';g.fillText('My name is Plow Revere',256,184,470)});
  const[tg,tm]=sign(tail,1.9,.63,M(3.765,1.60,0,Math.PI/2,0,0)),[d1,dm]=sign(door,.86,.43,M(-1.30,1.24,1.089)),[d2]=sign(door,.86,.43,M(-1.30,1.24,-1.089,Math.PI));
  const fade=face(256,32,g=>{const q=g.createLinearGradient(0,0,256,0);q.addColorStop(0,'#eee');q.addColorStop(.35,'#ddd');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,256,32);const e=g.createLinearGradient(0,0,0,32);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.12,'rgba(0,0,0,0)');e.addColorStop(.88,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=e;g.fillRect(0,0,256,32)});fade.colorSpace=T.NoColorSpace;
  // powder coming off the blade: little soft clouds that roll to the right and fall behind
  const n=46,pg=new T.BufferGeometry(),pp=[],pq=[],pr=[],ix=[];for(let i=0;i<n;i++){const t=-.6+1.65*Math.sqrt(i/n),p=at(t,.45,.35+.5*Math.random()),r=[Math.random(),Math.random(),Math.random(),Math.random()];for(const c of[[-1,-1],[1,-1],[1,1],[-1,1]]){pp.push(...p);pq.push(...c);pr.push(...r)}ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
  pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));pg.setAttribute('aQ',new T.Float32BufferAttribute(pq,2));pg.setAttribute('aR',new T.Float32BufferAttribute(pr,4));pg.setIndex(ix);
  const U={t:{value:0},air:{value:new T.Color(.6,.62,.65)}},puff=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute vec2 aQ;attribute vec4 aR;uniform float t;varying vec2 q;varying float a;
  void main(){float k=1.;
  #ifdef USE_INSTANCING_COLOR
  k=clamp((instanceColor.b-.01)/.02,0.,1.);
  #endif
  float g=fract(t*(.75+.5*aR.x)+aR.y);vec3 p=position+vec3(3.4*g,(.4+1.5*aR.z)*g*(1.6-1.7*g),-(.5+1.2*aR.w)*g);vec4 v=vec4(p,1.);
  #ifdef USE_INSTANCING
  v=instanceMatrix*v;
  #endif
  v=modelViewMatrix*v;v.xy+=aQ*(.16+.75*g)*(.6+.6*aR.w);q=aQ;a=k*.42*smoothstep(0.,.12,g)*(1.-g);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform vec3 air;varying vec2 q;varying float a;void main(){float d=1.-smoothstep(.15,1.,length(q));if(a*d<.004)discard;gl_FragColor=vec4(air,a*d);}`});
  const amb=()=>new T.MeshBasicMaterial({color:0xffffff}),mA=amb(),mB=amb(),std=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,...o});
  const parts=[{geo:P.geometry(),mat:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.5,clearcoatRoughness:.2,side:T.FrontSide}),tint:true},{geo:K.geometry(),mat:std()},{geo:G.geometry(),mat:new T.MeshStandardMaterial({color:0x0b0e11,roughness:.05,envMapIntensity:1.2})},{geo:W.geometry(),mat:std({roughness:.95,side:T.DoubleSide})},
    {geo:L.geometry(),mat:new T.MeshBasicMaterial({vertexColors:true}),cast:false},{geo:A.geometry(),mat:mA,cast:false},{geo:B.geometry(),mat:mB,cast:false},{geo:tg,mat:tm,cast:false},{geo:d1,mat:dm,cast:false},{geo:d2,mat:dm,cast:false},
    {geo:S.geometry(),mat:new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.85,envMapIntensity:.5,alphaMap:fade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),cast:false},{geo:pg,mat:puff,cast:false,tint:true}];
  return{parts,U,mA,mB}}
export const plowParts=()=>(kit??=make()).parts;
export const plowKind=max=>({r:9,max,lods:[{d:520,parts:plowParts()}]});
// once a frame: the beacons take turns, the powder rolls. air = the colour of the sky's haze
export function plowTick(dt,air){if(!kit)return;const u=kit.U;u.t.value=(u.t.value+dt)%1000;if(air)u.air.value.copy(air).multiplyScalar(1.05);const f=u.t.value*1.5%1;for(const[m,p]of[[kit.mA,0],[kit.mB,.5]]){const g=(f+p)%1,k=g<.16||g>.24&&g<.40?1:0;m.color.setRGB(.30+9*k,.09+3.0*k,.008+.12*k)}}
// turn some of the traffic into plows while it snows, and back. pick(i) says which
export function swapPlows(items,on,pick){items.forEach((q,i)=>{if(!pick(i))return;q.k0??=q.k;q.c0??=q.c;q.vt0??=q.vt;q.k=on?2:q.k0;q.c=on?PLOWCOL[i%PLOWCOL.length].slice():q.c0;q.vt=on?4.6+(i%5)*.25:q.vt0;q.pl=on?PLOWLEN:0})}
export const plowSpeed=q=>{if(q.pl)q.c[2]=.01+.02*Math.min(1,q.v/3.5)};
