import * as T from 'three';import{IN}from'../flip.js';
import{M,loft,flip}from '../geo.js';import{otherBore}from'./otherbore.js';
import{bakedMat}from '../light.js';
import{cv,ctex}from '../train.js';
// Government Center, the real wedge: the two main tracks part around a triangular platform that points at Park Street,
// and the Brattle Loop curves through its wide end. Shape from OpenStreetMap; stairs and elevators after Albert Guillaumes' drawing.
export const GOV={a:226,b:384,p0:272,p1:366,H:4.9};// hall and platform, metres along the outbound track
const FL=.30,Y=3;
// A line through real map points, with the same tools as a Track. Lateral + is to the right.
class Path{
  constructor(P){const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),n=P.length*24;this.q=[];let l=0,o=null;for(let i=0;i<=n;i++){const v=c.getPoint(i/n);if(o)l+=v.distanceTo(o);this.q.push([l,v.x,v.z]);o=v}this.len=l}
  /* a path may climb: h(s) = how high its rails lie there */
  xz(s){const q=this.q;let a=0,b=q.length-2;while(a<b){const c=(a+b+1)>>1;q[c][0]<=s?a=c:b=c-1}const A=q[a],B=q[a+1],t=(s-A[0])/(B[0]-A[0]||1);return[A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t]}
  frame(s){const[x,z]=this.xz(s),[x0,z0]=this.xz(s-1),[x1,z1]=this.xz(s+1),l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l;return{x,y:this.h?.(s)??Y,z,tx,tz,rx:-tz,rz:tx,grade:0}}
  point(s,lat=0,up=0){const f=this.frame(s);return[f.x+f.rx*lat,f.y+up,f.z+f.rz*lat]}
  yaw(s){const f=this.frame(s);return Math.atan2(-f.tx,-f.tz)}
  near(x,z){let b=1e18,k=0;for(const q of this.q){const d=(q[1]-x)**2+(q[2]-z)**2;if(d<b){b=d;k=q[0]}}return k}
}
export const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>z)!=(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const edge=(P,x,z)=>{let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[j],[c,d]=P[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));m=Math.min(m,Math.hypot(a+u*t-x,b+v*t-z))}return m};
const run=(a,b,d)=>{const n=Math.max(1,Math.ceil(Math.abs(b-a)/d)),o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o};
// Past the inbound platform the track swings left, goes under the street in a tight half circle and comes back to the platform on the outbound side:
// every branch turns here (the user, 1 Jan 2027). A circle that touches both tracks; J = where it meets the outbound one, in that track's meters
const RAD=22,F0=[5218.1,-2038],F1=[.5330,-.8461],left=(x,z)=>[z,-x];
function loopBack(track){const n=left(...F1);let J=0,m=1e9,C=null;for(let s=122;s<175;s+=.1){const f=track.frame(s),l=left(f.tx,f.tz),c=[f.x+l[0]*RAD,f.z+l[1]*RAD],e=Math.abs((c[0]-F0[0])*n[0]+(c[1]-F0[1])*n[1]-RAD);if(e<m){m=e;J=s;C=c}}
  const f=track.frame(J),a0=Math.atan2(F1[1],F1[0]);let a1=Math.atan2(f.tz,f.tx);while(a1>a0)a1-=2*Math.PI;const P=[],N=Math.ceil((a0-a1)*RAD/4);for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N,l=left(Math.cos(a),Math.sin(a));P.push([C[0]-l[0]*RAD,C[1]-l[1]*RAD])}
  const d=(P[0][0]-F0[0])*F1[0]+(P[0][1]-F0[1])*F1[1],S=[];for(let u=8;u<d-4;u+=8)S.push([F0[0]+F1[0]*u,F0[1]+F1[1]*u]);const O=[];for(let s=J+4;s<=GOV.b+4;s+=6){const p=track.point(s,0);O.push([p[0],p[2]])}return{J,P:[F0,...S,...P,...O],miss:m}}
