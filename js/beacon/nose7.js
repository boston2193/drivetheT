import * as T from 'three';
import{M}from'../geo.js';
// The curvy half of a Type 7, after the user's side photo of car 3614: the nose is half an ellipse seen from above, two flat windshields sit back under a sign box that
// swells out over them, the roof rolls down into all of it without an edge, and the lamps look out of a hollow in the green.
// Narrower than the car by a good deal: the sides already draw in from the front door on (the user, 2 Jan, and a straight-on photo of 3600). q7: everything that was measured across the first, wider nose
export const X0=1.060,D0=.62,q7=X0/1.146;
const ell=(t,n)=>D0*(1-Math.sqrt(Math.max(0,1-Math.pow(Math.min(1,t),n)))),RAD=[90,82,73,64,55.5,45.2,34.9,24,12,0].map(v=>v*Math.PI/180);
// how the nose runs, seen from above: [x, how far behind the tip]
export const PLAN7=RAD.map(q=>[X0*Math.sin(q),D0*(1-Math.cos(q))]);
const nose=x=>ell(Math.abs(x)/X0,2),box=x=>ell(Math.abs(x)/X0,2.4),lerp=(a,b,t)=>a+(b-a)*t;
// from the side wall over to the crown: [how far in, how high]
const ROOF=[[0,2.80],[.020,2.87],[.036,2.95],[.075,3.03],[.15,3.11],[.28,3.18],[.48,3.245],[.76,3.29],[1.05,3.31]],WALL=1.306,FALL=1.15;
const inset=y=>{for(let i=1;i<ROOF.length;i++)if(y<=ROOF[i][1])return lerp(ROOF[i-1][0],ROOF[i][0],Math.max(0,(y-ROOF[i-1][1])/(ROOF[i][1]-ROOF[i-1][1])));return 1.05};
// the windshields: flat from the post in the middle to the corner, then the pillar
const XW=1.06*q7,glass=(x,y)=>{x=Math.abs(x);const r=.10*(y-1.55)/.95;return x<=XW?.06+.30*x/XW+r:lerp(.36+r,D0,(x-XW)/(X0-XW))},sign=(x,y)=>box(x)+inset(y)*FALL;
export const front7=(x,y)=>y<=1.50?nose(x):y<1.56?lerp(nose(x),glass(x,1.56),(y-1.50)/.06):y<=2.50?glass(x,y):y<2.56?lerp(glass(x,2.5),sign(x,2.56),(y-2.5)/.06):sign(x,y);
const U=[0,0,1,0,1,1,0,1],mul=(c,k)=>c.map(v=>v*k);
// a sheet of points, rows upward, columns from the car's right side round to its left; smooth, or left out where col says null
function sheet(b,P,col){const R=P.length,C=P[0].length,N=P.map(r=>r.map(()=>[0,0,0]));
  for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++){const A=P[r][c],B=P[r][c+1],D=P[r+1][c+1],E=P[r+1][c],a=[D[0]-A[0],D[1]-A[1],D[2]-A[2]],e=[E[0]-B[0],E[1]-B[1],E[2]-B[2]],n=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],l=Math.hypot(...n);if(l<1e-7)continue;for(const q of[N[r][c],N[r][c+1],N[r+1][c+1],N[r+1][c]])for(let i=0;i<3;i++)q[i]+=n[i]/l}
  for(const r of N)for(const n of r){const l=Math.hypot(...n)||1;for(let i=0;i<3;i++)n[i]/=l}
  for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++){const q=col(r,c);if(q)put(b,[[r,c],[r,c+1],[r+1,c+1],[r+1,c]].map(([i,j])=>[P[i][j],N[i][j]]),q)}}
