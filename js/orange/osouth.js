import*as T from'three';import{Builder,M,loft,rng}from'../geo.js';import{GROUND,OUT0,OUT1,OUT2,END}from'./otrack.js';
// The two open cuts at the south end: beside the Turnpike before Back Bay, and the Southwest Corridor at Massachusetts Avenue.
// Where the tracks, walls, bridges and lanes lie comes from OpenStreetMap (tools/build_orange.py); looks after the 3D view on Google Maps, nothing copied from it.
export const RISE=9125;// from here on the tunnel under the park stands higher than the street
export const left=s=>s<OUT1?s<7956?23.5:6.5:s<OUT2?0:29,right=s=>s<OUT1?45:4.4;
const cutL=(s,track)=>s<OUT1?-left(s):s<OUT2?-track.sep(s)-3.4:-29,cutR=s=>s<OUT1?45:s<OUT2?3.4:4.4;
// the outline of a cut, for the hole in the ground
export function outline(track,which){const S=which?[RISE,OUT2-.02,OUT2,END]:[OUT0-1,7955.98,7956.02,OUT1+.5],R=[],L=[];for(let k=0;k<S.length-1;k++){const n=Math.max(1,Math.ceil((S[k+1]-S[k])/9));for(let i=0;i<=n;i++){const s=S[k]+(S[k+1]-S[k])*i/n,q=k==0?Math.min(s,S[1]-.001):k==S.length-2?Math.max(s,S[k]+.001):s,u=track.point(s,cutR(q)),v=track.point(s,cutL(q,track));R.push(new T.Vector2(u[0],u[2]));L.unshift(new T.Vector2(v[0],v[2]))}}return[...R,...L]}
export function buildSouth({track,mats,G,at,abs,B,pieces,trackPiece}){
  const{con,iron,asp,pnt,grs,pav,gravel,brick}=B,sep=s=>track.sep(s),up=s=>GROUND-track.height(s),CC=[.80,.76,.68],ink=new Builder(),glass=new Builder(),r=rng(930);
  const box=(b,w,h,d,s,l,y,c,ry=0)=>b.box(w,h,d,at(s,l,y,ry),c);
  // a retaining wall you look at from inside the cut. g = 1 on the right, -1 on the left
  const wall=(a,b,l,g,top=1.05,c=CC)=>{loft(con,track,s=>{const x=l(s),t=up(s)+top,q=[[x,-.6,.55],[x,.7,.8],[x,t],[x+g*.45,t],[x+g*.45,up(s)-.1]];return g>0?q:q.reverse()},a,b,5,{uv:.22,col:c,tint:(s,x,y)=>.74+.26*Math.abs(Math.sin(s*.171)*Math.sin(s*.043+1))});for(let s=a+4;s<b;s+=8){const t=up(s)+top;box(con,.18,t+.5,.6,s,l(s)-g*.07,(t-.6)/2,[.66,.62,.55])}};
  // the end of a cut: concrete with mouths in it; what lies behind is dark
  const mouth=(s,l0,l1,holes,back,top=1.2)=>{const t=up(s)+top,sh=new T.Shape([[l1,-.9],[l1,t],[l0,t],[l0,-.9]].map(q=>new T.Vector2(...q)));for(const[a,b,h,real]of holes){sh.holes.push(new T.Path([[b,-.8],[b,h],[a,h],[a,-.8]].map(q=>new T.Vector2(...q))));if(!real)ink.box(b-a+.6,h+1.6,.2,at(s+back*2.2,(a+b)/2,h/2-.3),[.010,.010,.009]);if(!real)for(const x of[a,b])con.box(.3,h+1.2,2.2,at(s+back*1.1,x,h/2-.4),[.22,.21,.19]);if(!real)con.box(b-a,.3,2.2,at(s+back*1.1,(a+b)/2,h+.1),[.25,.24,.21])}
    const m=new T.Mesh(new T.ShapeGeometry(sh),Object.assign(mats.concrete.clone(),{vertexColors:false,side:T.DoubleSide}));m.applyMatrix4(at(s,0,0));m.receiveShadow=true;G.add(m)};
  const ours=s=>[-sep(s)-2.08,2.08,4.35,1];
  // ================= beside the Turnpike
  const a=OUT0,z=OUT1;
  loft(gravel,track,()=>[[-23.5,-.58],[13.4,-.58]],a-1,7956,8,{uv:.45,col:[.78,.75,.70]});loft(gravel,track,()=>[[-6.5,-.58],[13.4,-.58]],7956,z+1,8,{uv:.45,col:[.78,.75,.70]});
  wall(a,7956,()=>-23.5,-1);wall(7956,z,()=>-6.5,-1);wall(a,z,()=>44,1,1.05,[.86,.82,.74]);
  mouth(a,-24,45,[[-22.9,-7.4,5.1],ours(a),[3.5,12.4,5.1],[14.2,43,5.3]],-1);mouth(z,-7,45,[ours(z),[3.9,12.6,5.1],[14.2,43,5.3]],1);mouth(7956,-23.6,-6.4,[[-22.7,-7.6,5.1]],1);
  // eight lanes, a hard shoulder on both sides, concrete barriers
  loft(asp,track,()=>[[13.4,-.30],[28.2,-.22],[44,-.30]],a-1,z+1,8,{uv:.12,col:[1.25,1.25,1.25]});
  for(const l of[15.5,26.9,29.6,41.2])loft(pnt,track,()=>[[l-.07,-.215-.004*Math.abs(l-28.2)],[l+.07,-.215-.004*Math.abs(l-28.2)]],a,z,8,{col:l==26.9||l==29.6?[.85,.62,.12]:[.85,.85,.82]});
  for(const l of[19.3,23.1,33.5,37.3])for(let s=a+3;s<z-3;s+=12)loft(pnt,track,()=>[[l-.07,-.205-.004*Math.abs(l-28.2)],[l+.07,-.205-.004*Math.abs(l-28.2)]],s,s+3.2,4,{col:[.85,.85,.82]});
  for(const l of[13.9,28.25,43.2])loft(con,track,()=>[[l+.32,-.35,.6],[l+.30,-.1,.8],[l+.12,.12],[l+.09,.82],[l-.09,.82],[l-.12,.12],[l-.30,-.1,.8],[l-.32,-.35,.6]].reverse(),a,z,6,{uv:.25,col:[.98,.94,.86]});
  // lamp posts down the middle, and green signs with places to go instead
  for(let s=a+26;s<z-20;s+=52){iron.add(new T.CylinderGeometry(.09,.15,9.6,10),at(s,28.25,5.3),[3,3,3]);for(const e of[-1,1]){iron.box(3.6,.09,.09,at(s,28.25+e*1.8,10.05),[3,3,3]);iron.box(.9,.13,.34,at(s,28.25+e*3.6,10.0),[2.4,2.4,2.4])}}
  // Berkeley Street and Columbus Avenue stand on walls between the tracks and on the barriers
  for(const l of[2.95,13.9,28.25])con.box(.85,up(7983)+.2,17,at(7983,l,up(7983)/2-.4),[.84,.79,.70]);for(const[s,l]of[[8118.5,3.1],[8108.5,13.9],[8095.5,28.25]])con.box(.85,up(s)+.2,13,at(s,l,up(s)/2-.4,-.75),[.84,.79,.70]);
  // concrete slats over the railway after Berkeley Street, as in the view from above
  for(let s=7999;s<8076;s+=3.4)con.box(9.6,.5,.7,at(s,8.1,up(s)+.1),[.86,.82,.74]);for(const l of[3.35,12.8])loft(con,track,s=>[[l+.25,up(s)-.35],[l+.25,up(s)+.45],[l-.25,up(s)+.45],[l-.25,up(s)-.35],[l+.25,up(s)-.35]].reverse(),7997,8078,8,{uv:.25,col:[.86,.82,.74]});for(let s=7999;s<8076;s+=13.6)con.box(.5,up(s)+.4,.5,at(s,3.0,up(s)/2-.3),[.80,.76,.68]);
  // ================= up from under the park
  loft(grs,track,s=>{const g=up(s)+.03,t=Math.max(up(s)+.08,4.85),k=(t-g)*2.2+.4;return[[-sep(s)-3.5-k,g],[-sep(s)-3.5,t],[3.5,t],[3.5+k,g]]},RISE-6,OUT2+.5,6,{uv:.12,col:[1,.95,.85]});
  // ================= Massachusetts Avenue to Ruggles: our two tracks, and the three of the railway to the left
  const A=OUT2,Z=END,nec=s=>{const L=[[9262,-15.4],[9450,-12.2],[9600,-7],[9868,-9.5],[10000,-10]];for(let i=1;i<L.length;i++)if(s<=L[i][0]){const[p,q]=[L[i-1],L[i]];return q[1]+(p[1]-q[1])*(q[0]-s)/(q[0]-p[0])}return-10};
  loft(gravel,track,()=>[[-29,-.58],[4.4,-.58]],A-1,Z+1,8,{uv:.45,col:[.78,.75,.70]});wall(A,Z,()=>4.0,1,1.05);wall(A,Z,()=>-28.6,-1,1.05);mouth(A,-29,4.4,[[-27.6,-sep(A)-3.2,5.1],ours(A)],-1,3.4);mouth(Z,-29,4.4,[[-28,3.4,6.0]],1,5);
  // dark ribbed noise walls by the platform, a plain fence further on
  const rib=(p,q,l,g,h)=>{loft(con,track,s=>{const x=l(s),k=[[x,-.5,.5],[x,h],[x+g*.3,h],[x+g*.3,-.5,.5]];return g>0?k:k.reverse()},p,q,5,{uv:.3,col:[.34,.30,.26]});for(let s=p+.3;s<q;s+=.62)con.box(.09,h+.3,.16,at(s,l(s)-g*.05,h/2-.15),[.42,.37,.32])};
  rib(9384,9500,()=>3.4,1,4.6);rib(A+2,9500,s=>-sep(s)-1.95-(s<9440?0:(s-9440)/60*.0),-1,3.3);
  // wires over the railway: gantries on slim posts
  const wires=(p,q,x0,x1,L)=>{for(let s=p;s<q;s+=43){const l0=x0(s),l1=x1(s);for(const l of[l0,l1])iron.box(.24,8.4,.24,at(s,l,3.7),[2.4,2.4,2.4]);for(const y of[6.6,7.5])iron.box(l1-l0,.12,.12,at(s,(l0+l1)/2,y),[2.4,2.4,2.4]);for(let x=l0+.6;x<l1;x+=1.2)iron.box(.06,1.1,.06,at(s,x,7.05).multiply(M(0,0,0,0,0,x%2.4<1.2?.7:-.7)),[2.4,2.4,2.4])}
    for(const l of L)for(const y of[5.6,6.4])iron.sweep(track,[[-.016,y-.016],[0,y+.016],[.016,y-.016],[-.016,y-.016]],p,q,10,{lat:l,col:[1.2,1,.8]})};
  const lerpL=P=>s=>{for(let i=1;i<P.length;i++)if(s<=P[i][0]){const[p,q]=[P[i-1],P[i]];return q[1]+(p[1]-q[1])*(q[0]-s)/(q[0]-p[0])}return P[P.length-1][1]};
  wires(9392,9950,()=>-28.1,s=>nec(s)-.3,[[[9290,-17.8],[9450,-14.9],[9600,-9.4],[9868,-13.4]],[[9290,-21.6],[9450,-18.6],[9600,-13.1],[9868,-22.9]],[[9290,-24.9],[9450,-21.7],[9600,-16.4],[9868,-26.9]]].map(lerpL));
  wires(a+8,7955,()=>-22.9,()=>-7.6,[()=>-9.6,s=>-13.5-2.3*Math.max(0,(s-7800)/156),s=>-17.3-2.7*Math.max(0,(s-7800)/156)]);
  // the station: a long low house of brown brick over the tracks, with a grid of glass at the avenue
  {const p=9262,q=9382,c=-7.05,w=21.1,Y=4.95,br=[.50,.36,.29];con.box(w,.5,q-p,at((p+q)/2,c,Y),[.62,.58,.52]);
    for(const l of[c-w/2,c+w/2])for(let s=p;s<q;s+=30){brick.box(.4,4.6,30,at(s+15,l,Y+2.5),br);for(let i=0;i<4;i++)ink.box(.46,1.0,4.6,at(s+4+i*7.4,l,Y+3.4),[.05,.07,.09])}for(const s of[p,q])brick.box(w+.4,4.6,.4,at(s,c,Y+2.5),br);con.box(w+1.2,.45,q-p+1.2,at((p+q)/2,c,Y+4.95),[.86,.82,.74]);
    // white steel trusses stand out above the roof of the hall
    for(let s=p+8;s<p+58;s+=8.2){for(const y of[Y+5.6,Y+8.2])iron.box(w-1,.2,.2,at(s,c,y),[7,7,7]);for(let x=-9;x<9.5;x+=2.25)iron.box(.13,3.1,.13,at(s,c+x,Y+6.9).multiply(M(0,0,0,0,0,(Math.round((x+9)/2.25)%2?.72:-.72))),[7,7,7])}
    glass.box(w-3,3.0,50,at(p+33,c,Y+6.9),[1,1,1]);con.box(w-1,.3,52,at(p+33,c,Y+8.5),[.95,.93,.88]);
    // a wall with columns along the railway, and the right-hand wall down to the trains
    for(let s=p+4;s<q;s+=9.2)for(const l of[c-w/2+.3,3.2])con.box(.75,Y+.6,.9,at(s,l,Y/2-.3),[.74,.69,.60]);
    // the ramps and stairs that lead off towards Camden Street
    brick.box(9,3.2,16,at(q+7,c-1.5,Y+1.8),br);con.box(9.2,.3,16.2,at(q+7,c-1.5,Y+.1),[.7,.66,.6]);con.box(9.6,.35,16.6,at(q+7,c-1.5,Y+3.5),[.86,.82,.74])}
  // the footbridge at Camden Street, and the busway in front of Ruggles
  {const s=9600,y=up(s)+4.3,W=[5,5.2,5.4];con.box(52,.4,3.6,at(s,-11,y),[.92,.88,.8]);for(const e of[-1.75,1.75]){for(const h of[.2,1.35,2.6])iron.box(52,.12,.12,at(s+e,-11,y+h),W);for(let x=-26;x<=26;x+=2.6)iron.box(.1,2.5,.1,at(s+e,-11+x,y+1.4),W)}for(const l of[14.4,3.6+1.5,-6.7,-31,-36])con.box(1,y+.8,1.6,at(s,l,y/2-.4),[.86,.80,.70]);for(const e of[-1,1])for(let i=0;i<6;i++)con.box(3.4,.4,2.4,at(s+(e>0?2.6+i*2.2:-2.6-i*2.2),e>0?15.6:-37.6,y-.2-i*.72),[.92,.88,.8])}
  {const s=9858,y=up(s)+4.6;con.box(60,1.1,7.4,at(s,-12,y),[.92,.88,.8]);for(const e of[-3.6,3.6])con.box(60,1.2,.3,at(s+e,-12,y+.9),[.95,.92,.86]);for(const l of[5.4,-7,-19,-30.5])con.box(1.3,y+.4,5,at(s,l,y/2-.4),[.86,.80,.70])}
  // Ruggles: the platform of the railway, and the station's long glass vault
  {const p=9722,q=9958,l=lerpL([[9720,-18.2],[9960,-19.6]]);loft(con,track,s=>[[l(s)-2.6,-.5],[l(s)-2.6,1.2],[l(s)+2.6,1.2],[l(s)+2.6,-.5]],p,q,8,{uv:.25,col:[.95,.92,.86]});for(let s=p+8;s<q;s+=12){iron.add(new T.CylinderGeometry(.11,.11,3.1,10),at(s,l(s),2.7),[5,5,5]);con.box(4.6,.16,11.6,at(s,l(s),4.35),[.9,.88,.84])}
    const S=END+48,c=-12;brick.box(46,15,90,at(END-12,c,up(END)+11.5).multiply(M(0,0,-51)),[.62,.42,.33]);const g=new T.CylinderGeometry(9,9,90,28,1,false,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateY(Math.PI/2);glass.add(g.clone(),at(END-12,c,up(END)+19).multiply(M(0,0,-51)),[1,1,1]);for(let i=0;i<=15;i++)iron.add(new T.TorusGeometry(9.05,.14,5,28,Math.PI),at(END-12,c,up(END)+19).multiply(M(0,0,-6-i*6)),[6,6,6])}
  // ---- our own track
  const sb=()=>0,nb=s=>-sep(s);for(const[p,q]of[[OUT0,OUT1],[OUT2,END]])for(let s=p;s<q;s+=120)pieces.add(trackPiece(track,mats,s,Math.min(q,s+120),[{lat:sb,third:'sb'},{lat:nb,third:'nb'}]),s,s+120,700);
  G.add(ink.mesh(new T.MeshBasicMaterial({vertexColors:true}),false,false),glass.mesh(new T.MeshStandardMaterial({color:0x8fa9b2,roughness:.12,metalness:.35,vertexColors:true,envMapIntensity:1.3}),false));
  // where the trees and lamps of the park go
  const park=[],lamps=[];for(let s=8352;s<9240;s+=11.5){for(const l of[-15.5,-24,7.5]){const p=track.point(s+r()*5,l+r()*3);if(r()<.8)park.push([p[0],p[2]])}}
  return{park}}
// ---- the cars on the roads
export const carGeometry=()=>{const g=new Builder();g.box(1.8,.62,4.4,M(0,.62,0));g.add(new T.CylinderGeometry(1.0,1.28,.55,4,1).rotateY(.785).scale(1,1,1.55),M(0,1.2,.15),[.05,.06,.07]);for(const x of[-.8,.8])for(const z of[-1.35,1.35])g.add(new T.CylinderGeometry(.33,.33,.2,10).rotateZ(1.571),M(x,.33,z),[.02,.02,.02]);return g.geometry()};
export const PAINT=[0x111214,0x9da2a6,0xd9dadb,0x34383d,0x5b1a1c,0x1f2f4a,0x6e7376,0xe6e6e2];
export class Traffic{
  // lanes = [{len, v, at(d) -> [x,y,z,yaw]}]
  constructor(lanes){const r=rng(4242);this.L=[];const big=[];for(const l of lanes)for(let d=r()*30;d<l.len;d+=l.gap*(.55+r()*1.1))(r()<.11?big:this.L).push({l,d,v:l.v*(.96+.08*r())});this.big=big;this.g=new T.Group();
    const lampG=(w,z,h)=>{const b=new Builder();for(const x of[-w,w]){b.box(.34,.13,.04,M(x,h,-z),[7,6.4,5]);b.box(.34,.12,.04,M(x,h+.06,z),[3.2,.10,.05])}return b.geometry()},truck=(()=>{const b=new Builder();b.box(2.5,2.7,9.2,M(0,2.35,1.2),[.92,.92,.9]);b.box(2.4,2.2,2.2,M(0,1.75,-4.9),[.5,.5,.5]);b.box(2.2,.8,.05,M(0,2.3,-6.02),[.04,.05,.06]);b.box(2.2,.5,11,M(0,.8,.3),[.06,.06,.06]);for(const x of[-1.05,1.05])for(const z of[-4.7,2.6,4.2])b.add(new T.CylinderGeometry(.5,.5,.32,12).rotateZ(1.571),M(x,.5,z),[.02,.02,.02]);return b.geometry()})();
    const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.3}),lm=new T.MeshBasicMaterial({vertexColors:true}),c=new T.Color(),mk=(g,q,h)=>{const m=new T.InstancedMesh(g,mt,Math.max(1,q.length)),k=new T.InstancedMesh(h,lm,Math.max(1,q.length));q.forEach((_,i)=>m.setColorAt(i,c.setHex(g==truck?[0xffffff,0xf2efe6,0xd8d6cf,0xc9a24a,0x9fb4c4][r()*5|0]:PAINT[r()*PAINT.length|0])));m.castShadow=false;m.frustumCulled=k.frustumCulled=false;this.g.add(m,k);return[m,k]};
    this.a=mk(carGeometry(),this.L,lampG(.62,2.21,.72));this.b=mk(truck,big,lampG(.85,6.05,.95));this.m=new T.Matrix4();this.e=new T.Euler();this.q=new T.Quaternion();this.o=new T.Vector3(1,1,1);this.p=new T.Vector3();this.step(0)}
  step(dt){for(const[L,M_]of[[this.L,this.a],[this.big,this.b]]){L.forEach((c,i)=>{c.d+=c.v*dt;if(c.d>c.l.len)c.d-=c.l.len;const p=c.l.at(c.d);this.m.compose(this.p.set(p[0],p[1],p[2]),this.q.setFromEuler(this.e.set(p[4]||0,p[3],0,'YXZ')),this.o);for(const m of M_)m.setMatrixAt(i,this.m)});for(const m of M_)m.instanceMatrix.needsUpdate=true}}
}
// lanes on the elevated highways: the pieces of road that follow on from one another, joined up
export function highwayLanes(roads,near){const W=roads.filter(r=>r[1]&&r[0]>=12.5&&Math.max(...r.filter((_,i)=>i>3&&(i-4)%3==0))>4),k=(x,z)=>Math.round(x)+','+Math.round(z),from=new Map(),used=new Set(),o=[];W.forEach((r,i)=>from.set(k(r[2],r[3]),i));const ends=new Set(W.map(r=>k(r[r.length-3],r[r.length-2])));
  const go=i=>{const P=[];let w=99;while(i!=null&&!used.has(i)){used.add(i);const r=W[i];w=Math.min(w,r[0]);for(let j=2;j<r.length;j+=3)if(!P.length||j>2)P.push([r[j],r[j+1],r[j+2]]);i=from.get(k(P[P.length-1][0],P[P.length-1][1]))}return[P,w]};
  const starts=[...W.keys()].filter(i=>!ends.has(k(W[i][2],W[i][3])));for(const i of[...starts,...W.keys()]){if(used.has(i))continue;const[P,w]=go(i),D=[0];for(let j=1;j<P.length;j++)D.push(D[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));const len=D[D.length-1];if(len<240||!P.some(p=>near(p[0],p[1])))continue;
    for(const f of[-1,0,1]){const off=f*(w-2.6)/3;o.push({len,v:21+f*2.5,gap:44,at:d=>{let a=0,b=D.length-1;while(b-a>1){const m=a+b>>1;D[m]>d?b=m:a=m}const t=(d-D[a])/(D[b]-D[a]||1),p=P[a],q=P[b],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;return[p[0]+dx*t-dz/l*off,GROUND+.29+p[2]+(q[2]-p[2])*t,p[1]+dz*t+dx/l*off,Math.atan2(-dx,-dz),Math.atan2(q[2]-p[2],l)]}})}}return o}
export const pikeLanes=track=>{const o=[],a=OUT0-1,z=OUT1+1,len=z-a;for(const[l,d]of[[17.4,-1],[21.2,-1],[25,-1],[31.5,1],[35.4,1],[39.2,1]])o.push({len,v:22+(l%3),gap:40,at:u=>{const s=d>0?a+u:z-u,p=track.point(s,l,-.24);return[...p,track.yaw(s)+(d>0?0:Math.PI)]}});return o};
