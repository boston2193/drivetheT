import*as T from'three';import{Builder,M}from'../geo.js';
// What stands beside the two ends of the Orange Line besides houses. Places are metres of the southbound track and metres to its right (tools/build_orange_ends.py has the houses themselves).
const cyl=(a,h,n=16,b=a)=>new T.CylinderGeometry(a,b,h,n);
export function*sights(i,o){
  const{track,at,abs,sep,mats,con,iron,pnt,wal,Z,S0,S1,lamps}=o,B=new Builder(),G=(s,l)=>{const p=track.point(s,l);return Z.ground(p[0],p[2],[s,l])},here=s=>s>=S0&&s<S1;
  // ---- north: a dark green fence between us and the diesel track
  if(S0<0){for(let s=Math.max(S0,-3180);s<Math.min(S1,-420);s+=3){if(Z.bridge(s)||s>-2175&&s<-1972)continue;const l=-sep(s)-4.3,y=track.height(s)-.6;iron.box(.05,2.1,.05,abs(s,l,y+1.05),[.10,.26,.16]);iron.box(.03,1.75,2.96,abs(s+1.5,l,y+1.05),[.06,.19,.12])}yield;
    if(here(-2310)){// the depot of 1892: dark red brick, a steep slate roof, a round turret
      const s=-2314,l=11,y=G(s,l),br=[.62,.30,.24],sl=[.22,.23,.26];B.box(9,5,44,abs(s,l,y+2.5),br);const r=new T.CylinderGeometry(6.4,6.4,46,3).rotateX(Math.PI/2);r.scale(1,.8,1);pnt.add(r,abs(s,l,y+7),sl);B.add(cyl(2.6,9,20),abs(s-10,l-4.6,y+4.5),br);pnt.add(new T.ConeGeometry(3.3,5.4,20),abs(s-10,l-4.6,y+11.7),sl)}
    if(here(-1905)){// the stadium of the high school: a red track round a green field, with four masts of lamps
      const s=-1905,l=76,y=G(s,l)+.25,ring=(a,b,L,c,h)=>{const q=new T.Shape(),e=L/2-a;q.absarc(0,e,a,0,Math.PI);q.absarc(0,-e,a,Math.PI,Math.PI*2);if(b){const k=new T.Path();k.absarc(0,e,b,0,Math.PI);k.absarc(0,-e,b,Math.PI,Math.PI*2);q.holes.push(k)}pnt.add(new T.ShapeGeometry(q,20).rotateX(-Math.PI/2),abs(s,l,y+h),c)};ring(44,36,168,[.22,.05,.03],.04);ring(36,0,152,[.028,.095,.026],.05);for(let k=-50;k<=50;k+=10)pnt.box(48,.02,.14,abs(s+k,l,y+.08),[.8,.8,.78]);
      for(let k=0;k<7;k++)iron.box(1,.35,70,abs(s,l+47+k*.9,y+.5+k*.45),[2.6,2.6,2.6]);for(const u of[-52,52])for(const e of[-45,45]){iron.add(cyl(.18,24,10,.3),abs(s+u,l+e,y+12),[2,2,2]);iron.box(.4,2.2,4,abs(s+u,l+e,y+24),[3,3,3])}}
    if(here(-160)){for(let s=-330;s<172;s+=4){if(s>=S1)break;if(s>-376&&s<-262)continue;const y=G(s,7);wal.box(.25,3.6,4.02,abs(s+2,7.2,y+1.7),[.72,.68,.60]);wal.box(.4,3.8,.3,abs(s,7.2,y+1.8),[.62,.58,.51])}}}
  else{
    // ---- south: gantries and wires over the railway, and a low wall with a black fence between it and us
    const open=s=>!Z.decked(s,1);for(let s=Math.ceil(S0/33)*33;s<S1;s+=33){if(!open(s))continue;const l0=track.nec(s,2)-2.45,l1=-sep(s)-3.55,d=track.drop(s),c=[2.0,2.15,2.3];for(const l of[l0,l1])iron.box(.26,8.6+d,.26,at(s,l,3.7-d/2),c);for(const y of[6.5,7.5])iron.box(l1-l0,.12,.12,at(s,(l0+l1)/2,y-d),c);for(let x=l0+.6,k=0;x<l1;x+=1.2,k++)iron.box(.06,1.3,.06,at(s,x,7-d).multiply(M(0,0,0,0,0,k%2?.72:-.72)),c)}yield;
    for(let s=S0;s<S1;s+=3){const e=Math.min(3,S1-s);if(!open(s)||!open(s+3))continue;const l=-sep(s+1.5)-3.55,d=track.drop(s);con.box(.3,1+d,e+.02,at(s+1.5,l,-.15-d/2),[.74,.70,.62]);iron.box(.05,1.3,.05,at(s,l,.95),[.6,.6,.6]);for(const y of[.4,.95,1.55])iron.box(.035,.035,e+.02,at(s+1.5,l,y),[.6,.6,.6]);for(let k=0;k<7;k++)iron.box(.012,1.15,.012,at(s+k*.43,l,.95),[.6,.6,.6])}yield;
    {const w=new Builder();for(const k of[0,1,2])for(const y of[5.5,6.3])for(let s=S0;s<S1;s+=30){const e=Math.min(S1,s+30);if(!open(s)||!open(e))continue;w.sweep(track,[[-.016,y-.016],[0,y+.016],[.016,y-.016],[-.016,y-.016]],s,e,10,{lat:s=>track.nec(s,k),y:s=>-track.drop(s),col:[.9,.75,.6]})}yield w.mesh(mats.paint,false,false)}
    if(here(9990)){}
    if(here(10582)){// the Reggie Lewis Center: a folded roof in green and white
      const s=10582,l=-92,y=G(s,l)+13;for(let k=0;k<8;k++)for(const e of[-1,1])pnt.box(58,.3,9.4,abs(s-56+k*16+e*4,l,y+2.2,0).multiply(M(0,0,0,0,e*.5)),e>0?[.60,.66,.60]:[.74,.78,.74])}
    if(here(10701)){const s=10701,l=-175,y=G(s,l),c=[.80,.52,.38];B.add(cyl(2.4,38,8,2.9),abs(s,l,y+19),c);con.add(cyl(3.3,.8,8),abs(s,l,y+30),[.9,.86,.78]);B.add(cyl(1.7,6,8),abs(s,l,y+41),c);iron.add(new T.ConeGeometry(2.2,5,8),abs(s,l,y+46.5),[1.4,1.5,1.4])}
    if(here(11265)){for(let s=11176;s<11356;s+=12)for(const l of[-58,-76]){const y=G(s,l);for(const e of[-4,4])iron.box(.2,3.6,.2,abs(s+e,l,y+1.8),[1.6,1.6,1.6]);iron.box(11,.12,11,abs(s,l,y+4).multiply(M(0,0,0,0,0,.12)),[.10,.14,.30])}}
    if(here(11340)){// the old brewery beside the track, with its cream belt and its copper edge
      const s=11339,l=18,y=G(s,l);/* its wall runs a little askew to the track */for(const v of[4.2,8.4])con.box(.3,.5,75,abs(11342,10.33,y+v).multiply(M(0,0,0,.0293)),[1.1,1.02,.84]);iron.box(.7,.6,76,abs(11342,10.33,y+13.7).multiply(M(0,0,0,.0293)),[.55,1.15,.92]);
      const t=11410,L=-330,Y=G(t,L);B.add(cyl(5,24,20),abs(t,L,Y+12),[.72,.62,.5]);con.add(cyl(5.6,1.2,20),abs(t,L,Y+24.5),[.9,.86,.78]);iron.add(new T.ConeGeometry(4.6,9,20),abs(t,L,Y+29.6),[.9,1.1,1])}
    if(here(12375)){const s=12375,l=-44,y=G(s,l)+.2;pnt.box(26,.1,46,abs(s,l,y),[.82,.90,.95]);for(const e of[-1,1]){pnt.box(.15,1.1,46,abs(s,l+e*13,y+.55),[.85,.86,.86]);pnt.box(26,1.1,.15,abs(s+e*23,l,y+.55),[.85,.86,.86])}for(const e of[-1,1]){pnt.box(.22,.16,46.2,abs(s,l+e*13,y+1.15),[.62,.15,.02]);pnt.box(26.2,.16,.22,abs(s+e*23,l,y+1.15),[.62,.15,.02])}}
    if(here(12646)){const d=1.75,l=-sep(12646)/2,y=track.height(12646);con.add(cyl(d,5.4,28),abs(12646,l,y+2.1),[.92,.90,.84]);con.add(cyl(d+.15,.3,28),abs(12646,l,y+4.9),[.8,.77,.7])}
    if(here(11045)){const s=11045,l=52,y=G(s,l);B.box(2.6,30,2.6,abs(s,l,y+15),[.66,.40,.31]);B.box(3.3,2.2,3.3,abs(s,l,y+30),[.62,.37,.29])}
    if(here(12770)){const s=12776,l=-106,y=G(s,l);B.add(cyl(1.35,30,18,1.9),abs(s,l,y+15),[.74,.46,.36]);con.add(cyl(1.6,.8,18),abs(s,l,y+30),[.9,.86,.78])}
  }
  // the names of streets nobody drives on: lamps where a bridge crosses the trench
  yield B.mesh(mats.brick,true)}