function put(b,v,c){b.room(4,6);const k=b.n;v.forEach(([p,n],i)=>b.v(p[0],p[1],p[2],n[0],n[1],n[2],U[i*2],U[i*2+1],c[0],c[1],c[2]));for(const i of[0,1,2,0,2,3])b.i[b.m++]=k+i}
// four corners in any order round, made to face the front (or the way asked)
const facing=(b,a,c,d,e,col,to=[0,0,-1])=>{const x=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],y=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];n[0]*to[0]+n[1]*to[1]+n[2]*to[2]>=0?b.quad(a,c,d,e,U,col):b.quad(e,d,c,a,U,col)};
// an opening with round corners in a rectangle: pairs of points, on the edge of the sheet and on the edge of the hole. rad: bottom inner, bottom outer, top outer, top inner
function hole([x0,x1,y0,y1],[a0,a1,b0,b1],rad,n=56){const cx=(a0+a1)/2,cy=(b0+b1)/2,A=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>Math.atan2(y-cy,x-cx)),L=[...A,...Array.from({length:n},(_,i)=>(i/n*2-1)*Math.PI)].sort((p,q)=>p-q);
  const within=(x,y)=>{if(x<a0||x>a1||y<b0||y>b1)return false;const l=x<cx,d=y<cy,r=rad[d?l?0:1:l?3:2],u=l?a0+r-x:x-a1+r,v=d?b0+r-y:y-b1+r;return u<=0||v<=0||Math.hypot(u,v)<=r};
  return L.map(a=>{const c=Math.cos(a),s=Math.sin(a),e=Math.min(c>0?(x1-cx)/c:c<0?(x0-cx)/c:9,s>0?(y1-cy)/s:s<0?(y0-cy)/s:9);let u=0,v=e;for(let i=0;i<22;i++){const m=(u+v)/2;within(cx+c*m,cy+s*m)?u=m:v=m}return{o:[cx+c*e,cy+s*e],i:[cx+c*u,cy+s*u],c:[cx,cy]}})}
