import*as T from'three';import{Buf,lerp}from'../beacon/core.js';
// The front of the seats, after the user's photo of 3671 (28 Dec): a big panel, flat across the car like the user's drawing (29 Dec: never swinging out toward the riders), a steel post, then the opening with the car's number over it, slanting back
// to the front door, with the curtain and the farebox in it, then one more panel with the exit sign. The same on the 7, 8 and 9; only what the panels are made of differs.
// Two points per piece: [metres right of the middle, metres back from the nose]
export const front=(N,S)=>{const d=N.dp,q=(S.Rd||S.Ld)[0];return{strip:[-.90,d+.018],post:[-.10,d+.018],end:[.74,q.a-.045],top:2.50}};
// a straight piece from p to q: at(t, y, o) = t metres along, y up, o toward the seats
export const piece=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z),u=[x/l,z/l];return{l,at:(t,y,o=0)=>[p[0]+u[0]*t-u[1]*o,y,p[1]+u[1]*t+u[0]*o]}};
// the curtain hangs from a rail in the opening. k: 0 = it hangs there, 1 = stowed against the post
export function folds(b,type,N,S,k,P){const F=front(N,S),s=piece(F.post,F.end),n=26,c=type==8?[.040,.040,.043]:[.026,.027,.030],H=N.hi,q0=b.n,rows=[[H+.10,1.25,1],[H+.72,1.1,lerp(1,.55,k)],[H+1.02,1.0,lerp(1,.50,k)],[F.top-.07,.7,1]];
  const fold=(i,[y,a,w])=>{const t=.03+i/n*s.l*lerp(.62,.17,k)*w,o=(Math.sin(i*2.3)*.030+Math.sin(i*1.05+1)*.016)*a*lerp(1,1.5,k);return P(...s.at(t,y,o-.02))};
  for(let i=0;i<n;i++){const l=.72+.42*Math.abs(Math.sin(i*1.15+.4)),m=c.map(v=>v*l);for(let j=0;j<3;j++)b.quad(fold(i,rows[j]),fold(i+1,rows[j]),fold(i+1,rows[j+1]),fold(i,rows[j+1]),[0,0,1,0,1,1,0,1],m)}
  for(let j=q0;j<b.n;j++)b.f[j*11+6]=60.5}
// one you can pull: set(0..1)
export function curtain(type,N,S,{off,yo=0,mat,bake}){const mk=k=>{const b=new Buf();folds(b,type,N,S,k,(x,y,d)=>[x,y+yo,d-off]);if(bake)bake(b);return b},A=mk(0),B=mk(1),a=A.f.slice(0,A.n*11),e=B.f.slice(0,B.n*11),g=A.geometry(),buf=g.attributes.position.data,m=new T.Mesh(g,mat);let was=0;m.frustumCulled=false;
  return{mesh:m,set(k){if(k==was)return;was=k;const f=buf.array;for(let i=0;i<f.length;i++)f[i]=a[i]+(e[i]-a[i])*k;for(let i=0;i<f.length;i+=11){const l=Math.hypot(f[i+3],f[i+4],f[i+5])||1;f[i+3]/=l;f[i+4]/=l;f[i+5]/=l}buf.needsUpdate=true;g.computeBoundingSphere()}}}