export function govPlan(track,round=false){const back=round?loopBack(track):null;
  const at=(s,l)=>{const p=track.point(s,l);return[p[0],p[2]]},{a,b,p0,p1}=GOV;
  // inbound: joins our line's usual spacing at b, then runs away north-east
  const inb=new Path([at(b+16,-4.2),at(b+8,-4.2),at(b,-4.2),[5132.9,-1903],[5144.8,-1921.8],[5158.8,-1944],[5175.3,-1970.2],[5191.9,-1996.4],...(back?back.P:[[5218.1,-2038],[5244.4,-2079.6],[5270.6,-2121.1],[5277.1,-2135.6],[5279.6,-2151.3],[5277.9,-2167.1],[5274.3,-2183.4]])]),i0=inb.near(...at(b,-4.2));
  const loop=new Path([at(a-14,0),at(a-6,0),[5117.2,-2027.3],[5112.2,-2022.7],[5108.3,-2017.4],[5106,-2011.8],[5105.2,-2005.7],[5106,-1999.7],[5108.2,-1994.2],[5117.7,-1978.8],[5127.2,-1963.4],[5130,-1960.8],[5133.5,-1958.8],[5137.4,-1957.8],[5142.2,-1957.8],[5146.6,-1959.3],[5151.2,-1962.7],[5162.2,-1976.5],[5173.2,-1990.2],[5184.2,-2004],[5195.2,-2017.8],[5208,-2033.8]]);
  const L0=loop.near(...at(a,0))+1,L1=loop.near(5195.2,-2017.8),I1=inb.near(5204,-2016.5),e0=loop.near(5104.6,-1998.6),e1=loop.near(5173,-1990.3),d0=inb.near(...at(p1,-4.5)),d1=inb.near(5182.3,-1981);
  /* the loop, along the inbound path: p0 = where its tunnel begins, p1 = where it runs into the outbound track. map() turns a place on it into the outbound track's own meters */
  const turn=back&&(()=>{const e=track.point(back.J,0),p0=I1+3.05,p1=inb.near(e[0],e[2]),h1=track.height(back.J);inb.h=s=>{if(s>=p1)return track.height(back.J+s-p1);const t=Math.max(0,Math.min(1,(s-p0-6)/(p1-p0-10)));return Y+(h1-Y)*t*t*(3-2*t)};return{J:back.J,p0,p1,/* the front of the trolley at the outbound platform */stop:p1+318+12-back.J,map:s=>{const p=i0+b-s;return p<=p0?s:p<p1?a-2:back.J+p-p1}}})();
  const pt=(P,l)=>s=>{const p=P.point(s,l);return[p[0],p[2]]};
  // the whole hall, and the platform in it
  const hall=[...run(b,a,4).map(pt(track,2.3)),...run(L0,L1,2.2).map(pt(loop,-2.3)),...run(I1,i0,4).map(pt(inb,2.3))];
  const plat=[...run(p1,p0,2.5).map(pt(track,-1.5)),...run(e0,e1,1.6).map(pt(loop,1.5)),...run(d1,d0,4).map(pt(inb,-1.5))];
  const down=[[5137.3,-1921.5],[5136.4,-1939],[5143.6,-1939]],small=[[5149.3,-1944.6],[5149.3,-1947],[5153.4,-1947],[5153.4,-1944.6]];
  // stairs and escalator up to the street, along the inbound side
  const sf=inb.frame(d0+(d1-d0)*.62),S=(u,w)=>[sf.x+sf.tx*u+sf.rx*w,sf.z+sf.tz*u+sf.rz*w],up=[S(3,-9.2),S(12,-9.2),S(12,-4.6),S(3,-4.6)];
  const lifts=[[5136.9,-1950.4],[5139.6,-1950.4],[5145.2,-1950.2],[5147.9,-1950.2]];
  const free=(x,z,m)=>inside(plat,x,z)&&edge(plat,x,z)>m&&![down,small,up,[S(-1,-9.4),S(12,-9.4),S(12,-4.4),S(-1,-4.4)]].some(q=>inside(q,x,z)||edge(q,x,z)<m*.6)&&!lifts.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.7+m*.5);
  // light strips: along the three edges, and across the middle
  const lamps=[],put=(P,l,s0,s1)=>{for(let s=s0+1.2;s<s1;s+=2.72){const p=P.point(s,l);lamps.push([p[0],p[2],P.yaw(s),3.7])}};put(track,-2.5,p0,p1);/* and a lamp now and then in the tunnels beyond */for(const[P,l,u,v]of[[track,-.9,a+3,p0-3],[track,-.9,p1+5,b],[loop,.9,L0+14,e0-2],[loop,.9,e1+6,L1],[inb,-.9,d1+6,turn?turn.p1-4:I1],[inb,-.9,i0,d0-5]])for(let s=u+2;s<v;s+=11){const p=P.point(s,l);lamps.push([p[0],p[2],P.yaw(s),3.9+p[1]-Y])}put(loop,2.5,e0,e1);put(inb,-2.5,d0,d1);
  for(let x=5104;x<5182;x+=6.4)for(let z=-1990;z<-1908;z+=5.1)if(inside(plat,x,z)&&edge(plat,x,z)>2.7&&!inside(up,x,z))lamps.push([x,z,Math.PI/2,4.36]);
  return{turn,inb,i0,loop,L0,L1,I1,e0,e1,d0,d1,hall,plat,down,small,up,S,sf,lifts,free,lamps,
    // the inbound line for trains: same numbers as the outbound track, so they can cross the whole line
    line:{frame:s=>s>=b?(f=>({...f,x:f.x-f.rx*track.sep(s),z:f.z-f.rz*track.sep(s)}))(track.frame(s)):(f=>({...f,tx:-f.tx,tz:-f.tz,rx:-f.rx,rz:-f.rz}))(inb.frame(Math.min(inb.len-1,i0+b-s)))},
    // a random free spot on the platform, as metres along and beside the outbound track
    spot(r){for(let i=0;i<400;i++){const x=5101+r()*82,z=-1998+r()*90;if(!free(x,z,.9))continue;let k=0,m=1e9;for(let s=p0-6;s<p1+4;s+=1){const f=track.frame(s),d=(f.x-x)**2+(f.z-z)**2;if(d<m){m=d;k=s}}const f=track.frame(k),l=(x-f.x)*f.rx+(z-f.z)*f.rz,q=track.point(k,l);if(Math.hypot(q[0]-x,q[2]-z)<.8)return[k,l]}return null}};
}
const terrazzo=()=>{const[c,g]=cv(512,512),r=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(77);g.fillStyle='#c4c1b8';g.fillRect(0,0,512,512);for(let i=0;i<17000;i++){const v=[238,96,206,62,246,150,226][Math.floor(r()*7)];g.fillStyle=`rgba(${v},${v-2},${v-8},.72)`;const w=1+r()*2.6;g.beginPath();g.ellipse(r()*512,r()*512,w,w*(.5+.5*r()),r()*3,0,7);g.fill()}const t=ctex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
export const govMats=m=>{m.terrazzo=bakedMat(new T.MeshStandardMaterial({map:terrazzo(),roughness:.3,vertexColors:true,transparent:true,opacity:.86}));m.silver=bakedMat(new T.MeshStandardMaterial({color:0xb4b9bc,roughness:.5,metalness:.1,vertexColors:true}));m.pane=bakedMat(new T.MeshStandardMaterial({color:0xa9c6cf,roughness:.08,metalness:.1,vertexColors:true,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}));m.rail=bakedMat(new T.MeshStandardMaterial({color:0xc4c8ca,roughness:.35,metalness:.35,vertexColors:true}));return m};
// flat areas cut into small triangles, so the light falls properly on them
const area=(b,P,holes,y,up,uv,col,max)=>{const V=q=>q.map(p=>new T.Vector2(p[0],p[1])),A=V(P),H=holes.map(V),all=[...A,...H.flat()],st=T.ShapeUtils.triangulateShape(A,H).map(t=>t.map(i=>[all[i].x,all[i].y]));
  while(st.length){const t=st.pop(),d=[0,1,2].map(i=>Math.hypot(t[i][0]-t[(i+1)%3][0],t[i][1]-t[(i+1)%3][1])),k=d.indexOf(Math.max(...d));if(d[k]>max){const a=t[k],e=t[(k+1)%3],o=t[(k+2)%3],m=[(a[0]+e[0])/2,(a[1]+e[1])/2];st.push([a,m,o],[m,e,o]);continue}
    const w=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]),q=w<0==up?t:[t[0],t[2],t[1]],n=b.p.length/3;for(const p of q){b.p.push(p[0],y,p[1]);b.n.push(0,up?1:-1,0);b.u.push(p[0]*uv,p[1]*uv);b.c.push(...col)}b.i.push(n,n+1,n+2)}};