export function nose7(b,{h,K,L,ks,PR,pl,rear,colors:{GRN,WHT,SHO,ROOFC,BLK},lampR,lampW,mark}){
  const cols=[...PLAN7,...PLAN7.slice(0,-1).reverse().map(([x,d])=>[-x,d])],w=y=>pl(PR,y)/1.32;
  // ---- below the glass: black behind the bumper, then green, then the white sill that steps back to the windshields
  const rows=[.36,.58,.80,1.11,1.42,1.50,1.525,1.56],P=rows.map(y=>cols.map(([x,d])=>[x*w(y),y,front7(x,y)-h]));sheet(b.body,P,(r,c)=>{const m=(Math.abs(cols[c][0])+Math.abs(cols[c+1][0]))/2;return r==0||r>1&&r<4&&m>.655*q7&&m<.945*q7?null:r<5?GRN:WHT});sheet(b.dark,P.slice(0,2),()=>BLK);
  // ---- the pillars at the corners
  const lift=[1.56,2.03,2.5],post=lift.map(y=>cols.map(([x])=>[x,y,front7(x,y)-h]));sheet(b.body,post,(r,c)=>Math.min(Math.abs(cols[c][0]),Math.abs(cols[c+1][0]))>1.055*q7?WHT:null);
  for(const g of[1,-1]){const at=(y,o=0)=>([x,v])=>[g*x,v,y(x,v)-h-o];
    {const x1=X0*Math.sin(RAD[2]),z=at(front7);facing(b.body,z([XW,1.56]),z([x1,1.56]),z([x1,2.5]),z([XW,2.5]),WHT)}
    // two flat panes, each in black rubber with round corners, and one post between them
    {const H=hole([0,XW,1.56,2.5],[.040,1.015*q7,1.60,2.485],[.05,.15,.09,.05]),p=at(glass),q=at(glass,.010),n=at(glass,-.012);for(let i=0;i<H.length;i++){const A=H[i],B=H[(i+1)%H.length],s=(v,k)=>[v.c[0]+(v.i[0]-v.c[0])*k,v.c[1]+(v.i[1]-v.c[1])*k];facing(b.body,p(A.o),p(B.o),p(B.i),p(A.i),WHT);facing(b.dark,q(A.i),q(B.i),q(s(B,.945)),q(s(A,.945)),BLK);facing(b.pane,n(A.i),n(B.i),n(A.c),n(A.c),[1,1,1])}}
    // the lamps: a hollow in the green, darker the deeper it goes; red above, white below
    {const z0=.252,H=hole([X0*Math.sin(RAD[6]),X0*Math.sin(RAD[4]),.80,1.42],[.688*q7,.914*q7,.835,1.385],[.105,.105,.105,.105],40),p=at(front7),q=([x,y])=>[g*x,y,z0-h];for(let i=0;i<H.length;i++){const A=H[i],B=H[(i+1)%H.length];facing(b.body,p(A.o),p(B.o),p(B.i),p(A.i),GRN);const m=[g*(.80*q7-(A.i[0]+B.i[0])/2),1.11-(A.i[1]+B.i[1])/2,0];facing(b.body,p(A.i),p(B.i),q(B.i),q(A.i),mul(GRN,.42),m);facing(b.body,q(A.i),q(B.i),q(A.c),q(A.c),mul(GRN,.55))}
      for(const[y,c]of[[1.238,lampR],[.982,lampW]]){const z=z0-h;b.dark.add(new T.CylinderGeometry(.093,.098,.05,24),M(g*.80*q7,y,z-.02,0,Math.PI/2),[.045,.047,.048]);b.dark.add(new T.TorusGeometry(.086,.012,8,26),M(g*.80*q7,y,z-.048),[.44,.45,.45]);b.lamp.add(new T.SphereGeometry(.094,18,8,0,Math.PI*2,0,.98),M(g*.80*q7,y,z+.012,0,-Math.PI/2),c)}}}
  // ---- the sign box: out over the glass, and up into the roof
  const V=[[2.5,x=>glass(x,2.5)],[2.505,x=>lerp(sign(x,2.56),glass(x,2.5),.55)],[2.525,x=>sign(x,2.56)+.022*(1-Math.pow(Math.abs(x)/X0,4))],[2.565,x=>sign(x,2.565)],[2.68,x=>sign(x,2.68)],[2.80,x=>sign(x,2.80)]];sheet(b.body,V.map(([y,f])=>cols.map(([x])=>[x*(y>2.75?WALL/1.32:1-(y-2.5)*.035),y,f(x)-h])),r=>r<4?WHT:SHO);
  {const back=[L,...ks.filter(d=>d>D0&&d<L).sort((p,q)=>q-p)],path=[...back.map(d=>[WALL*K(d),d,1]),...cols.map(([x])=>[x*WALL/1.32,box(x),0]),...back.slice().reverse().map(d=>[-WALL*K(d),d,1])],R=ROOF.map(([i,y])=>path.map(([x,d,s])=>[x*(1-i/WALL),y,(s?Math.max(d,D0+i*FALL):d+i*FALL)-h]));
    sheet(b.body,R,r=>r<4?SHO:ROOFC);const Q=R[R.length-1],n=Q.length-1;for(let i=0;i<n/2;i++)b.body.quad(Q[i],Q[i+1],Q[n-i-1],Q[n-i],U,ROOFC,ROOFC,[0,1,0])}
  // the black window of the sign, bent with the box, glossy
  {const pane=(k,W,y0,y1,r,o,c)=>{const v=[];for(let i=0;i<=5;i++)v.push(y0+r*(1-Math.cos(i/5*Math.PI/2)));for(let i=1;i<4;i++)v.push(lerp(y0+r,y1-r,i/4));for(let i=5;i>=0;i--)v.push(y1-r*(1-Math.cos(i/5*Math.PI/2)));
      sheet(b[k],v.map(y=>{const e=Math.max(0,y0+r-y,y-y1+r),hw=W-r+Math.sqrt(Math.max(0,r*r-e*e));return Array.from({length:27},(_,j)=>{const x=hw*(1-j/13);return[x,y,sign(x,y)-h-o]})}),()=>c)};pane('dark',.815,2.580,2.955,.12,.010,[.030,.031,.033]);pane('dark',.785,2.606,2.930,.09,.014,[.006,.007,.007]);/* no glass over it: by day that is dark (trolley3d.js), and the letters have to be read */
    for(const g of[1,-1])b.lamp.add(new T.SphereGeometry(.030,12,6),M(g*.715,2.768,sign(.715,2.768)-h-.008),mark)}
}
