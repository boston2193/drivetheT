import * as T from 'three';
import{M}from'./geo.js';
// Ways out of an underground station: real holes in the platform wall with something behind them.
// up = stairs straight out, along = stairs and an escalator beside the platform, gates = a fare lobby, pass = a long tiled corridor, lift = elevator doors.
// e = {s: middle, g: side (1 right, -1 left), w: width, h: clear height, fl: floor, x: s => where the wall is, kind, sign, m: materials}
export const DEFM={wall:['white',[.95,.93,.88],.5],floor:['gray',[1,1,1],.42],ceil:['ceil',[1.3,1.25,1.15],.25],trim:['steel',[.8,.8,.8]],step:['gray',[1.25,1.22,1.15],.42],rail:['steel',[1,1,1]]};
export const prep=(L,o)=>L.map(e=>({...o,w:{up:3,along:9,gates:14,pass:3.2,lift:2.2}[e.kind],h:e.kind=='gates'?3.1:2.75,...e,m:{...DEFM,...o.m,...e.m}})).map(e=>({...e,top:e.fl+e.h,hole:e.kind!='lift'}));
// what is left of a wall once the holes are cut: [from, to, bottom, top]
export function span(H,g,a,z,y0,y1){const o=[];let s=a;for(const e of (H||[]).filter(e=>e.g==g&&e.hole&&e.s-e.w/2<z&&e.s+e.w/2>a).sort((p,q)=>p.s-q.s)){const p=Math.max(a,e.s-e.w/2),q=Math.min(z,e.s+e.w/2);if(p>s+.01)o.push([s,p,y0,y1]);const lo=Math.max(y0,e.top);if(lo<y1-.01)o.push([p,q,lo,y1]);s=q}if(z>s+.01)o.push([s,z,y0,y1]);return o}
export const blocked=(H,g,s,w,y=0,pad=.15)=>(H||[]).some(e=>e.g==g&&Math.abs(s-e.s)<e.w/2+w/2+pad&&y<e.top+.55);
// the lights inside, known before anything is built. [u along, o outwards, y, strength]
const glow=e=>{const f=e.fl,h=e.h,o=[];if(e.kind=='up'){const d=e.d??1.4;o.push([0,d*.5,f+h-.1,.8],[0,d+2.2,f+h+.9,.8],[0,d+5,f+h+2.6,1.1])}
  if(e.kind=='along'){const d=e.dir||1;for(const u of[-.36,0,.36])o.push([u*e.w*d,1.4,f+4.0+u*3,.85])}
  if(e.kind=='gates'){const n=Math.max(2,Math.round(e.w/4.2));for(let i=0;i<n;i++)for(const q of[1.6,4.8,8])if(q<(e.d??9))o.push([(i+.5)/n*e.w-e.w/2,q,f+h+.12,.75])}
  if(e.kind=='pass')for(let q=1.2;q<(e.d??22);q+=3.4)o.push([0,q,f+h-.1,.7]);return o};