export function*buildGov(c,{b,sg,em,bulk,track,g,sec,name,plan:Q}){
  const{a,b:z,H}=GOV,GRN=[.01,.20,.085],y=v=>Y+v,W=[1.15,1.17,1.17],bx=(k,w,h,d,x,v,q,yaw=0,col=[1,1,1],uv)=>b(k).box(w,h,d,M(x,y(v),q,yaw),col,uv);
  const bar=(k,p,q,r,col=[1,1,1])=>{const A=new T.Vector3(p[0],y(p[1]),p[2]),B=new T.Vector3(q[0],y(q[1]),q[2]),l=A.distanceTo(B),m=new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize()),new T.Vector3(1,1,1));b(k).add(new T.CylinderGeometry(r,r,l,6,Math.ceil(l/2)),m,col)};
  // ---- tracks
  for(const[P,s0,s1,live]of[[track,a,z,1],[Q.inb,Q.i0,Q.turn?Q.turn.p1:Q.I1+14,1],[Q.loop,Q.L0+3,Q.L1+10,0]]){const J={uv:.45,smooth:true};b('ballast').sweep(P,[[-2.3,-.21,.7],[-1.2,-.165,.9],[-.5,-.185,.8],[.5,-.185,.8],[1.2,-.165,.9],[2.3,-.21,.7]],s0,s1,2,J);
    for(const q of[-.7525,.7525]){b('rust').sweep(P,[[q-.07,-.17],[q-.012,-.13],[q-.012,-.04],[q-.034,-.03],[q-.034,-.004]],s0,s1,1.6);b('rust').sweep(P,[[q+.034,-.004],[q+.034,-.03],[q+.012,-.04],[q+.012,-.13],[q+.07,-.17]],s0,s1,1.6);b(live?'steel':'rust').sweep(P,[[q-.034,-.004],[q-.026,0],[q+.026,0],[q+.034,-.004]],s0,s1,1.6,{smooth:true})}yield;
    let n=0;for(let s=s0;s<s1;s+=.61){const h=.6+.4*((n*37%11)/11),p=P.point(s,0,-.245);b('wood').box(2.4,.17,.23,M(p[0],p[1],p[2],P.yaw(s)),[h,h*.97,h*.93],.5);if(++n%50==0)yield}
    b('dark').sweep(P,[[-.012,4.12],[0,4.135],[.012,4.12],[0,4.105],[-.012,4.12]],s0,s1,2,{col:[1.3,1,.7]})}
  // ---- ground, platform, ceiling
  area(b('ballast'),Q.hall,[],Y-.30,true,.45,[.6,.6,.58],2.6);yield;
  area(b('terrazzo'),Q.plat,[Q.down,Q.small],Y+FL,true,.4,[1,1,1],1.7);yield;
  area(b('pdk'),Q.hall,[Q.up],Y+H,false,.25,[1.3,1.3,1.32],2.3);yield;
  // long thin joints in the terrazzo, at an angle to everything
  {let n=0;for(const[t,g]of[[.42,5.4],[.42+Math.PI/2,7.6]]){const c=Math.cos(t),s=Math.sin(t),X0=5142,Z0=-1951;for(let k=-9;k<=9;k++)for(let u=-66;u<66;u+=.9){const x=X0+c*u-s*k*g,v=Z0+s*u+c*k*g;if(!inside(Q.plat,x,v)||edge(Q.plat,x,v)<.72||inside(Q.down,x,v)||inside(Q.small,x,v))continue;const p=(i,j)=>[x+c*i*.45-s*j*.008,Y+FL+.004,v+s*i*.45+c*j*.008];b('dark').quad(p(-1,1),p(1,1),p(1,-1),p(-1,-1),[0,0,1,0,1,1,0,1],[1.0,1.0,.95]);if(++n%300==0)yield}}}yield;
  const rim=(P,s0,s1,g)=>{const e=g*1.5;loft(b('yellow'),P,()=>g<0?[[e-.61,FL+.004],[e,FL+.004]]:[[e,FL+.004],[e+.61,FL+.004]],s0,s1,1.5,{uv:1.64,col:[1.05,.82,.8]});loft(b('ceil'),P,()=>g<0?[[e,-.5,.4],[e,0,.8],[e,FL]]:[[e,FL],[e,0,.8],[e,-.5,.4]],s0,s1,1.5,{col:[1.1,1.1,1.1]})};
  rim(track,GOV.p0,GOV.p1,-1);rim(Q.loop,Q.e0,Q.e1,1);rim(Q.inb,Q.d0,Q.d1,-1);yield;
  // the platform's three blunt corners
  {const w=(p,q)=>{for(const[A,B]of[[p,q],[q,p]])b('wall').quad([A[0],y(-.5),A[1]],[B[0],y(-.5),B[1]],[B[0],y(FL),B[1]],[A[0],y(FL),A[1]],[0,0,1,0,1,.3,0,.3],[1.4,1.4,1.4])},e=(P,s,l)=>{const p=P.point(s,l);return[p[0],p[2]]};w(e(track,GOV.p1,-1.5),e(Q.inb,Q.d0,-1.5));w(e(track,GOV.p0,-1.5),e(Q.loop,Q.e0,1.5));w(e(Q.loop,Q.e1,1.5),e(Q.inb,Q.d1,-1.5))}
  // ---- beams overhead, close together, silver
  let n=0;for(let v=-1889;v>-2040;v-=1.42){const X=[];for(let i=0,j=Q.hall.length-1;i<Q.hall.length;j=i++){const[p,q]=Q.hall[i],[r,s]=Q.hall[j];if((q>v)!=(s>v))X.push((r-p)*(v-q)/(s-q)+p)}X.sort((p,q)=>p-q);for(let i=0;i+1<X.length;i+=2){let x0=X[i]+.05,x1=X[i+1]-.05;/* the walls lean in under the roof: a beam ends where it meets them */const clear=x=>edge(Q.hall,x,v)>1.15;while(x0<x1&&!clear(x0))x0+=.12;while(x1>x0&&!clear(x1))x1-=.12;if(x1-x0<.5)continue;const m=Math.max(1,Math.ceil((x1-x0)/3.6)),w=(x1-x0)/m;for(let k=0;k<m;k++){const x=x0+(k+.5)*w;if(inside(Q.up,x,v)||inside(Q.up,x-w/3,v)||inside(Q.up,x+w/3,v))continue;bx('pdk',w,.26,.10,x,H-.14,v,0,[1.7,1.7,1.7])}}if(++n%9==0)yield}
  n=0;for(let v=-1900;v>-2040;v-=.60){const X=[];for(let i=0,j=Q.plat.length-1;i<Q.plat.length;j=i++){const[p,q]=Q.plat[i],[r,s]=Q.plat[j];if((q>v)!=(s>v))X.push((r-p)*(v-q)/(s-q)+p)}X.sort((p,q)=>p-q);for(let i=0;i+1<X.length;i+=2){const x0=X[i]+.9,x1=X[i+1]-.9;if(x1-x0<.6)continue;const m=Math.max(1,Math.ceil((x1-x0)/4.4)),w=(x1-x0)/m;for(let k=0;k<m;k++){const x=x0+(k+.5)*w;if([0,-.45,.45].some(e=>inside(Q.up,x+e*w,v)))continue;bx('silver',w,.36,.035,x,H-.22,v,0,[.34,.35,.355]);bx('silver',w,.022,.095,x,H-.41,v,0,[.52,.53,.535])}}if(++n%12==0)yield}
  // ---- walls: white tile curving into the roof, the green name band, posters
  const RAW=[1.0,.95,.86],wires=(P,l,s0,s1)=>{const g=Math.sign(l);for(const[v,r,o,c]of[[2.62,.030,.07,.5],[2.74,.022,.06,.35],[2.85,.036,.08,.45],[3.02,.018,.05,.6]])b('dark').sweep(P,[0,1,2,3,4,5,6].map(i=>[r*Math.cos(-i*Math.PI/3),v+r*Math.sin(-i*Math.PI/3)]),s0,s1,2.4,{lat:()=>l-g*o,smooth:true,col:[c,c,c]})};
  const skin=(P,s0,s1,l,o={})=>{const g=Math.sign(l),F=v=>g>0?v:v.slice().reverse(),e=Math.abs(l),nm=P==track?'w':'n',q=[[e,-.5]];for(let i=1;i<6;i++)q.push([e,-.5+i*.65]);q.push([e,2.95]);if(!o.flat){for(let i=1;i<=6;i++){const t=i/6*1.5708;q.push([e-1.5*(1-Math.cos(t)),2.95+(H-2.95)*Math.sin(t)])}}else q.push([e,3.9],[e,H]);const p=q.map(([x,v])=>[x*g,v]);loft(b(o.raw?'wall':'white'),P,()=>F(p),s0,s1,1.7,{uv:o.raw?.2:.60,col:o.raw?RAW:o.col||W,smooth:!o.flat});if(o.raw){wires(P,l,s0,s1);return}
    const strip=(k,v0,v1,off,col)=>loft(b(k),P,()=>F([[(e-off)*g,v0],[(e-off)*g,v1]]),s0,s1,1.7,{col});if(o.band!==0){strip('tint',2.457,2.75,.025,GRN);strip('tint',2.25,2.457,.024,[.72,.72,.69])}strip('tint',-.5,.55,.02,[.05,.05,.055])};
  const T0=GOV.p0-1.5,T1=GOV.p1+1.5,D0=Q.d0-1.5,D1=Q.d1+1.5,E0=Q.e0-1.5,E1=Q.e1+1.5,raw={raw:1};skin(track,T0,T1,2.3);skin(track,a,T0,2.3,raw);skin(track,T1,z,2.3,raw);yield;skin(Q.inb,D0,D1,2.3);skin(Q.inb,Q.i0,D0,2.3,raw);skin(Q.inb,D1,Q.I1+4,2.3,raw);yield;skin(Q.loop,E0,E1,-2.3,{flat:1,band:0});skin(Q.loop,Q.L0,E0,-2.3,{flat:1,raw:1});skin(Q.loop,E1,Q.L1+4,-2.3,{flat:1,raw:1});yield;
  // past the ends of the platform every track is in a tunnel again (the player rides there): walls between them, right up to the platform
  {const X=2.25,side=(P,s0,s1,l)=>{if(s1-s0<.4)return;const g=Math.sign(l),p=[[l,-.5],[l,.3],[l,1.2],[l,2.2],[l,3.2],[l,4.1],[l,H+.05]];loft(b('wall'),P,()=>g>0?p:p.slice().reverse(),s0,s1,1.7,{uv:.2,col:RAW});loft(b('tint'),P,()=>{const q=[[l-g*.02,-.5],[l-g*.02,.55]];return g>0?q:q.reverse()},s0,s1,1.7,{col:[.05,.05,.055]});wires(P,l,s0,s1)},
    across=(A,B)=>{const n=Math.max(1,Math.ceil(Math.hypot(A[0]-B[0],A[2]-B[2])/1.6));for(let i=0;i<n;i++)for(const[t,u]of[[i,i+1],[i+1,i]]){const q=v=>[A[0]+(B[0]-A[0])*v/n,A[2]+(B[2]-A[2])*v/n],e=q(t),f=q(u);for(let k=0;k<4;k++){const h0=-.5+k*(H+.55)/4,h1=h0+(H+.55)/4;b('wall').quad([e[0],y(h0),e[1]],[f[0],y(h0),f[1]],[f[0],y(h1),f[1]],[e[0],y(h1),e[1]],[t*.32,h0*.2,u*.32,h0*.2,u*.32,h1*.2,t*.32,h1*.2],RAW)}}};
    // where the loop has moved far enough away from our track, the wall between the two begins
    let s0=a+4;const gap=s=>{const p=track.point(s),e=Q.loop.xz(Q.loop.near(p[0],p[2]));return Math.hypot(e[0]-p[0],e[1]-p[2])};while(s0<GOV.p0-3&&gap(s0)<2*X+.35)s0+=.5;const o=track.point(s0),l0=Q.loop.near(o[0],o[2]);
    side(track,s0,GOV.p0-.12,-X);side(Q.loop,l0,Q.e0-.12,X);across(track.point(s0,-X),Q.loop.point(l0,X));across(track.point(GOV.p0-.12,-X),Q.loop.point(Q.e0-.12,X));yield;
    side(Q.inb,Q.d1+.12,Q.I1+3,-X);side(Q.loop,Q.e1+.12,Q.L1+3,X);across(Q.inb.point(Q.d1+.12,-X),Q.loop.point(Q.e1+.12,X))}yield;
  const panel=(t,P,s,l,v,w,h,u0=0,u1=1)=>{const g=Math.sign(l),e=l-g*.05,o=(k,q)=>P.point(s+g*k*w/2,e,q);sg(t).quad(o(1,v-h/2),o(-1,v-h/2),o(-1,v+h/2),o(1,v+h/2),[u0,0,u1,0,u1,1,u0,1])};
  for(const[P,s0,s1]of[[track,GOV.p0-4,GOV.p1+1],[Q.inb,Q.d0-4,Q.d1-1]]){for(let s=s0+5;s<s1;s+=13)panel(P==track?'gcw':'gcn',P,s,2.3,2.50,1.83,.50);for(let s=s0+11,i=0;s<s1;s+=13,i++)if(i%2==0){b('dark').box(.06,1.62,2.86,M(...P.point(s,2.27,1.42),P.yaw(s)),[.3,.3,.3]);panel('gcscr',P,s,2.21,1.42,2.72,1.5)}else for(const w of[-1.2,0,1.2])panel('poster',P,s+w,2.3,1.45,.84,1.25,(i*2+Math.round(w))%6/6,(i*2+Math.round(w))%6/6+1/6)}yield;
  // doors and alcoves in the wall behind the loop
  for(let s=Q.e0+9,i=0;s<Q.e1-6;s+=i%3==1?4.4:11,i++){const p=Q.loop.point(s,-2.26,1.02),w=Q.loop.yaw(s);b('dark').box(.06,2.25,1.25,M(p[0],p[1],p[2],w),[.18,.18,.19]);for(const e of[-.68,.68]){const q=Q.loop.point(s+e,-2.24,1.05);b('silver').box(.09,2.3,.09,M(q[0],q[1],q[2],w))}}yield;
  // ---- ends of the hall
  bulk(z,[[2.3,-.5],[2.3,H],[-6.5,H],[-6.5,-.5]],sec.old(z),'wall');
  // at the wide end each track goes on in a tunnel of its own
  {const lone=Q.north&&IN,p=Q.loop.point(Q.L1+3,-2.3),q=Q.inb.point(Q.I1+(lone?.1:3),lone?-2.29:2.3),W=Math.hypot(p[0]-q[0],p[2]-q[2]),A=Math.atan2(-(q[2]-p[2]),q[0]-p[0]),sh=new T.Shape([[0,-.5],[W,-.5],[W,H+.1],[0,H+.1]].map(v=>new T.Vector2(...v))),on=P=>(s,l,v)=>{const c=P.point(s,l,v);return M(c[0],c[1],c[2],P.yaw(s))};
    const hole=x=>{const o=[new T.Vector2(x+1.95,-.49)];for(let i=0;i<=14;i++){const a=i/14*Math.PI;o.push(new T.Vector2(x+1.95*Math.cos(a),2.4+1.9*Math.sin(a)))}o.push(new T.Vector2(x-1.95,-.49));sh.holes.push(new T.Path(o))};hole(2.34);if(!lone)hole(W-2.34);
    const f=new T.ShapeGeometry(sh),h=flip(f.clone()),m=M(p[0],Y,p[2],A);for(const e of[f,h])b('wall').add(e,m,[1.05,1.0,.92],.2);g.add(otherBore(on(Q.loop),Q.L1+3.05,1,{len:44,gap:9,/* it bends away: straight on, its black end came through the wall of the tunnel to Haymarket */lat:u=>-((u-Q.L1-3.05)**2)/210}));if(Q.turn){/* the loop itself: a bore like the ones between the stations, its bricks worn and wet, a ring every few meters */const{p0,p1}=Q.turn,O=sec.single(),w=Math.max(...O.map(q=>q[0]));loft(b('wall'),Q.inb,()=>O,p0,p1,1.2,{uv:.2,smooth:true,col:[1.0,.95,.86],tint:(s,x,y)=>(.55+.32*Math.sin(s*.31+x)*Math.sin(s*.087)+.25)*(y>3?.66:y<.9?.62:1)});yield;for(const e of[-1,1]){wires(Q.inb,e*w,p0,p1);loft(b('tint'),Q.inb,()=>{const q=[[e*(w-.02),-.5],[e*(w-.02),.5]];return e>0?q:q.reverse()},p0,p1,1.2,{col:[.05,.05,.055]})}yield;
      /* the guard rail inside the curve, greased and polished by every trolley that ever turned here */b('rust').sweep(Q.inb,[[-.66,-.13],[-.62,-.13],[-.62,.03],[-.66,.03],[-.66,-.13]],p0+18,p1-2,1.2,{});yield}
    else if(!lone)g.add(otherBore(on(Q.inb),Q.I1+3.05,1,{len:44,gap:9}))}
  // ---- columns, with their mirror image under the polished floor
  const cols=[];for(let x=5103;x<5184;x+=6.4)for(let v=-1992;v<-1906;v+=6.4)if(Q.free(x+3.2,v+2.5,1.15))cols.push([x+3.2,v+2.5]);
  for(const s of run(Q.e0+5,Q.e1-4,6.4)){const p=Q.loop.point(s,4.1);if(Q.free(p[0],p[2],1)&&!cols.some(q=>Math.hypot(q[0]-p[0],q[1]-p[2])<3.4))cols.push([p[0],p[2]])}
  for(const s of run(GOV.p0+9,GOV.p1-14,6.4)){const p=track.point(s,-3.5);if(Q.free(p[0],p[2],.7)&&!cols.some(q=>Math.hypot(q[0]-p[0],q[1]-p[2])<3.4))cols.push([p[0],p[2]])}
  for(const[i,[x,v]]of cols.entries()){const PC=[.98,1.02,.96];bx('silver',.36,H-FL,.05,x,(H+FL)/2,v-.16,0,PC);bx('silver',.36,H-FL,.05,x,(H+FL)/2,v+.16,0,PC);bx('silver',.05,H-FL,.28,x,(H+FL)/2,v,0,[.86,.90,.85]);bx('dark',.62,.004,.62,x,FL+.003,v,0,[1.4,1.4,1.3]);bx('silver',.58,.004,.58,x,FL+.005,v,0,[.92,.92,.88]);bx('silver',.34,.30,3.4,x,H-.58,v,0,[.80,.83,.79]);bx('silver',.36,2.6,.37,x,FL-1.32,v,0,[.62,.64,.61]);
    if(i%5<3)for(const e of[1,-1])for(const u of[-.115,.115])for(let q=FL+.22;q<H-.85;q+=.30)b('silver').add(new T.CylinderGeometry(.008,.026,.018,7),M(x+u,y(q),v+e*.194,0,e*Math.PI/2),[1.05,1.09,1.03]);
    for(const e of[1,-1])bar('silver',[x,H-1.25,v+e*.18],[x,H-.72,v+e*.95],.035,[.80,.83,.79]);if(i%4==1)bx('tint',.12,.20,.10,x+.10,FL+1.75,v+.22,0,[.52,.02,.02]);if(i%7==3){const c=[.5,.5,.5];for(const R of[.36,.25,.13])b('dark').add(new T.TorusGeometry(R,.010,4,20),M(x+.45,y(3.35),v,.5),c);b('dark').add(new T.CylinderGeometry(.08,.08,.22,10),M(x+.40,y(3.35),v,.5,Math.PI/2),c);bar('dark',[x+.40,3.35,v],[x+.40,H-.42,v],.018,c)}if(i%7==6)yield}
  // ---- light strips and their reflections
  for(const[x,v,w,h]of Q.lamps){em.box(.20,.05,h>4?2.3:2.64,M(x,y(h),v,w),[5.2,5.2,5]);b('dark').box(.32,.07,h>4?2.4:2.72,M(x,y(h+.06),v,w),[2.6,2.6,2.6]);bar('dark',[x,h+.08,v],[x,H-.1,v],.012);if(inside(Q.plat,x,v))em.box(.36,.02,2.3,M(x,y(FL-1.9),v,w),[1.25,1.25,1.2])}yield;
  {const P=Q.plat.map(p=>[p[0],p[1]]);area(b('dark'),P,[],Y-3.4,true,.3,[.45,.45,.46],9)}
  // ---- down to the Blue Line: a long three-cornered well with steps, a small one beside it
  const well=(P,d,k='white')=>{for(let i=0,j=P.length-1;i<P.length;j=i++){const A=P[j],B=P[i],n=Math.ceil(Math.hypot(A[0]-B[0],A[1]-B[1])/1.6);for(let q=0;q<n;q++){const u=t=>[A[0]+(B[0]-A[0])*t/n,A[1]+(B[1]-A[1])*t/n],p=u(q),r=u(q+1);for(const[e,f]of[[p,r],[r,p]])b(k).quad([e[0],y(FL-d),e[1]],[f[0],y(FL-d),f[1]],[f[0],y(FL),f[1]],[e[0],y(FL),e[1]],[0,0,.35,0,.35,d*.22,0,d*.22],W)}}area(b('gray'),P,[],Y+FL-d+.02,true,.4,[1,1,1],2)};
  well(Q.down,3.1);well(Q.small,3.1);yield;
  {const[A,B,C]=Q.down;for(let i=0;i<17;i++){const v=B[1]+.3+i*.32,t=(v-A[1])/(B[1]-A[1]),x0=A[0]+(B[0]-A[0])*t,x1=A[0]+(C[0]-A[0])*t;bx('gray',x1-x0,.18,.33,(x0+x1)/2,FL-.09-(i+1)*.178,v,0,[1.35,1.35,1.35]);bx('yellow',x1-x0,.01,.05,(x0+x1)/2,FL+.005-(i+1)*.178,v+.14)}}
  const fence=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/1.5));for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,v=p[1]+(q[1]-p[1])*i/n;bar('rail',[x,FL,v],[x,FL+1.08,v],.028)}for(const h of[.22,.38,.54,.70,.86])bar('rail',[p[0],FL+h,p[1]],[q[0],FL+h,q[1]],.012);bar('rail',[p[0],FL+1.08,p[1]],[q[0],FL+1.08,q[1]],.032);bx('terrazzo',.18,.24,l,(p[0]+q[0])/2,FL+.12,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),[.55,.55,.55])};
  {const[A,B,C]=Q.down;fence(A,B);fence(A,C);const[p,q,r,s]=Q.small;fence(p,q);fence(q,r);fence(p,s)}yield;
  // ---- elevators: glass boxes in steel frames
  for(const[i,[x,v]]of Q.lifts.entries()){const h=i<2?2.9:H-FL,w=1.25;for(const e of[-w,w])for(const f of[-w,w])bx('silver',.12,h,.12,x+e,FL+h/2,v+f);for(const u of[.06,h*.52,h-.06])for(const e of[-w,w]){bx('silver',2*w,.1,.1,x,FL+u,v+e);bx('silver',.1,.1,2*w,x+e,FL+u,v)}for(const e of[-w,w]){bx('pane',2*w,h,.02,x,FL+h/2,v+e);bx('pane',.02,h,2*w,x+e,FL+h/2,v)}bx('silver',1.1,2.1,.05,x,FL+1.07,v+w+.03,0,[.72,.73,.75]);bx('dark',.02,2.1,.07,x,FL+1.07,v+w+.04);if(i<2)bx('silver',2*w+.2,.14,2*w+.2,x,FL+h+.05,v);// steel cladding on the door side, and the sign
    for(const e of[-.9,.9])bx('inox',.70,Math.min(h,2.9),.06,x+e,FL+Math.min(h,2.9)/2,v+w+.05,0,[2.0,2.0,1.95]);bx('inox',1.1,Math.min(h,2.9)-2.14,.06,x,FL+(Math.min(h,2.9)+2.14)/2,v+w+.05,0,[2.0,2.0,1.95]);for(const e of[-w-.05,w+.05])bx('inox',.05,.9,2*w,x+e,FL+.45,v,0,[1.6,1.6,1.6]);const m=M(x,y(FL+2.48),v+w+.10);sg('gclift').quad(...[[-.6,-.17],[.6,-.17],[.6,.17],[-.6,.17]].map(([p,r])=>new T.Vector3(p,r,0).applyMatrix4(m).toArray()),[0,0,1,0,1,1,0,1])}yield;
  // ---- the way up: steps and an escalator into the daylight of the glass entrance hall
  {const f=Q.sf,yw=Math.atan2(-f.tx,-f.tz),S=Q.S,N=26,rs=(H+1.2-FL)/N,rn=12/N,pt=(u,w,h)=>{const p=S(u,w);return[p[0],h,p[1]]};
    for(let i=0;i<N;i++){const u=-.6+i*rn,p=S(u,-8),q=S(u,-5.6);bx('gray',2,.17,rn+.04,p[0],FL+(i+.5)*rs,p[1],yw,[1.5,1.5,1.5]);bx('dark',1.05,.19,rn+.03,q[0],FL+(i+.5)*rs,q[1],yw,[2.3,2.35,2.4]);bx('yellow',1.05,.01,.04,q[0],FL+(i+1)*rs-.02,q[1],yw)}
    const k=(H+1.2-FL)/12,h=u=>FL+(u+.8)*k;for(const w of[-9.1,-6.9,-6.25,-4.95]){bar('rail',pt(-.8,w,h(-.8)+1),pt(11.2,w,h(11.2)+1),.035);const m=w>-6.5;for(let u=-.6;u<11;u+=1.2)bar('rail',pt(u,w,h(u)),pt(u,w,h(u)+1),.02);const a0=pt(-.8,w,h(-.8)-.35),a1=pt(11.2,w,h(11.2)-.35);bar('silver',a0,a1,.17);if(m){const A=pt(-.8,w,h(-.8)),B=pt(11.2,w,h(11.2));b('pane').quad([A[0],y(A[1]),A[2]],[B[0],y(B[1]),B[2]],[B[0],y(B[1]+1),B[2]],[A[0],y(A[1]+1),A[2]],[0,0,1,0,1,1,0,1])}}
    // light well above
    const P=Q.up;for(let i=0;i<4;i++){const A=P[i],B=P[(i+1)%4];for(const[e,q]of[[A,B],[B,A]])b('white').quad([e[0],y(H-.35),e[1]],[q[0],y(H-.35),q[1]],[q[0],y(H+4),q[1]],[e[0],y(H+4),e[1]],[0,0,1.2,0,1.2,1,0,1],[1.6,1.65,1.7])}
    const c0=S(7.5,-6.9);em.box(4.6,.05,9,M(c0[0],y(H+4),c0[1],yw),[4.6,5.2,5.8])}yield;
  // ---- benches, bins, maps, name signs, the board that says where your train is not
  const seat=(x,v,w)=>{const m=M(x,y(FL),v,w),q=(k,sx,sy,sz,X,V,Z,c)=>b(k).box(sx,sy,sz,m.clone().multiply(M(X,V,Z)),c);q('rail',2.2,.05,.45,0,.46,0,[.9,.9,.9]);q('rail',2.2,.42,.04,0,.72,.22,[.9,.9,.9]);for(const e of[-.9,.9])q('dark',.05,.45,.4,e,.23,0)};
  let k=0;for(const[x,v]of[[5113,-1973.5],[5120.5,-1960],[5128,-1948.5],[5133,-1944],[5143,-1943.5],[5156,-1953.5],[5162,-1966],[5158,-1950],[5148,-1937]])if(Q.free(x,v,.8)){k++%3==2?(b('rail').add(new T.CylinderGeometry(.3,.27,1,16),M(x,y(FL+.5),v),[.35,.35,.36])):seat(x,v,.55)}
  const hang=(x,v,w,tx='gcw',tb='gcn')=>{for(const g0 of[0,Math.PI]){const m=M(x,y(3.05),v,w+g0),q=[[-1.2,-.25],[1.2,-.25],[1.2,.25],[-1.2,.25]].map(([p,r])=>new T.Vector3(p,r,.045).applyMatrix4(m).toArray());sg(g0?tb:tx).quad(...q,[0,0,1,0,1,1,0,1])}b('dark').box(2.46,.56,.07,M(x,y(3.05),v,w),[.5,.5,.5]);for(const e of[-1,1]){const p=new T.Vector3(e,0,0).applyMatrix4(M(x,0,v,w));bar('dark',[p.x,3.2,p.z],[p.x,H-.1,p.z],.015)}},board=(x,v,w)=>{b('dark').box(1.9,.5,.14,M(x,y(2.95),v,w),[.35,.35,.35]);for(const g0 of[0,Math.PI]){const m=M(x,y(2.95),v,w+g0),q=[[-.88,-.2],[.88,-.2],[.88,.2],[-.88,.2]].map(([p,r])=>new T.Vector3(p,r,.08).applyMatrix4(m).toArray());sg('LED').quad(...q,[0,0,1,0,1,1,0,1])}for(const e of[-.7,.7]){const p=new T.Vector3(e,0,0).applyMatrix4(M(x,0,v,w));bar('dark',[p.x,3.15,p.z],[p.x,H-.1,p.z],.015)}};
  for(const s of[292,318,346]){const p=track.point(s,-2.9);hang(p[0],p[2],track.yaw(s))}for(const s of[.25,.55,.85]){const u=Q.d0+(Q.d1-Q.d0)*s,p=Q.inb.point(u,-2.9);hang(p[0],p[2],Q.inb.yaw(u))}
  {const[A,B,C]=Q.down;hang((B[0]+C[0])/2,B[1]+.4,0,'gcblue','gcblue');const u=Q.S(-1.4,-6.9);hang(u[0],u[1],Math.atan2(-Q.sf.tx,-Q.sf.tz),'EXIT TO CITY HALL PLAZA','EXIT TO CITY HALL PLAZA')}
  {const p=track.point(305,-3);board(p[0],p[2],track.yaw(305));const u=Q.d0+(Q.d1-Q.d0)*.4,q=Q.inb.point(u,-3);board(q[0],q[2],Q.inb.yaw(u))}yield;
}
