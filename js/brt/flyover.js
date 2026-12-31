import{Builder,M,rng,loft}from'../geo.js';import{helpers}from'../outdoor.js';
import{locator}from'./way.js';
// The flyover south of JFK/UMass: the two Braintree tracks climb between concrete walls, cross the commuter track on an open steel deck, and come down again.
// Where the commuter track slips through below at a flat angle, the legs step aside and the beam between them lies level with the girders.
export function*flyover({way,mats,open:[A,Z],cross,GROUND}){
  const{at,abs}=helpers(way),L=locator(way),r=rng(1971),con=new Builder(),iron=new Builder(),pnt=new Builder(),wal=new Builder(),W=s=>way.sep(s),R=3.05,C=[.84,.80,.72],S=[.50,.56,.53],G0=[14552,A],G1=[Z,15180];
  // ---- which places the tracks below need, as metres to the side of each s
  const busy=[];for(const q of cross)for(let i=1;i+5<q.length;i+=3){const n=Math.max(1,Math.ceil(Math.hypot(q[i+3]-q[i],q[i+4]-q[i+1])/2));for(let k=0;k<n;k++){const p=L(q[i]+(q[i+3]-q[i])*k/n,q[i+1]+(q[i+4]-q[i+1])*k/n);if(p&&p[0]>A-6&&p[0]<Z+6&&Math.abs(p[1]+2)<16)busy.push(p)}}
  const taken=(s,l)=>busy.some(b=>Math.abs(b[0]-s)<3&&Math.abs(b[1]-l)<2.7),over=s=>busy.some(b=>Math.abs(b[0]-s)<9&&b[1]<2.8&&b[1]>-W(s)-2.8);yield;
  // ---- the ramps
  const h=s=>way.height(s),wall=(a,z,g)=>{const l=s=>g>0?R:-W(s)-R,o=(q)=>g>0?q:q.reverse();
    loft(wal,way,s=>o([[l(s),GROUND-.5-h(s),.7],[l(s),-.42]]).reverse(),a,z,5,{uv:.22,col:C});loft(con,way,s=>o([[l(s)-.42*g,-.80],[l(s)-.42*g,-.18],[l(s)+.10*g,-.18],[l(s)+.10*g,-.44],[l(s),-.44]]).reverse(),a,z,5,{uv:.25,col:C.map(v=>v*1.1)});
    for(let s=a+4;s<z;s+=6.1){const y=h(s)-GROUND;if(y<.7)continue;wal.box(.04,y-.3,.05,at(s,l(s),-.42-(y-.3)/2),[.34,.32,.28]);if(r()<.5){const k=y*(.25+.5*r());wal.box(.03,k,.15+.4*r(),at(s+1+r()*3,l(s),-.45-k/2),[.52,.47,.40])}}};
  const rail=(a,z,g,y0=-.18,x=R-.15)=>{const l=s=>g>0?x:-W(s)-x,c=[1.5,1.6,1.55];for(let s=a+.6;s<z;s+=2.4)iron.box(.05,1.07,.05,at(s,l(s),y0+.53),c);for(const y of[.55,1.05])iron.sweep(way,[[-.024,-.024],[-.024,.024],[.024,.024],[.024,-.024],[-.024,-.024]],a,z,5,{lat:l,y:()=>y0+y,col:c})};
  for(const[a,z]of[G0,G1]){for(const g of[1,-1]){wall(a,z,g);rail(a+22*(a<A),z-60*(a>=A),g)}loft(con,way,s=>[[R,-.74],[-W(s)-R,-.74]].reverse(),a,z,6,{uv:.25,col:[.5,.47,.42]});yield}
  for(const[s,g]of[[A,1],[Z,-1]]){const y=h(s)-GROUND+.3;con.box(W(s)+2*R+.3,y,.8,at(s-g*.38,-W(s)/2,-.5-y/2),[.95,.9,.8])}
  // ---- the open deck: four girders with their stiffeners, cross beams, gratings to walk on, thin handrails
  const D=.95;for(const f of[()=>.92,()=>-.92,s=>-W(s)+.92,s=>-W(s)-.92]){loft(pnt,way,s=>{const l=f(s);return[[l+.17,-.34],[l-.17,-.34],[l-.17,-.38],[l-.02,-.38],[l-.02,-.34-D],[l-.17,-.34-D],[l-.17,-.38-D],[l+.17,-.38-D],[l+.17,-.34-D],[l+.02,-.34-D],[l+.02,-.38],[l+.17,-.38],[l+.17,-.34]].reverse()},A,Z,7,{uv:.2,col:S});yield}
  for(let s=A+1.4;s<Z;s+=2.9)for(const c of[0,-W(s)]){pnt.box(1.8,.5,.10,at(s,c,-.80),S);for(const e of[-.92,.92])pnt.box(.26,D-.08,.03,at(s,c+e,-.36-D/2),S.map(v=>v*.9))}yield;
  for(const g of[1,-1]){const l=s=>g>0?2.05:-W(s)-2.05;loft(iron,way,s=>[[l(s)+.45,-.30],[l(s)-.45,-.30],[l(s)-.45,-.36],[l(s)+.45,-.36],[l(s)+.45,-.30]].reverse(),A,Z,7,{uv:.5,col:[.9,.95,.92]});for(let s=A+1.4;s<Z;s+=2.9)pnt.box(1.4,.12,.10,at(s,l(s)-.2*g,-.42),S);rail(A,Z,g,-.30,2.46)}
  loft(iron,way,s=>[[-W(s)/2+.5,-.30],[-W(s)/2-.5,-.30],[-W(s)/2-.5,-.36],[-W(s)/2+.5,-.36],[-W(s)/2+.5,-.30]].reverse(),A,Z,7,{uv:.5,col:[.8,.85,.82]});for(let s=A+1.4;s<Z;s+=2.9)pnt.box(W(s)-1.8,.12,.10,at(s,-W(s)/2,-.42),S);yield;
  // ---- the legs
  const leg=(s,l,y1)=>{const p=way.point(s,l,0),y=way.yaw(s),H=y1-GROUND;pnt.box(.36,H,.05,M(p[0]+0,GROUND+H/2,p[2],y),S);for(const e of[-.21,.21]){const x=way.point(s+e,l,0);pnt.box(.42,H,.05,M(x[0],GROUND+H/2,x[2],y),S)}con.box(1.5,.9,1.5,M(p[0],GROUND+.2,p[2],y),[.95,.92,.85]);iron.box(.7,.06,.7,M(p[0],GROUND+.68,p[2],y),[.9,.8,.7])};
  for(let s=A+9;s<Z-4;s+=(Z-A-18)/16){const w=W(s),v=over(s);let a=.6,b=-w-.6;while(taken(s,a)&&a<14)a+=.4;while(taken(s,b)&&b>-20)b-=.4;const top=h(s)-.34-D-(v?0:.55),c=(a+b)/2,X=a-b+.7;leg(s,a,top+.1);leg(s,b,top+.1);
    const y=v?-.42-D/2:-.36-D-.31;for(const e of[-.18,.18])pnt.box(X,v?D-.06:.52,.04,at(s+e,c,y),S);for(const e of[-1,1])pnt.box(X,.05,.5,at(s,c,y+e*(v?D/2-.02:.27)),S);
    if(!v&&h(s)>6.5)for(const g of[1,-1]){/* a cross of thin rods in the tall ones */const H=h(s)-3.2-GROUND,n=Math.hypot(H,X-1),m=way.point(s,c,0);const q=M(m[0],GROUND+1+H/2,m[2],way.yaw(s));q.multiply(M(0,0,0,0,0,Math.atan2(g*(X-1),H)));iron.box(.06,n,.06,q,[1.1,1.2,1.15])}}yield;
  // rust runs down from the joints
  for(let s=A+4;s<Z;s+=5+r()*9){const f=[.955,-W(s)-.955][r()<.5?0:1];iron.box(.012,.3+.5*r(),.10+.3*r(),at(s,f,-.72),[1.5,.8,.5])}
  const pt=mats.paint.clone();for(const[b,m,c]of[[wal,mats.concrete,true],[con,mats.concrete,true],[iron,mats.iron,true],[pnt,pt,true]])if(b.i.length)yield b.mesh(m,c)
}
