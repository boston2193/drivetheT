import*as T from'three';
import{Builder,M,rng}from'./geo.js';
import{buildWater,buildTrees,buildBuildings,GROUND}from'./city.js';
import{trackPiece}from'./outdoor.js';
import{makeTrain,ORANGE}from'./train.js';
import{makeLegacy}from'./fleets.js';
import{make700}from'./blue/t700.js';
import{Trolley,trolleyMats}from'./beacon/trolley.js';
import{line as MAPS}from'./interior.js';
import{stormWater}from'./rain.js';
import{weeds}from'./weeds.js';
import{PHONE}from'./phone.js';
// The other lines for the opening (js/montage.js): the Green Line on its arches beside the Museum of Science, the Blue Line between the beach and the marsh, and the trains that act in it.
// Fetched once the menu is up, and each thing is built the first time a picture needs it, while the screen is dark. So the page does not load any longer for it.
const WL=2.62,lin=(ox,oz,dx,dz,Y,sep)=>{const l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l,rx=-tz,rz=tx,P=(s,a=0,h=0)=>[ox+tx*s+rx*a,Y+h,oz+tz*s+rz*a];return{point:P,height:()=>Y,yT:()=>Y-.12,yaw:()=>Math.atan2(-tx,-tz),sep:()=>sep,frame:s=>{const p=P(s);return{x:p[0],y:Y,z:p[2],tx,tz,rx,rz,grade:0,k:0}},/* y: metres above the sea, not above the rails */w:(s,a,y)=>{const p=P(s,a);p[1]=y;return p},m:(s,a,y,ry=0)=>M(ox+tx*s+rx*a,y,oz+tz*s+rz*a,Math.atan2(-tx,-tz)+ry)}};
// real places, in metres from the middle of this map. The Blue Line one is the stretch by the water, set down where there is nothing else
export const ARCH=lin(67,-978,593,403,GROUND+8.6,4.1),SEA=lin(6150,-4700,.34,-.94,GROUND+2.3,4.3),MYS=lin(-206,-4116,0,-1,11.4,4.5);
const wires=(b,t,s0,s1,lat,h,step,side)=>{// poles, arms, the wire the trains touch and the one above it that carries it
  for(let s=s0;s<=s1;s+=step){const Y=t.height(s);for(const[l,a]of side){b.cyl?0:0;b.box(.20,h+1.9,.20,t.m(s,l,Y+(h+1.9)/2-.5),[1.4,1.5,1.5]);b.box(Math.abs(a-l),.07,.07,t.m(s,(a+l)/2,Y+h+.95),[1.3,1.3,1.3])}
    if(s+step<=s1)for(const l of lat){b.box(.030,.030,step,t.m(s+step/2,l,Y+h),[.5,.42,.36]);const n=6;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,y=q=>h+1.05-.75*(1-(2*q-1)**2),d=(y(v)-y(u)),L=step/n;b.box(.022,.022,Math.hypot(L,d),t.m(s+step*(u+v)/2,l,Y+(y(u)+y(v))/2).multiply(M(0,0,0,0,Math.atan2(d,L))),[.5,.42,.36]);if(i)b.box(.012,y(u)-h,.012,t.m(s+step*u,l,Y+(h+y(u))/2),[.4,.4,.4])}}}};
const strip=(b,t,s0,s1,rows,n,uv,col)=>{// a piece of land along the line: rows = [sideways, height, shade]; n pieces long, a little uneven
  const r=rng(5),J=Array.from({length:n+1},()=>rows.map(()=>[(r()-.5),(r()-.5)]));for(let i=0;i<n;i++)for(let j=0;j<rows.length-1;j++){const S=k=>s0+(s1-s0)*k/n,p=(k,q)=>{const[l,y,c,e=0]=rows[q];return t.w(S(k),l+J[k][q][0]*e*6,y+J[k][q][1]*e)},A=p(i,j),B=p(i,j+1),C=p(i+1,j+1),D=p(i+1,j),U=q=>[q[0]*uv,q[2]*uv];b.quad(A,B,C,D,[...U(A),...U(B),...U(C),...U(D)],col.map(v=>v*rows[j][2]))}};

