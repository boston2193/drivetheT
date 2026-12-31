// The commuter rail beside the Southwest Corridor and the Turnpike: whole trains on the real tracks (tools/build_orange.py has them from OpenStreetMap), and tunnels that
// go on behind their mouths, so a train drives out of the dark and back into it. Purple engine at the outer end, silver double-deckers, a coach with a cab at the Boston end.
// Shapes and colours after photos, nothing copied from them. The windows are as dark as the real ones: nobody has ever seen in.
import*as T from'three';import{Builder,M,loft}from'../geo.js';import{ctex,cv}from'../train.js';import{SPUD}from'../fade.js';
import{OUT0,OUT1,OUT2,END}from'./otrack.js';
const lerpT=(P,i)=>s=>{if(s<=P[0][0]){const k=(P[1][i]-P[0][i])/(P[1][0]-P[0][0]);return P[0][i]+k*Math.max(-95,s-P[0][0])}for(let n=1;n<P.length;n++)if(s<=P[n][0]){const a=P[n-1],b=P[n];return a[i]+(b[i]-a[i])*(s-a[0])/(b[0]-a[0])}const a=P[P.length-2],b=P[P.length-1];return b[i]+(b[i]-a[i])/(b[0]-a[0])*Math.min(110,s-b[0])};
const SW_OUT=[[9270,-17.15],[9290,-17.79],[9327,-17.89],[9365,-18.19],[9403,-17.53],[9441,-15.53],[9478,-12.67],[9515,-10.69],[9552,-9.53],[9577,-9.59],[9623,-9.41],[9670,-9.62],[9718,-9.94],[9756,-9.79],[9798,-9.87],[9834,-11.62],[9847,-12.31],[9868,-13.42],[9909,-15.16],[9950,-16.9],[9964,-17.48]],
  SW_IN=[[9263,-20.5],[9290,-21.62],[9327,-21.65],[9364,-21.89],[9402,-21.2],[9440,-19.19],[9477,-16.27],[9513,-14.19],[9550,-12.98],[9587,-13.02],[9623,-13.66],[9669,-15.03],[9707,-15.97],[9746,-17.03],[9773,-17.78],[9810,-19.46],[9846,-21.74],[9868,-22.94],[9908,-25.17],[9949,-27.39],[9963,-28.13]],
  PK_OUT=[[7803,9.72],[7816,9.73],[7829,9.9],[7847,9.52],[7890,9.61],[7926,9.64],[7963,9.73],[8002,9.86],[8040,10.04],[8079,10.35],[8118,10.54]],PK_IN=[[7803,5.24],[7816,5.25],[7829,5.42],[7847,5.04],[7891,5.74],[7905,6],[7941,5.98],[7977,6.03],[8001,6.07],[8040,6.15],[8078,6.34],[8117,6.4]];
