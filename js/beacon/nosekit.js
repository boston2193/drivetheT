// Small hardware on the front of a trolley, from photos: the coupler with its two boxes of contacts, the ribs of the bumper, lamps in their rings, the big wiper.
// b: the Bufs, h: half the length of the section (the tip of the nose is at z = -h)
import*as T from'three';import{M}from'../geo.js';
const U=[0,0,1,0,1,1,0,1],ST=[.30,.27,.22],DK=[.030,.031,.033],RU=[.13,.105,.080];
// hangs low in front of the bumper: two cast cheeks with a hook between, a wide steel lid, a black box of contacts on either side with its screws
export function coupler(b,h,{y=.33,z=-.50}={}){const d=b.dark,Z=z-h,bx=(x,Y,q,w,hh,e,c)=>d.box(x,Y-hh/2,Z+q,w,hh,e,0,c);bx(0,y,.34,.16,.14,.62,DK);
  for(const s of[-1,1]){bx(s*.095,y,0,.045,.20,.20,ST);bx(s*.065,y+.085,-.01,.07,.035,.18,ST);bx(s*.065,y-.085,-.01,.07,.035,.18,RU);bx(s*.205,y-.005,.02,.125,.235,.20,DK);for(let i=0;i<4;i++)for(const e of[-.045,.045])d.add(new T.SphereGeometry(.0085,6,4),M(s*.205+e,y-.095+i*.06,Z-.082),[.42,.41,.38]);d.add(new T.CylinderGeometry(.017,.017,.03,8),M(s*.10,y+.055,Z-.108,0,Math.PI/2),[.34,.31,.26]);
    d.bar([s*.16,y+.13,Z+.05],[s*.19,y+.24,Z+.18],.013,DK,6);d.bar([s*.19,y+.24,Z+.18],[s*.12,y+.24,Z+.42],.013,DK,6)}
  bx(0,y+.128,.01,.50,.022,.17,ST);bx(0,y,.05,.12,.15,.05,[.012,.012,.012]);d.box(-.035,y-.055,Z-.055,.085,.085,.13,.5,RU);d.add(new T.CylinderGeometry(.030,.034,.10,10),M(.02,y-.145,Z-.01),RU)}
// one rib of a bumper: zf(x) = how far back its face is, w = half as wide
export function rib(b,h,zf,w,y,hh,c,deep=.07,N=14){const k=x=>zf(x)-h,d=b.dark;for(let i=0;i<N;i++){const a=w-2*w*i/N,e=w-2*w*(i+1)/N,A=[a,y,k(a)],B=[e,y,k(e)],C=[e,y+hh,k(e)],D=[a,y+hh,k(a)],q=p=>[p[0],p[1],p[2]+deep];d.quad(A,B,C,D,U,c);d.quad(D,C,q(C),q(D),U,c.map(v=>v*1.5));d.quad(q(A),q(B),B,A,U,c.map(v=>v*.5))}}
// a round lamp: bright ring, dark gap, glass that bulges
export function ringLamp(b,x,y,z,r,c,rim=[.50,.50,.49]){const d=b.dark;d.add(new T.CylinderGeometry(r*1.34,r*1.38,.03,24),M(x,y,z+.006,0,Math.PI/2),[.02,.02,.021]);d.add(new T.TorusGeometry(r*1.13,r*.12,8,26),M(x,y,z-.012),rim);b.lamp.add(new T.SphereGeometry(r*1.06,18,8,0,Math.PI*2,0,1.05),M(x,y,z+r*.46,0,-Math.PI/2),c)}
// lamps in pots of their own on the edge of the roof
export function pod(b,x,y,z,r,c){const d=b.dark;d.add(new T.CylinderGeometry(r*1.12,r*.86,.15,18),M(x,y,z+.075,0,Math.PI/2),[.34,.35,.35]);d.add(new T.TorusGeometry(r*1.05,r*.16,7,22),M(x,y,z),[.52,.53,.52]);b.lamp.add(new T.SphereGeometry(r,16,8,0,Math.PI*2,0,1.2),M(x,y,z+r*.30,0,-Math.PI/2),c);d.box(x,y-r*1.9,z+.07,.035,r*1.3,.05,0,[.22,.23,.23])}
// a wiper on two rods: from its axle a to the end e, both [x, y]; zf(x,y): the glass
export function wiper(b,h,zf,a,e,blk=[.014,.014,.015]){const P=(k,o,p=0)=>{const x=a[0]+(e[0]-a[0])*k+p,y=a[1]+(e[1]-a[1])*k+p*.5;return[x,y,Math.min(zf(x,y),zf(x,y-.02))-h-o]},d=b.dark;for(const p of[-.018,.018])d.bar(P(0,.055,p),P(.66,.048,p),.0070,blk,5);d.bar(P(.32,.024),P(1,.024),.0095,blk,5);d.bar(P(.34,.034),P(.98,.034),.0055,[.10,.10,.10],4);d.add(new T.CylinderGeometry(.032,.036,.07,12),M(...P(0,.02),0,Math.PI/2),[.03,.03,.03]);d.add(new T.SphereGeometry(.014,7,5),M(...P(0,.062)),[.30,.30,.29])}