export const exitLamps=(tk,L,add)=>{for(const e of L){const c=e.tone||[4.0,3.9,3.4];for(const[u,o,y,k]of glow(e))add(tk.point(e.s+u,e.x(e.s+u)+e.g*o,y-.22),c.map(v=>v*k*.8))}};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function*wayOut({b,sg,em,tk},e){
  const{g,fl:f,h,w,m}=e,P=(u,o,y)=>tk.point(e.s+u,e.x(e.s+u)+g*o,y),at=(u,o,y,ry=0)=>{const p=P(u,o,y);return M(p[0],p[1],p[2],tk.yaw(e.s+u)+ry,Math.atan(tk.frame(e.s+u).grade))};
  // a piece of wall, floor or ceiling between four corners, cut small enough to take the light, facing the point `to`
  const q4=(mt,A,B,C,D,to,sz=1.3)=>{const[k,col=[1,1,1],uv=.42]=mt,d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),W=d(A,B),H=Math.max(d(A,D),d(B,C)),nu=Math.max(1,Math.ceil(W/sz)),nv=Math.max(1,Math.ceil(H/sz)),L=(i,j)=>{const s=i/nu,t=j/nv,v=[0,1,2].map(n=>(A[n]*(1-s)+B[n]*s)*(1-t)+(D[n]*(1-s)+C[n]*s)*t);return P(...v)},a=V(...P(...A)),x=V(...P(...B)).sub(a),y=V(...P(...D)).sub(a),flip=x.cross(y).dot(V(...P(...to)).sub(a))<0;
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=L(i,j),q=L(i+1,j),r=L(i+1,j+1),s=L(i,j+1),u=[i*W/nu*uv,(i+1)*W/nu*uv],v=[j*H/nv*uv,(j+1)*H/nv*uv];flip?b(k).quad(p,s,r,q,[u[0],v[0],u[0],v[1],u[1],v[1],u[1],v[0]],col):b(k).quad(p,q,r,s,[u[0],v[0],u[1],v[0],u[1],v[1],u[0],v[1]],col)}};
  const box=(mt,u,o,y,lu,ly,lo)=>b(mt[0]).box(lo,ly,lu,at(u,o,y),mt[1],mt[2]||.42);
  const bar=(A,B,r,mt)=>{const p=V(...P(...A)),q=V(...P(...B)),d=q.clone().sub(p),l=d.length();b(mt[0]).add(new T.CylinderGeometry(r,r,l,8,1),new T.Matrix4().compose(p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)),mt[1])};
  // a sign facing the platform, or (back) facing whoever is inside
  const sign=(t,u,o,y,W,H,flip=1)=>{const d=g*flip;sg(t).quad(P(u+d*W/2,o,y-H/2),P(u-d*W/2,o,y-H/2),P(u-d*W/2,o,y+H/2),P(u+d*W/2,o,y+H/2),[0,0,1,0,1,1,0,1])};
  const light=(u,o,y,k,along=1)=>{const c=[4.6,4.5,3.9].map((v,i)=>v*Math.min(1,k)*(e.tone&&e.tone[0]<4?e.tone[i]/4:1));em.box(along?.16:1.3,.05,along?1.3:.16,at(u,o,y),c);b('dark').box(along?.26:1.4,.06,along?1.4:.26,at(u,o,y+.05),[2,2,2])};
  const steps=(u0,u1,o0,y0,n,mt)=>{for(let i=0;i<n;i++){const o=o0+i*.29,y=y0+i*.17,c=[mt[0],mt[1].map(v=>v*.75),mt[2]];q4(c,[u0,o,y],[u1,o,y],[u1,o,y+.17],[u0,o,y+.17],[0,-9,y],9);q4(mt,[u0,o,y+.17],[u1,o,y+.17],[u1,o+.29,y+.17],[u0,o+.29,y+.17],[0,o,99],9);b('yellow').box(.05,.012,Math.abs(u1-u0)-.02,at((u0+u1)/2,o+.03,y+.172),[.8,.8,.8])}};
  const jamb=(top=h)=>{for(const u of[-w/2,w/2])box(m.trim,u,.05,f+top/2,.16,top,.24);box(m.trim,0,.05,f+top+.06,w+.32,.14,.24)};
  if(e.kind=='lift'){box(['steel',[.55,.56,.58]],0,-.03,f+1.2,1.9,2.4,.10);for(const u of[-.42,.42])box(['steel',[.9,.9,.92]],u,-.09,f+1.08,.80,2.12,.04);box(['dark',[.3,.3,.3]],0,-.115,f+1.08,.02,2.12,.01);sign(e.sign||'ELEVATOR',0,-.10,f+2.62,1.7,.26);box(['dark',[1,1,1]],1.12,-.04,f+1.15,.12,.3,.05);return}
  jamb();if(e.sign)sign(e.sign,0,-.09,f+h+.34,Math.min(w-.2,e.sw||2.3),.34);yield;
  const H1=f+h;
  // stairs going straight out: used by itself and at the back of a lobby
  const flight=(uc,W,o0,d,n,hc=h)=>{const a=uc-W/2,z=uc+W/2,o1=o0+d,o2=o1+n*.29,y1=f+n*.17,top=f+hc,in_=[uc,o0+d*.5,f+1];q4(m.floor,[a,o0,f],[z,o0,f],[z,o1,f],[a,o1,f],in_);q4(m.ceil,[a,o0,top],[z,o0,top],[z,o1+.3,top],[a,o1+.3,top],in_);steps(a,z,o1,f,n,m.step);
    const T1=y1+hc-.1;for(const u of[a,z]){q4(m.wall,[u,o0,f],[u,o1,f],[u,o1,top],[u,o0,top],in_);q4(m.wall,[u,o1,f],[u,o2,y1],[u,o2,T1],[u,o1,top],in_);q4(m.wall,[u,o2,y1],[u,o2+1.6,y1],[u,o2+1.6,T1],[u,o2,T1],in_);if(e.band)q4([e.band[0],e.band[1]],[u*.997+uc*.003,o0,f+1.0],[u*.997+uc*.003,o1,f+1.0],[u*.997+uc*.003,o1,f+1.14],[u*.997+uc*.003,o0,f+1.14],in_)}
    q4(m.ceil,[a,o1+.3,top],[z,o1+.3,top],[z,o2,T1],[a,o2,T1],[uc,o1,f]);q4(m.floor,[a,o2,y1],[z,o2,y1],[z,o2+1.6,y1],[a,o2+1.6,y1],[uc,o2,T1]);q4(m.ceil,[a,o2,T1],[z,o2,T1],[z,o2+1.6,T1],[a,o2+1.6,T1],[uc,o2,y1]);q4(e.top2||m.wall,[a,o2+1.6,y1],[z,o2+1.6,y1],[z,o2+1.6,T1],[a,o2+1.6,T1],[uc,o1,f+1]);
    for(const u of W>2.7?[a+.09,uc,z-.09]:[a+.09,z-.09]){bar([u,o1-.3,f+.92],[u,o2,y1+.92],.024,m.rail);if(u==uc)for(let i=0;i<=n;i+=5)bar([u,o1+i*.29,f+i*.17],[u,o1+i*.29,f+i*.17+.92],.02,m.rail)}
    // daylight, or at least a rumour of it
    em.box(.04,1.1,W*.62,at(uc,o2+1.52,y1+1.45),[1.6,1.75,1.95])};
  if(e.kind=='up'){flight(0,w,0,e.d??1.4,e.n??18);light(0,(e.d??1.4)*.5,H1-.05,.8,0);light(0,(e.d??1.4)+2.2,H1+.95,.8,0)}
  else if(e.kind=='along'){const D=e.dir||1,d=2.75,n=Math.floor((w-1.5)/.29),y1=f+n*.17,Yt=f+5.2,U=t=>D*(-w/2+t),in_=[0,1.2,f+2.4],esc=e.esc!==false;
    q4(m.floor,[U(0),0,f],[U(1.5),0,f],[U(1.5),d,f],[U(0),d,f],[0,1,99]);q4(m.wall,[U(0),d,f],[U(w),d,f],[U(w),d,Yt],[U(0),d,Yt],in_);q4(m.wall,[U(0),0,f],[U(0),d,f],[U(0),d,Yt],[U(0),0,Yt],in_);q4(m.wall,[U(w),0,f],[U(w),d,f],[U(w),d,Yt],[U(w),0,Yt],in_);q4(m.ceil,[U(0),0,Yt],[U(w),0,Yt],[U(w),d,Yt],[U(0),d,Yt],in_);yield;
    const o1=esc?1.38:d-.1;for(let i=0;i<n;i++){const u=1.5+i*.29,y=f+i*.17,c=m.step;q4([c[0],c[1].map(v=>v*.75),c[2]],[U(u),.12,y],[U(u),o1,y],[U(u),o1,y+.17],[U(u),.12,y+.17],[U(-9),1,y],9);q4(c,[U(u),.12,y+.17],[U(u+.29),.12,y+.17],[U(u+.29),o1,y+.17],[U(u),o1,y+.17],[0,1,99],9);if(esc){const k=['steel',[.35,.36,.37]];q4(k,[U(u),1.62,y],[U(u),2.52,y],[U(u),2.52,y+.17],[U(u),1.62,y+.17],[U(-9),1,y],9);q4(k,[U(u),1.62,y+.17],[U(u+.29),1.62,y+.17],[U(u+.29),2.52,y+.17],[U(u),2.52,y+.17],[0,1,99],9)}}yield;
    // the side of the stairs, seen from the platform, with its rail
    const side=(o,mt,k)=>{for(const to of[-9,9])q4(mt,[U(1.5),o,f],[U(w),o,y1-.02],[U(w),o,y1+k],[U(1.35),o,f+k],[0,o+to,f+1])};for(const o of[.08,...(esc?[1.4]:[])])q4(e.para||m.wall,[U(1.5),o,f],[U(w),o,f],[U(w),o,y1],[U(1.5),o,f+.02],[0,-9,f+1]);side(.08,e.para||m.wall,.42);bar([U(1.35),.08,f+.95],[U(w),.08,y1+.95],.026,m.rail);for(let i=0;i<=n;i+=4)bar([U(1.5+i*.29),.08,f+i*.17+.4],[U(1.5+i*.29),.08,f+i*.17+.95],.018,m.rail);
    if(esc){for(const o of[1.5,2.62]){side(o,['steel',[.75,.76,.78]],.86);bar([U(1.1),o,f+.93],[U(w),o,y1+.97],.045,['dark',[.35,.35,.35]])}q4(['steel',[.5,.5,.5]],[U(.9),1.62,f+.012],[U(1.5),1.62,f+.012],[U(1.5),2.52,f+.012],[U(.9),2.52,f+.012],[0,1,99],9);if(e.joke){const u=U(1.15);box(['prop',[.82,.50,.04]],u,2.07,f+.55,.05,.8,.62);box(['prop',[.82,.50,.04]],u+D*.22,2.07,f+.55,.05,.8,.62)}}
    for(const[u,o,y,k]of glow(e))light(u,o,y,k)}
  else if(e.kind=='gates'){const d=e.d??9,a=-w/2,z=w/2,Yt=H1+.25,in_=[0,d*.4,f+1.5];q4(m.floor,[a,0,f],[z,0,f],[z,d,f],[a,d,f],in_);q4(m.ceil,[a,0,Yt],[z,0,Yt],[z,d,Yt],[a,d,Yt],in_);for(const u of[a,z])q4(m.wall,[u,0,f],[u,d,f],[u,d,Yt],[u,0,Yt],in_);
    // back wall with a hole where the stairs start
    const sw=Math.min(4,w*.35),ux=e.at??0,s0=ux-sw/2,s1=ux+sw/2;q4(m.wall,[a,d,f],[s0,d,f],[s0,d,Yt],[a,d,Yt],in_);q4(m.wall,[s1,d,f],[z,d,f],[z,d,Yt],[s1,d,Yt],in_);q4(m.wall,[s0,d,H1-.2],[s1,d,H1-.2],[s1,d,Yt],[s0,d,Yt],in_);flight(ux,sw,d,.8,e.n??16,h-.2);sign('EXIT',ux,d-.05,H1-.02,1.5,.3);yield;
    if(e.band)for(const y of e.band[2]||[2.62])q4([e.band[0],e.band[1]],[a,d-.02,f+y],[s0,d-.02,f+y],[s0,d-.02,f+y+.28],[a,d-.02,f+y+.28],in_);
    // fare gates, of which some work
    const o=Math.min(4.2,d*.5),n=Math.floor((w-1)/1.06),u0=-n*1.06/2;for(let i=0;i<=n;i++){const u=u0+i*1.06,S=e.m.flap?['inox',[2.1,2.1,2.1]]:['steel',[.70,.71,.73]];box(S,u,o,f+.5,.26,1.0,1.5);for(const q of[-.75,.75])b(S[0]).add(new T.CylinderGeometry(.13,.13,1.0,14),at(u,o+q,f+.5),S[1]);box(['dark',[.5,.5,.5]],u,o,f+1.02,.27,.05,1.5);if(e.m.flap){box(S,u,o,f+1.18,.10,.30,.62);for(const q of[-.056,.056])box(['prop',[.80,.52,.02]],u+q,o,f+1.27,.006,.09,.50)}box(['prop',[.03,.05,.10]],u,o-.72,f+1.06,.18,.04,.2);if(i<n){const ok=(i*7+Math.round(e.s))%5!=0;em.box(.02,.09,.09,at(u,o-.86,f+.86),ok?[.1,1.6,.35]:[2.2,.12,.08]);for(const q of[.27,.79])box(ok&&e.m.flap||['prop',ok?[.55,.62,.66]:[.55,.10,.08]],u+q,o,f+(e.m.flap?.86:.62),.44,e.m.flap?1.15:.75,.03)}}yield;
    if(e.m.flap){const u=0,Y=f+2.62;box(['dark',[.6,.6,.6]],u,o,Y,2.5,.42,.10);sign('EXIT  \u2191',u,o-.06,Y,2.4,.36);sign('NO REFUNDS. NO RE-ENTRY.',u,o+.06,Y,2.4,.36,-1);for(const q of[-1,1])box(['dark',[.6,.6,.6]],u+q,o,(Y+.2+Yt)/2,.03,Yt-Y-.2,.03)}
    if(e.booth){// the round white booth, with nobody in it
      const u=z-1.9,q=d-1.7,C=(r,y,hh,k,c)=>b(k).add(new T.CylinderGeometry(r,r,hh,28,1),at(u,q,y),c);C(1.05,f+.5,1.0,'pnt',[.78,.78,.75]);C(.98,f+1.45,.9,'pnt',[.03,.05,.06]);C(1.10,f+2.18,.56,'pnt',[.80,.80,.77]);C(1.12,f+1.0,.06,'inox',[2,2,2]);for(let i=0;i<8;i++){const t=i/8*6.283;b('inox').box(.05,.9,.05,at(u+Math.cos(t)*1.0,q+Math.sin(t)*1.0,f+1.45),[1.6,1.6,1.6])}sign('INFORMATION, ALLEGEDLY',u,q-1.13,f+2.18,1.7,.26)}
    // fare machines along the back
    for(let i=0;i<Math.min(3,Math.floor((s0-a-.6)/1.3));i++){const u=a+.9+i*1.3;box(['dark',[1.6,1.6,1.7]],u,d-.35,f+.95,.95,1.9,.6);box(['prop',[.55,.05,.05]],u,d-.36,f+1.98,.97,.2,.62);em.box(.02,.34,.44,at(u,d-.67,f+1.32),i==1?[.9,.1,.08]:[.25,.5,.9])}
    for(let u=a+2.4;u<z-1;u+=Math.max(4.2,w/4))if(Math.abs(u-ux)>1.2)for(const q of d>7?[.5,d-2.2]:[.5])box(m.post||m.trim,u,q,(f+Yt)/2,.42,Yt-f,.42);
    for(const[u,o,,k]of glow(e))light(u,o,Yt-.05,k);if(e.note)sign(e.note,(a+s0)/2,d-.06,f+2.42,Math.min(3.2,s0-a-.4),.4)}
  else if(e.kind=='pass'){const d=e.d??22,a=-w/2,z=w/2,in_=[0,d*.5,f+1.4],A=e.arch?.55:0,n=e.arch?6:1;q4(m.floor,[a,0,f],[z,0,f],[z,d,f],[a,d,f],in_);for(const u of[a,z])q4(m.wall,[u,0,f],[u,d,f],[u,d,H1],[u,0,H1],in_);for(let i=0;i<n;i++){const c=t=>[a+w*t,H1-(A?.05:0)+A*Math.sin(Math.PI*t)],[p,y]=c(i/n),[q,v]=c((i+1)/n);q4(m.ceil,[p,0,y],[q,0,v],[q,d,v],[p,d,y],in_)}q4(m.wall,[a,d,f],[z,d,f],[z,d,H1+A],[a,d,H1+A],in_);
    box(['steel',[.5,.51,.52]],0,d-.06,f+1.05,1.8,2.1,.08);for(const u of[-.45,.45])box(['dark',[.8,.8,.8]],u,d-.12,f+1.3,.6,1.0,.03);sign(e.note||'EXIT',0,d-.12,f+2.38,2.0,.3);for(const[u,o,y,k]of glow(e))light(u,o,y,k,0)}
}