export const swOut=lerpT(SW_OUT,1),swIn=lerpT(SW_IN,1),pkOut=lerpT(PK_OUT,1),pkIn=lerpT(PK_IN,1);
// the line goes on past the end of the old data by itself (js/orange/otrack.js)
export const beyond=track=>({frame:s=>track.frame(s)});
const J=9964,FH=14820/* the far end of the railway beside Forest Hills */;
// ---- the dark: every surface in a tunnel, and every train, loses its light the further in it is
const MOUTHS=[],uP={value:Array.from({length:6},()=>new T.Vector4())},uL={value:Array.from({length:6},()=>new T.Vector2())}/* how long and half how wide each is */;
const dark=(m,floor=.02)=>{const old=m.onBeforeCompile;m.onBeforeCompile=function(s,r){old.call(this,s,r);s.uniforms.uMouth=uP;s.uniforms.uSize=uL;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vMo;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvMo=(modelMatrix*q).xz;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMo;uniform vec4 uMouth[6];uniform vec2 uSize[6];').replace('#include <opaque_fragment>',`{float k=0.;for(int i=0;i<6;i++){vec4 p=uMouth[i];vec2 d=vMo-p.xy;float a=dot(d,p.zw),b=abs(dot(d,vec2(-p.w,p.z)));if(b<uSize[i].y&&a<uSize[i].x)k=max(k,smoothstep(-2.,46.,a));}outgoingLight*=mix(1.,${floor.toFixed(3)},k);}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'mouth'+floor;return m};
// ---- the tunnels. dir: which way it goes in; l0,l1: its walls (from u metres in); tracks: where rails run in it
export function bores(track,mats,G){const ext=beyond(track),con=new Builder(),bal=new Builder(),met=new Builder(),wood=new Builder(),lit=new Builder(),end=new Builder(),pit=new Builder();
  const at=(s,l,y,m)=>{const f=ext.frame(s),e=new T.Matrix4().set(f.rx,0,-f.tx,f.x+f.rx*l,0,1,0,f.y+y,f.rz,0,-f.tz,f.z+f.rz*l,0,0,0,1);return m?e.multiply(m):e};
  const add=(s0,dir,len,l0,l1,h,tracks)=>{const f=ext.frame(s0),mid=(l0(0)+l1(0))/2;uP.value[MOUTHS.length].set(f.x+f.rx*mid,f.z+f.rz*mid,f.tx*dir,f.tz*dir);uL.value[MOUTHS.length].set(len+30,(l1(0)-l0(0))/2+1.5);MOUTHS.push(s0);const a=dir>0?s0:s0-len,z=dir>0?s0+len:s0,U=s=>Math.abs(s-s0),L=s=>l0(U(s)),R=s=>l1(U(s));
    // pools of light under the lamps, damp streaks between them
    const pool=s=>{const q=((U(s)+7)%14)-7;return .55+.5*Math.sin(s*.9+Math.sin(s*.23)*2)*.4+(U(s)>9?7*Math.exp(-q*q/7):0)};
    loft(con,ext,s=>[[R(s),-.62],[R(s),1.4],[R(s),h-.6],[R(s)-.5,h],[(L(s)+R(s))/2,h],[L(s)+.5,h],[L(s),h-.6],[L(s),1.4],[L(s),-.62]],a,z,1.75,{uv:.2,col:[.66,.62,.55],tint:(s,l,y)=>pool(s)*(y<0?.45:y>h-.2?.55:1)});
    loft(bal,ext,s=>[[L(s),-.40],[R(s),-.40]],a,z,3.5,{uv:.45,col:[.55,.52,.48],tint:s=>.35+.35*pool(s)});
    for(let u=3;u<len;u+=6){const s=s0+dir*u,w=R(s)-L(s);con.box(w,.42,.5,at(s,(L(s)+R(s))/2,h-.2),[.5,.47,.42]);for(const x of[L(s)+.14,R(s)-.14])con.box(.3,h,.5,at(s,x,h/2-.4),[.5,.47,.42])}
    for(const[g,x]of[[1,s=>L(s)+.12],[-1,s=>R(s)-.12]])for(const y of[1.5,1.72,2.9])for(let s=a;s<z;s+=6)met.box(.07,.07,6.02,at(s+3,x(s+3)+g*.06,y),[.35,.33,.30]);
    for(let u=14;u<len;u+=14)for(const[g,x]of[[1,L],[-1,R]]){const s=s0+dir*u;met.box(.16,.2,1.3,at(s,x(s)+g*.12,3.55),[.3,.3,.3]);const k=Math.max(.25,1-u/len*.8);lit.box(.10,.09,1.15,at(s,x(s)+g*.25,3.52),[2.6*k,2.3*k,1.7*k])}
    for(const t of tracks)for(let s=a+(dir>0?0:.4);s<z;s+=3){const e=Math.min(3,z-s),A=ext.frame(s),l=t(s),l2=t(s+e),yaw=-Math.atan2(l2-l,e),m=M(0,0,0,yaw);for(const q of[-.7525,.7525]){met.box(.13,.03,e+.05,at(s+e/2,(l+l2)/2+q,-.15,m),[.30,.20,.14]);met.box(.06,.13,e+.05,at(s+e/2,(l+l2)/2+q,-.075,m),[.34,.26,.20]);met.box(.065,.014,e+.05,at(s+e/2,(l+l2)/2+q,-.006,m),[2.2,2.2,2.2])}for(let i=0;i<4;i++)wood.box(2.55,.2,.24,at(s+.35+i*.74,l+(l2-l)*i/4,-.28,m),[.7,.62,.55])}
    const e=dir>0?z-.1:a+.1;end.box(R(e)-L(e)+1,h+1.4,.1,at(e,(L(e)+R(e))/2,h/2-.3),[.004,.004,.004])};
  const K=(m,o={})=>{const c=m.clone();Object.assign(c,{side:T.DoubleSide,vertexColors:true,...o});return dark(c)};
  const done=()=>G.add(con.mesh(K(mats.concrete),false),bal.mesh(K(mats.ballast,{side:T.FrontSide}),false),met.mesh(K(mats.iron,{color:new T.Color(0xffffff),roughness:.5}),false),wood.mesh(K(mats.wood,{side:T.FrontSide}),false),lit.mesh(new T.MeshBasicMaterial({vertexColors:true}),false,false),end.mesh(new T.MeshBasicMaterial({vertexColors:true}),false,false));
  return{add,done}}
// ---- the cars. They look toward -z; heights from the top of the rail
const PUR=[.25,.014,.125],YEL=[.86,.55,.02],SIL=[.40,.41,.42],SIL2=[.33,.34,.35],GR=[.30,.31,.32],BLK=[.018,.018,.02];
const sheets=()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  const tee=x=>{g.fillStyle='#141414';g.beginPath();g.arc(x,128,124,0,7);g.fill();g.fillStyle='#f4f4f2';g.beginPath();g.arc(x,128,112,0,7);g.fill();g.fillStyle='#141414';g.fillRect(x-68,66,136,34);g.fillRect(x-17,66,34,132)};tee(128);g.fillStyle='#e8b413';g.font='700 118px Helvetica,Arial';g.fillText('2031',400,130);g.fillStyle='#f2f2ee';g.font='700 92px Helvetica,Arial';g.fillText('1722',680,70);g.fillText('MBTA',680,190);g.fillStyle='#1c1c1c';g.font='700 92px Helvetica,Arial';g.fillText('728',900,70);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const UV={tee:[0,0,.25,1],num:[.26,.1,.52,.9],cab:[.53,.5,.8,1],mbta:[.53,0,.8,.5],car:[.8,.5,.96,1]};
const kit=()=>({st:new Builder(),pa:new Builder(),gl:new Builder(),un:new Builder(),de:new Builder()});
// a flat plate standing on a side: e = +1 right, -1 left
const plate=(b,e,x,z,y,w,h,c)=>{const n=[e*x,y-h/2,z-e*w/2*-1],P=(u,v)=>[e*x,y+v*h/2,z-e*u*w/2];b.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),[0,0,1,0,1,1,0,1],c);void n};
const deco=(b,e,x,z,y,w,h,k)=>{const[a,c,d,f]=UV[k],P=(u,v)=>[e*x,y+v*h/2,z-e*u*w/2];b.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),[a,c,d,c,d,f,a,f])};
// the side wall as a long strip that follows a profile [[x,y,colour?],...] from the bottom up, on both sides
const skin=(b,prof,z0,z1,col)=>{for(const e of[1,-1])for(let i=0;i<prof.length-1;i++){const[A,B]=[prof[i],prof[i+1]],c=B[2]||col,q=[[e*A[0],A[1],z1],[e*A[0],A[1],z0],[e*B[0],B[1],z0],[e*B[0],B[1],z1]],l=(z1-z0)*.25,uv=[0,A[1]*.25,l,A[1]*.25,l,B[1]*.25,0,B[1]*.25];e>0?b.quad(...q,uv,c):b.quad(q[1],q[0],q[3],q[2],uv,c)}};
const ribs=(x,a,b,n,o=[])=>{const d=(b-a)/n;for(let i=0;i<n;i++)o.push([x,a+d*i+.004],[x+.016,a+d*(i+.28)],[x+.016,a+d*(i+.66)],[x,a+d*(i+.94)]);return o};
const truck=(b,z,wb,r)=>{for(const e of[-1,1]){for(const a of[-1,1]){const w=new T.CylinderGeometry(r,r,.13,26);w.rotateZ(Math.PI/2);b.add(w,M(e*.75,r,z+a*wb/2),[.12,.10,.09]);const t=new T.CylinderGeometry(r+.028,r+.028,.035,26);t.rotateZ(Math.PI/2);b.add(t,M(e*.70,r,z+a*wb/2),[.30,.28,.27]);b.box(.24,.34,.36,M(e*1.10,r+.02,z+a*wb/2),[.10,.09,.085]);const s=new T.CylinderGeometry(.11,.11,.34,12);b.add(s,M(e*1.10,r+.36,z+a*wb/2),[.14,.12,.10])}
    b.box(.18,.26,wb+.9,M(e*1.10,r+.20,z),[.085,.08,.075]);b.box(.26,.36,.75,M(e*1.12,r+.05,z),[.11,.10,.09]);for(const a of[-.42,.42])b.add(new T.CylinderGeometry(.14,.14,.42,12),M(e*1.12,r+.30,z+a),[.15,.13,.11])}b.box(1.9,.22,.5,M(0,r+.2,z),[.07,.065,.06])};