export async function sets({scene,mats,U,hide,track}){
  const S={},cast={},R=rng(41),group=new T.Group();group.visible=false;scene.add(group);let tm=null;
  const sea=P=>{const w=buildWater({river:P},U,PHONE?256:512);w.position.y=WL;stormWater(w);const draw=w.onBeforeRender;let n=0;w.onBeforeRender=function(...a){if(n++%2)return;const h=hide().filter(o=>o&&o.visible);for(const o of h)o.visible=false;draw.apply(this,a);for(const o of h)o.visible=true};return w};
  const make={
    // the viaduct of 1912: a row of round arches over the old lock, an iron railing on top, wires over both tracks
    arch(){const G=new T.Group(),t=ARCH,c=new Builder(),ir=new Builder(),pn=new Builder(),H=t.height()-GROUND,SP=13.2,W=10.2,L0=-60,L1=780,CC=[.86,.80,.69];
      const sh=new T.Shape();sh.moveTo(-SP/2,-1.5);sh.lineTo(SP/2,-1.5);sh.lineTo(SP/2,H-.45);sh.lineTo(-SP/2,H-.45);sh.closePath();const o=new T.Path(),hw=SP/2-.95,y0=H-.45-1.05-hw*.78;o.moveTo(-hw,-1.5);for(let i=0;i<=18;i++){const a=Math.PI*(1-i/18);o.lineTo(Math.cos(a)*hw,y0+Math.sin(a)*hw*.78)}o.lineTo(hw,-1.5);o.closePath();
      // the hole reaches the ground: two legs and a curved beam instead of a hole in a plate
      const q=new T.Shape();q.moveTo(-SP/2,-1.5);q.lineTo(-hw,-1.5);for(let i=0;i<=18;i++){const a=Math.PI*(1-i/18);q.lineTo(Math.cos(a)*hw,y0+Math.sin(a)*hw*.78)}q.lineTo(hw,-1.5);q.lineTo(SP/2,-1.5);q.lineTo(SP/2,H-.45);q.lineTo(-SP/2,H-.45);q.closePath();
      const g=new T.ExtrudeGeometry(q,{depth:W,bevelEnabled:false});g.translate(0,0,-W/2);{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.22,u.getY(i)*.22)}
      for(let s=L0;s<L1;s+=SP)c.add(g,t.m(s+SP/2,-2.05,GROUND,Math.PI/2),CC);
      const mid=(L0+L1)/2,LL=L1-L0;for(const e of[-1,1]){const l=-2.05+e*(W/2+.02);c.box(.5,.42,LL,t.m(mid,l,GROUND+H-.55),[.96,.90,.78]);c.box(.34,.75,LL,t.m(mid,l,GROUND+H+.02),[.90,.84,.73]);for(let s=L0;s<L1;s+=SP){c.box(.62,1.05,1.0,t.m(s,l,GROUND+H+.05),[.95,.89,.78]);c.box(.3,H-1,1.1,t.m(s,l,GROUND+H/2-.7),[.90,.84,.73])}for(const y of[.72,1.18])ir.box(.05,.05,LL,t.m(mid,l,GROUND+H+y),[1.2,1.3,1.25]);for(let s=L0;s<L1;s+=2.2)ir.box(.05,.85,.05,t.m(s,l,GROUND+H+.80),[1.2,1.3,1.25])}
      wires(pn,t,L0+10,L1-10,[0,-4.1],5.3,27,[[3.0,0],[-7.1,-4.1]]);
      G.add(c.mesh(mats.concrete),ir.mesh(mats.iron),pn.mesh(mats.iron));for(let s=L0;s<L1;s+=140)G.add(trackPiece(t,mats,s,Math.min(L1,s+140),[{lat:()=>0},{lat:()=>-4.1}]));
      const P=[];for(const[s,l]of[[268,7.5],[700,7.5],[700,-52],[640,-88],[560,-96],[470,-74],[400,-92],[350,-84],[268,-60]]){const q=t.w(s,l,0);P.push(q[0],q[2])}G.add(sea(P));
      const e=new Builder();for(const[a,b]of[[[268,-60],[350,-84]],[[350,-84],[400,-92]],[[400,-92],[470,-74]],[[470,-74],[560,-96]],[[560,-96],[640,-88]],[[640,-88],[700,-52]],[[268,7.5],[700,7.5]],[[268,-60],[268,7.5]],[[700,-52],[700,7.5]]]){const p=t.w(...a,WL+.1),q=t.w(...b,WL+.1),d=Math.hypot(q[0]-p[0],q[2]-p[2]);e.box(.7,1.1,d+.5,M((p[0]+q[0])/2,WL+.05,(p[2]+q[2])/2,Math.atan2(p[0]-q[0],p[2]-q[2])),[.78,.74,.66])}G.add(e.mesh(mats.granite||mats.concrete));
      const Lf=[];for(let i=0;i<60;i++){const s=250+R()*470,l=-98-R()*40,p=t.w(s,l,0);Lf.push([p[0],p[2],.7+R()*.6])}G.add(buildTrees(Lf));return G},
    // a low bank with two tracks, the marsh grass on one side, a beach and the open sea on the other
    sea(){const G=new T.Group(),t=SEA,gr=new Builder(),sa=new Builder(),pn=new Builder(),st=new Builder(),Y=t.height(),L0=-420,L1=560;
      strip(gr,t,-1500,1900,[[-1200,GROUND+.7,.9],[-60,GROUND+.85,.95,.3],[-16,GROUND+1.0,1,.25],[-9.5,Y-.55,.95,.08],[-7.3,Y-.50,.8]],120,.12,[.50,.54,.27]);strip(gr,t,-1500,1900,[[3.0,Y-.50,.8],[6.0,Y-.62,.95,.08],[12,GROUND+1.3,1,.3],[19,GROUND+1.75,1.05,.5],[25,GROUND+1.5,1,.45]],120,.12,[.95,.90,.66]);
      strip(sa,t,-1500,1900,[[24,GROUND+1.55,1.02,.4],[34,GROUND+1.25,1.05,.12],[56,GROUND+.78,1.0,.10],[68,GROUND+.56,.80,.16],[78,GROUND+.36,.56,.16],[120,GROUND-.6,.45]],260,.10,[1.55,1.34,1.0]);
      wires(pn,t,L0,L1,[0,-4.3],4.75,42,[[3.3,0],[-7.6,-4.3]]);
      const F=new T.Group();for(const l of[7.0,-11.2]){for(let s=L0;s<L1;s+=3)st.box(.06,1.9,.06,t.m(s,l,Y+.35),[1.1,1.15,1.15]);for(const y of[1.28,.35,-.5])st.box(.045,.045,L1-L0,t.m((L0+L1)/2,l,Y+y),[1.1,1.15,1.15])}
      G.add(gr.mesh(mats.ground),sa.mesh(mats.sand||mats.ground),pn.mesh(mats.iron),st.mesh(mats.iron),F);for(let s=L0;s<L1;s+=140)G.add(trackPiece(t,mats,s,Math.min(L1,s+140),[{lat:()=>0},{lat:()=>-4.3}]));
      const P=[];for(const[s,l]of[[-2600,62],[3800,62],[3800,5200],[-2600,5200]]){const q=t.w(s,l,0);P.push(q[0],q[2])}G.add(sea(P));
      const L=[];for(let i=0;i<(PHONE?1500:5200);i++){const s=-170+R()*370,k=R(),l=k<.34?9+R()*17:-13-R()*R()*60,p=t.w(s,l,l>0?Y-.62+(l-6)/13*(GROUND+1.6-Y+.62):GROUND+.85);if(l>8&&l<26||l<-12)L.push([p[0],p[1]-.05,p[2],.35+R()*R()*.85])}G.add(weeds(L,{far:170,cell:60}));
      // the apartment houses along the beach, farther up; they stand across the line from the sea
      const Bl=[],box=(s,l,w,d,h,k)=>{const q=[[0,0],[w,0],[w,d],[0,d]].map(([a,b])=>t.w(s+a,l-b,0)).flatMap(p=>[p[0],p[2]]);Bl.push([k,h,0,...q])};for(const[s,l,w,d,h,k]of[[300,-34,46,18,27,1],[362,-40,38,20,42,2],[418,-30,52,18,24,0],[500,-44,40,22,54,2],[570,-30,60,18,30,1],[655,-52,44,22,66,2],[730,-34,60,20,33,0],[820,-44,52,20,48,1],[900,-40,70,22,36,2],[-180,-46,50,20,36,1],[-250,-40,44,20,27,2],[-330,-52,56,22,54,0],[-420,-38,60,20,33,1],[-520,-46,60,22,45,2],[-95,-70,44,16,14,0],[120,-120,40,16,12,0],[40,-150,46,18,13,0],[200,-130,40,18,15,1],[-60,-170,50,18,12,0]])box(s,l,w,d,h,k);G.add(buildBuildings(Bl,U));
      const Lt=[];for(let i=0;i<70;i++){const s=-260+R()*900,l=-62-R()*120,p=t.w(s,l,0);Lt.push([p[0],p[2],.55+R()*.6])}G.add(buildTrees(Lt));return G}};
  const troll=(types,dest,line,dir)=>{tm??=trolleyMats({});const t=new Trolley(tm,{cars:types.length,types,dir,num:{7:3655,8:3812,9:3923,10:4001}[types[0]],dest,line});t.mats=tm;return t};
  const actors={
    1900:()=>makeTrain(track,{dest:'ASHMONT',first:1922,seed:5}),1800:()=>makeLegacy(track,{series:1800,dest:'BRAINTREE',first:1820,seed:5}),1700:()=>makeLegacy(track,{series:1700,dest:'ASHMONT',first:1726,seed:6}),1500:()=>makeLegacy(track,{series:1500,dest:'BRAINTREE',first:1512,seed:9}),
    1400:()=>makeTrain(MYS,{dest:'OAK GROVE',first:1452,seed:7,spec:ORANGE}),700:()=>make700(SEA,{dest:'BOWDOIN',first:729,seed:4}),701:()=>make700(SEA,{dest:'WONDERLAND',first:745,seed:6}),
    7:()=>troll([7,8],'HEATH ST','E',-1),8:()=>troll([8,7],'MEDFORD/TUFTS','E',1),9:()=>troll([9,9],'UNION SQUARE','D',-1),10:()=>troll([10],'MEDFORD/TUFTS','E',-1)};
  const set=k=>{if(!S[k]){S[k]=make[k]();group.add(S[k])}return S[k]};
  const actor=k=>{if(!cast[k]){const{orange,blue}=MAPS;const t=cast[k]=actors[k]();Object.assign(MAPS,{orange,blue});t.group.visible=false;scene.add(t.group)}return cast[k]};
  const off=()=>{group.visible=false;for(const k in S)S[k].visible=false;for(const k in cast)cast[k].group.visible=false};
  // off for a ride: what was only here for the opening goes, and is built again if you come back
  const drop=()=>{off();for(const k in S){S[k].traverse(o=>o.geometry?.dispose());group.remove(S[k]);delete S[k]}for(const k in cast){scene.remove(cast[k].group);if(+k<1500)cast[k].group.traverse(o=>o.geometry?.dispose());delete cast[k]}};
  return{group,set,actor,off,drop,cast,night:n=>{if(tm&&tm.win)tm.win.emissiveIntensity=n=='night'?.85:n=='sunset'?.9:.10}};
}