const win=(k,e,x,z,y,w,h)=>{k.un.box(.03,h+.12,w+.12,M(e*(x+.004),y,z),[.035,.035,.038]);k.gl.box(.03,h,w,M(e*(x+.009),y,z),[1,1,1]);for(const s of[-1,1])k.st.box(.034,h+.18,.022,M(e*(x+.004),y,z+s*(w/2+.07)),SIL2)};
function coach(cab){const k=kit(),{st,pa,gl,un,de}=k,X=1.50,Z=12.75;
  // from the bottom: plain sill, ribs, the lower windows, ribs, the purple band between yellow lines, the upper windows, ribs, the round of the roof
  const roof=[[X,4.02],[X-.03,4.16],[X-.11,4.32],[X-.26,4.47],[X-.50,4.59],[X-.82,4.67],[X-1.15,4.71],[0,4.72]];
  skin(st,[[X-.05,.40],[X,.46],...ribs(X,.50,.92,5),[X,.94],[X,1.66],...ribs(X,1.70,1.94,3),[X,1.96]],-Z,Z,SIL);skin(pa,[[X+.004,1.96],[X+.004,2.02,YEL]],-Z,Z);skin(pa,[[X+.002,2.02],[X+.002,2.82,PUR]],-Z,Z);skin(pa,[[X+.004,2.82],[X+.004,2.89,YEL]],-Z,Z);skin(st,[[X,2.89],[X,3.66],...ribs(X,3.70,3.98,4),...roof],-Z,Z,SIL);
  for(const e of[-1,1]){for(let i=0;i<10;i++)win(k,e,X,-6.98+i*1.55,1.30,1.32,.60);for(let i=0;i<12;i++)win(k,e,X,-8.53+i*1.55,3.28,1.34,.62);
    for(const s of[-1,1]){win(k,e,X+.004,s*9.55,2.42,.95,.56);
      // the doors, a hand deep in the wall, with their steps and rails
      un.box(.10,2.42,1.10,M(e*(X-.035),2.0,s*11.35),[.03,.03,.032]);st.box(.05,2.26,.96,M(e*(X-.012),2.0,s*11.35),SIL2);gl.box(.05,.72,.52,M(e*(X-.004),2.55,s*11.35),[1,1,1]);for(const a of[-.62,.62]){st.add(new T.CylinderGeometry(.017,.017,1.25,8),M(e*(X+.055),1.75,s*11.35+a),[.9,.9,.9]);for(const y of[1.14,2.36])st.box(.06,.03,.03,M(e*(X+.03),y,s*11.35+a),SIL2)}
      for(const[y,d]of[[.42,.04],[.70,-.05]])un.box(.26,.04,1.0,M(e*(X-.10+d),y,s*11.35),[.34,.33,.30]);pa.box(.02,.035,1.0,M(e*(X+.07),.44,s*11.35),YEL);
      const o=new T.CylinderGeometry(.035,.035,.03,12);o.rotateZ(Math.PI/2);un.add(o,M(e*(X+.012),3.25,s*10.55),[.5,.16,.03])}
    for(const z of[-10.45,-8.05,-4.1,.1,4.0,8.05,10.45])un.box(.012,3.5,.014,M(e*(X+.012),2.3,z),[.20,.20,.20]);deco(de,e,X+.012,-3.3,2.42,.62,.62,'tee');deco(de,e,X+.012,8.72-.0,1.30,.62,.34,'car')}
  // the roof: ribs across it, and the long low boxes of the air conditioning
  for(let z=-12.2;z<12.4;z+=.61)st.box(2.1,.018,.05,M(0,4.715,z),SIL2);for(const s of[-1,1]){un.box(1.7,.16,3.0,M(0,4.76,s*9.6),[.28,.28,.28]);for(let i=0;i<9;i++)un.box(1.5,.02,.10,M(0,4.85,s*9.6-1.2+i*.3),[.09,.09,.09])}
  // underneath: tanks, boxes, pipes, and at the ends the trucks
  un.box(2.7,.35,Z*2-.4,M(0,.62,0),[.05,.05,.05]);for(const[z,w,h,c]of[[-5.4,1.6,.42,.09],[-2.8,2.2,.36,.12],[.6,1.2,.45,.08],[3.0,2.4,.38,.11],[5.6,1.0,.40,.09]])for(const e of[-1,1])un.box(.55,h,w,M(e*1.05,.40,z),[c,c*.95,c*.9]);for(const s of[-1,1])truck(un,s*9.2,2.6,.42);
  for(const s of[-1,1]){const cabEnd=cab&&s<0,O=(x,y,z,...r)=>M(s<0?x:-x,y,s*(Z+z),s<0?0:Math.PI).multiply(M(0,0,0,...r));
    // the flat end wall with its door, bellows, hoses and coupler
    const wall=(x0,x1,y0,y1,c,b=st)=>b.box(x1-x0,y1-y0,.06,O((x0+x1)/2,(y0+y1)/2,0),c);wall(-X,X,.44,4.05,SIL);for(const[y,w]of[[4.13,2.86],[4.26,2.62],[4.39,2.30],[4.52,1.80],[4.63,1.10]])wall(-w/2,w/2,y-.075,y+.07,SIL);
    for(const e of[-1,1]){wall(e>0?.62:-X,e>0?X:-.62,2.02,2.82,PUR,pa);for(const y of[1.99,2.86])pa.box(X-.62,.06,.085,O(e*(X+.62)/2,y,0),YEL)}
    un.box(.98,2.36,.16,O(0,2.05,.05),[.025,.025,.028]);if(!cabEnd)for(let i=0;i<4;i++)un.box(1.10-.03*(i%2),2.46-.03*(i%2),.045,O(0,2.05,.11+i*.045),i%2?[.02,.02,.02]:[.06,.06,.06]);
    un.box(.34,.30,.75,O(0,.88,.42),[.07,.065,.06]);un.box(2.5,.16,.14,O(0,.60,.12),[.06,.06,.06]);for(const x of[-.62,-.45,.45,.62]){const c=new T.TorusGeometry(.13,.022,6,12,Math.PI);c.rotateX(Math.PI);un.add(c,O(x,.62,.16),[.03,.03,.03])}
    if(cabEnd){gl.box(.62,.86,.05,O(0,2.62,.13),[1,1,1]);for(const e of[-1,1]){un.box(.70,.94,.05,O(e*1.03,2.72,.045),[.03,.03,.03]);gl.box(.60,.84,.05,O(e*1.03,2.72,.062),[1,1,1]);un.box(.018,.56,.02,O(e*.93,2.66,.10,0,0,e*.35),[.02,.02,.02]);st.add(new T.CylinderGeometry(.017,.017,1.5,8),O(e*1.40,1.62,.09),[.9,.9,.9])}
      // lamps over the door, the bell box, the numbers, a plow below
      un.box(.86,.30,.12,O(0,3.62,.06),[.05,.05,.05]);for(const x of[-1.0,1.0])un.box(.34,.17,.05,O(x,3.55,.05),[.02,.02,.02]);un.box(2.7,.52,.10,O(0,.42,.34,0,.22),[.035,.035,.035]);{const[a,c,d,f]=UV.cab;const P=(x,y)=>new T.Vector3(x,y,-(Z+.075)).toArray();for(const x of[-1.0])de.quad(P(x+.36,1.30),P(x-.36,1.30),P(x-.36,1.62),P(x+.36,1.62),[a,c,d,c,d,f,a,f])}}}
  return k}
function engine(){const k=kit(),{st,pa,gl,un,de}=k,Z=10.6;
  // the nose: a slanted face, a sloping windshield and a rounded brow, bent back toward the sides. t runs up along it, u from -1 (its left) to 1
  const C=[[-10.52,.82,1.30],[-10.66,1.35,1.34],[-10.66,2.0,1.36],[-10.50,2.55,1.38],[-10.22,2.78,1.39],[-9.72,3.42,1.36],[-9.36,3.90,1.30],[-9.02,4.17,1.22],[-8.55,4.35,1.14],[-7.9,4.42,1.10]];
  const S=(t,u,o=0)=>{const i=Math.max(0,Math.min(C.length-2,Math.floor(t))),f=t-i,a=C[i],b=C[i+1],q=[0,1,2].map(j=>a[j]+(b[j]-a[j])*f),bend=.46*(t>7?Math.max(0,1-(t-7)/2):1);return[-u*q[2],q[1]+o*.4,q[0]+bend*Math.pow(Math.abs(u),2.6)-o]};
  const patch=(b,t0,t1,u0,u1,o,c,nt=1,nu=6)=>{for(let i=0;i<nt;i++)for(let j=0;j<nu;j++){const a=t0+(t1-t0)*i/nt,d=t0+(t1-t0)*(i+1)/nt,p=u0+(u1-u0)*j/nu,q=u0+(u1-u0)*(j+1)/nu;b.quad(S(a,p,o),S(a,q,o),S(d,q,o),S(d,p,o),[0,0,1,0,1,1,0,1],c)}};
  for(let i=0;i<C.length-1;i++)patch(pa,i,i+1,-1,1,0,i<1?BLK:PUR,1,12);patch(pa,.86,.98,-1,1,.006,YEL,1,12);patch(pa,7.9,9,-1,1,.004,SIL2,1,12);
  patch(un,4.12,6.35,-.93,.93,.010,[.015,.015,.017],3,12);for(const e of[-1,1]){patch(gl,4.3,6.2,e>0?.05:-.87,e>0?.87:-.05,.022,[1,1,1],3,6);patch(un,2.35,3.25,e>0?.42:-.90,e>0?.90:-.42,.012,[.012,.012,.013],1,4)}
  for(const e of[-1,1])un.box(.02,.70,.02,M(e*.42,3.22,-9.98).multiply(M(0,0,0,0,.66,e*.3)),[.02,.02,.02]);
  {const[a,c,d,f]=UV.tee,n=8,H=(i,j,o=.014)=>S(1.30+1.05*i/n,-.27+.54*j/n,o),W=(i,j)=>[a+(d-a)*j/n,c+(f-c)*i/n];for(let i=0;i<n;i++)for(let j=0;j<n;j++)de.quad(H(i,j),H(i,j+1),H(i+1,j+1),H(i+1,j),[...W(i,j),...W(i,j+1),...W(i+1,j+1),...W(i+1,j)])}
  // from the nose back to the first body panel
  const X=1.53,side=(t)=>[X-(t>5?(t-5)*.10:0),S(t,1)[1]];for(const e of[-1,1])for(let i=0;i<C.length-1;i++){const p=S(i,1),q=S(i+1,1),A=[e*-p[0]*-1,p[1],p[2]],B=[e*-q[0]*-1,q[1],q[2]],a=[e*side(i)[0],p[1],-7.9],b=[e*side(i+1)[0],q[1],-7.9];A[0]=e*Math.abs(p[0]);B[0]=e*Math.abs(q[0]);const c=i<1?BLK:PUR,uv=[0,0,1,0,1,1,0,1];e>0?pa.quad(a,A,B,b,uv,c):pa.quad(A,a,b,B,uv,c)}
  // the body: a purple belt with a yellow line at the foot, gray above it
  const roof=[[X,3.92],[X-.10,4.10],[X-.42,4.36],[X-.60,4.42],[0,4.44]];skin(un,[[X-.02,.70],[X-.02,1.02]],-10.0,Z,BLK);skin(pa,[[X,1.02],[X,1.09,YEL],[X,1.78,PUR],[X,1.84,YEL]],-8.0,Z,PUR);skin(pa,[[X,1.84],...roof],-7.9,Z,GR);
  for(const e of[-1,1]){const P=(z,y,o=.006)=>[e*(X+o),y,z],Q=(z0,z1,z2,z3,y0,y1,c,o)=>{const q=[P(z1,y0,o),P(z0,y0,o),P(z3,y1,o),P(z2,y1,o)],uv=[0,0,1,0,1,1,0,1];e>0?pa.quad(...q,uv,c):pa.quad(q[1],q[0],q[3],q[2],uv,c)};Q(-7.95,-3.2,-5.6,-7.95,1.84,3.92,PUR);Q(-3.2,-3.12,-5.52,-5.6,1.84,3.92,YEL,.007);
    // side window and door of the cab
    win({...k,st:un},e,X-.01,-8.55,3.05,.72,.66);un.box(.02,2.0,.02,M(e*(X+.008),2.35,-7.55),[.05,.01,.03]);un.box(.02,2.0,.02,M(e*(X+.008),2.35,-6.85),[.05,.01,.03]);gl.box(.03,.5,.42,M(e*(X+.006),3.0,-7.2),[1,1,1]);for(const z of[-7.68,-6.72])st.add(new T.CylinderGeometry(.017,.017,1.7,8),M(e*(X+.06),1.9,z),[.9,.9,.9]);
    deco(de,e,X+.014,-1.55,2.88,1.36,1.36,'tee');deco(de,e,X+.014,1.0,2.85,1.5,.58,'num');
    // louvres, access doors, seams
    for(const[z,w,y,h]of[[4.2,2.2,3.1,1.1],[7.0,2.4,3.1,1.1],[9.6,1.1,3.1,1.1]]){un.box(.03,h,w,M(e*(X+.004),y,z),[.05,.05,.05]);for(let i=0;i<9;i++)un.box(.05,.035,w-.08,M(e*(X+.018),y-h/2+.09+i*(h-.16)/8,z,0,0,e*.5),[.20,.20,.21])}for(let z=-4.8;z<10;z+=1.35)un.box(.012,.62,.012,M(e*(X+.006),1.44,z),[.12,.01,.06]);for(const z of[-3.0,2.4,5.6,8.4])un.box(.012,2.0,.014,M(e*(X+.006),2.88,z),[.16,.16,.17]);
    // sill, handrail, steps, fuel tank
    un.box(.10,.16,20.4,M(e*(X+.02),.86,.1),[.05,.05,.05]);pa.box(.02,.05,20.4,M(e*(X+.075),.90,.1),YEL);for(const z of[-9.55,10.0])for(let i=0;i<3;i++){un.box(.30,.03,.55,M(e*(X-.10),.30+i*.26,z),[.12,.12,.12]);pa.box(.02,.03,.55,M(e*(X+.055),.30+i*.26,z),YEL)}const f=new T.CylinderGeometry(.42,.42,4.6,16);f.rotateX(Math.PI/2);un.add(f,M(e*.92,.58,.2),[.075,.075,.078]);un.box(.7,.4,1.0,M(e*1.05,.62,3.3),[.09,.09,.09])}
  un.box(2.0,.62,4.6,M(0,.52,.2),[.06,.06,.06]);un.box(2.6,.3,20.6,M(0,.82,.1),[.04,.04,.04]);for(const z of[-6.75,6.75])truck(un,z,2.75,.52);
  // roof: radiator fans, exhaust, horns; the tail wall; the pilot in front
  for(const z of[5.0,6.9,8.8]){const c=new T.CylinderGeometry(.74,.78,.14,30);un.add(c,M(0,4.49,z),[.16,.16,.17]);const d=new T.CylinderGeometry(.62,.62,.03,30);un.add(d,M(0,4.56,z),[.03,.03,.03]);for(let i=0;i<4;i++)un.box(1.3,.025,.035,M(0,4.585,z,i*.785),[.22,.22,.22])}un.box(1.0,.22,.7,M(0,4.53,1.4),[.07,.065,.06]);un.box(1.5,.14,2.6,M(0,4.48,-2.6),[.26,.26,.27]);for(const x of[-.22,0,.22]){const h=new T.CylinderGeometry(.075,.03,.42,12);h.rotateX(-Math.PI/2);un.add(h,M(x,4.58,-6.9),[.45,.40,.25])}
  pa.box(3.02,2.95,.08,M(0,2.45,Z),SIL2);pa.box(2.3,.42,.08,M(0,4.12,Z),SIL2);un.box(.95,2.1,.14,M(0,2.0,Z+.05),[.03,.03,.03]);un.box(.34,.3,.8,M(0,.88,Z+.35),[.07,.065,.06]);un.box(.34,.3,.7,M(0,.88,-10.95),[.07,.065,.06]);un.box(2.7,.62,.12,M(0,.46,-10.62,0,.18),[.03,.03,.032]);for(let x=-1.2;x<=1.2;x+=.3)un.box(.05,.6,.06,M(x,.46,-10.72,0,.18),[.07,.07,.07]);
  return k}
// ---- the whole railway: G.add() what it gives back, then step() it every frame
const PITCH=26.3,LE=21.9,N=6,LEN=LE+N*PITCH,V0=17.2;
export function commuter(track){const g=new T.Group();g.name='commuter rail';const ext=beyond(track),tex=sheets(),std=o=>dark(new T.MeshStandardMaterial({vertexColors:true,...o}),.012);
  const mt={st:std({roughness:.34,metalness:.62}),pa:std({roughness:.32,metalness:.12}),gl:std({color:0x06080a,roughness:.07,metalness:.15,envMapIntensity:1.25}),un:std({roughness:.62,metalness:.25}),de:dark(new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.35,roughness:.4,vertexColors:true}),.012)};
  const TR=2,put=(k,n)=>{const o={};for(const[q,b]of Object.entries(k)){if(!b.i.length)continue;const m=o[q]=new T.InstancedMesh(b.geometry(),mt[q],n);m.count=0;m.frustumCulled=false;m.castShadow=q!='de'&&q!='gl';m.receiveShadow=true;g.add(m)}return Object.values(o)};
  const co=put(coach(false),TR*(N-1)),ca=put(coach(true),TR),en=put(engine(),TR);
  // lamps: white where the train is going, two red ones at its tail
  const bulb=(L,c)=>{const b=new Builder();for(const[x,y,z,r]of L){const s=new T.SphereGeometry(r,14,8);b.add(s,M(x,y,z),c)}const m=new T.InstancedMesh(b.geometry(),new T.MeshBasicMaterial({vertexColors:true,toneMapped:true}),TR);m.count=0;m.frustumCulled=false;g.add(m);return m};
  const W=[7,6.4,5],R=[5,.12,.06],lamps={eW:bulb([[-.98,2.36,-10.46,.10],[-.76,2.36,-10.55,.10],[.98,2.36,-10.46,.10],[.76,2.36,-10.55,.10],[-.95,1.18,-10.40,.08],[.95,1.18,-10.40,.08]],W),eR:bulb([[-.60,2.36,-10.60,.06],[.60,2.36,-10.60,.06]],R),cW:bulb([[-.2,3.62,-12.90,.11],[.2,3.62,-12.90,.11],[-1.12,1.16,-12.82,.08],[1.12,1.16,-12.82,.08]],W),cR:bulb([[-1.36,3.40,-12.80,.075],[1.36,3.40,-12.80,.075]],R)};
  const all=[...co,...ca,...en],T_=[],A=new T.Vector3(),B=new T.Vector3(),m4=new T.Matrix4(),flip=M(0,0,0,Math.PI),LANE={sw:{a:OUT2-92,z:END+500,out:s=>s<J?swOut(s):track.nec(s,0),in:s=>s<J?swIn(s):track.nec(s,1),gap:[10,24]},pk:{a:OUT0-82,z:OUT1+70,out:pkOut,in:pkIn,gap:[9,20]}};
  const P=(s,l,v)=>{const f=ext.frame(s),x=l(s);return v.set(f.x+f.rx*x,s>J?f.y-track.drop(s):f.y,f.z+f.rz*x)};
  const car=(s,wb,t)=>{/* s = its middle; it looks the way the train goes */const d=t.dir;P(s+d*wb/2,t.l,A);P(s-d*wb/2,t.l,B);const dx=A.x-B.x,dz=A.z-B.z,L=Math.hypot(dx,dz);return M((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,Math.atan2(-dx,-dz),Math.atan2(A.y-B.y,L))};
  let zone=null,wait={1:0,[-1]:0};
  const send=(d,at)=>{const Z=LANE[zone];T_.push({dir:d,l:d>0?Z.out:Z.in,s:at??(d>0?Z.a:Z.z),v:V0*(.82+Math.random()*.32),key:{}})};
  return{group:g,trains:T_,send,zone:z=>{zone=z},
    step(dt,s,moving){if(SPUD.on){g.visible=false;return}/* all the way to Forest Hills the railway runs beside us: a window of it that goes along with the train */if(s>END+380){const w=LANE.fh??={...LANE.sw};w.a=Math.max(OUT2-92,s-1100);w.z=Math.min(FH,s+1100)}const z=s>END+400?'fh':s>9020&&s<=END+400?'sw':s>7690&&s<8230?'pk':null;if(z!=zone){zone=z;T_.length=0;wait={1:z=='sw'?(9225-s)/10:Math.max(0,(7770-s)/14),[-1]:z=='pk'?2+Math.random()*3:0};if(z)uP.value=uP.value}g.visible=!!z;if(!z)return;const Z=LANE[z];
      for(const d of[1,-1]){if(T_.some(t=>t.dir==d))continue;if((wait[d]-=dt)<=0){send(d);wait[d]=Z.gap[0]+Math.random()*(Z.gap[1]-Z.gap[0])}}
      for(let i=T_.length-1;i>=0;i--){const t=T_[i];t.s+=t.dir*t.v*dt;/* gone once its last car is in the dark at the other end */if(t.dir>0?t.s-LEN>Z.z:t.s+LEN<Z.a)T_.splice(i,1)}
      let nc=0,ne=0,na=0;const n={eW:0,eR:0,cW:0,cR:0},set=(L,i,m)=>{for(const o of L)o.setMatrixAt(i,m)},seen=s=>s>Z.a-6&&s<Z.z+6;
      for(const t of T_){const d=t.dir,out=d>0;/* the engine is always at the outer end */for(let i=0;i<=N;i++){const first=out?i==0:i==N,L0=out?(i==0?LE/2:LE+(i-.5)*PITCH):(i==N?N*PITCH+LE/2:(i+.5)*PITCH),s=t.s-d*L0;if(!seen(s))continue;
          if(first){const m=car(s,13.5,t);if(!out)m.multiply(flip);set(en,ne++,m);const q=out?'eW':'eR';lamps[q].setMatrixAt(n[q]++,m)}else if(out?i==N:i==0){const m=car(s,18.4,t);if(out)m.multiply(flip);set(ca,na++,m);const q=out?'cR':'cW';lamps[q].setMatrixAt(n[q]++,m)}else set(co,nc++,car(s,18.4,t))}}
      for(const[L,c]of[[co,nc],[ca,na],[en,ne]])for(const o of L){o.count=c;o.instanceMatrix.needsUpdate=true}for(const q in lamps){lamps[q].count=n[q];lamps[q].instanceMatrix.needsUpdate=true}},
    // for the sound of being passed (js/passing.js): the ones coming at you always, the ones overtaking only while you stand
    // up = you go north yourself
    meets(s,v,up=false){const o=[],g=up?-1:1;for(const t of T_)if(t.dir*g<0)o.push({key:t.key,x:(t.s-s)*g,v:t.v,len:LEN,pitch:PITCH,far:.62});else if(v<2.5)o.push({key:t.key,x:(s-t.s)*g,v:t.v,len:LEN,pitch:PITCH,far:.62});return o}}}
