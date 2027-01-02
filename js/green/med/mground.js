// How high the ground lies along one of the four pieces of the way to Medford/Tufts (a sister of js/orx/ground.js). Out in the streets a grid of 50 m; within 120 m of the line the laser survey of 2021,
// every metre across; and at the rails whatever their bed needs. The walls of the trench stand on their own, left and right (tools/build_medford.py).
import{locator}from'../../brt/way.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const ROOM=3.05;// from the middle of our track: as far as the bed is level
export function terrain(way,d){
  const e=d.elev,C=d.sec,O=C.off,BR=d.bridges,W=s=>way.sep(s),S0=d.s0,S1=d.s1,K=O.length;
  const nat=(x,z)=>{const u=clamp((x-e.x)/e.g,0,e.nx-1.001),v=clamp((z-e.z)/e.g,0,e.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*e.nx+i,V=e.v;return((V[k]*(1-a)+V[k+1]*a)*(1-b)+(V[k+e.nx]*(1-a)+V[k+e.nx+1]*a)*b)/10};
  const sec=(s,l)=>{const v=clamp((s-C.s0)/C.every,0,C.h.length-1.001),i=v|0,t=v-i;let a=0,b=K-1;while(b-a>1){const m=a+b>>1;O[m]<=l?a=m:b=m}const u=clamp((l-O[a])/(O[b]-O[a]),0,1),A=C.h[i],B=C.h[i+1];return((A[a]*(1-u)+A[b]*u)*(1-t)+(B[a]*(1-u)+B[b]*u)*t)/10};
  const loc=locator(way),near=(x,z,R=6)=>{const q=loc(x,z,R);if(!q)return 999;const w=W(q[0]);return Math.max(0,Math.abs(q[1]+w/2)-w/2)};
  const bridge=s=>BR.find(b=>s>b[0]&&s<b[1]),offs=(L,s)=>{let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const a=L[i],b=L[i+1];return a[1]+(b[1]-a[1])*clamp((s-a[0])/(b[0]-a[0]||1),0,1)},
    of=L=>s=>{for(const w of L)if(s>=w[0]&&s<=w[1])return offs(w[2],s);return 0},
    // metres from our track to the wall on the right and to the one on the left (beyond the commuter rail); 0 = there is none
    wr=of(d.wr),wl=of(d.wl);
  const under=(x,z)=>{const q=loc(x,z,1);return!!q&&!!bridge(q[0])&&Math.abs(q[1])<45};
  // the beds of the commuter rail and of the yard: points with a height, how wide it is level, and how soon the land takes over
  const B=new Map(),put=(x,z,y,r,f)=>{const k=Math.floor(x/16)*8192+Math.floor(z/16);(B.get(k)||B.set(k,[]).get(k)).push([x,z,y,r,f])};
  const line=(r,i0,F)=>{for(let i=i0;i+5<r.length;i+=3){const n=Math.max(1,Math.ceil(Math.hypot(r[i+3]-r[i],r[i+4]-r[i+1])/3));for(let k=0;k<n;k++){const t=k/n;F(r[i]+(r[i+3]-r[i])*t,r[i+1]+(r[i+4]-r[i+1])*t,r[i+2]+(r[i+5]-r[i+2])*t)}}};
  for(const r of d.rails)if(!r.own)line(r,1,(x,z,y)=>under(x,z)||put(x,z,y-.72,2.6,2.2));
  const bed=(x,z,n)=>{const a=Math.floor(x/16),b=Math.floor(z/16);let m=0,y=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const p of B.get(i*8192+j)||[]){const D=Math.hypot(p[0]-x,p[1]-z);if(D<p[3]+p[4]){const k=1-st(p[3],p[3]+p[4],D);if(k>m){m=k;y=p[2]}}}return n+(y-n)*m};
  // the land without the railway
  const land=(x,z,q=loc(x,z,3),b=q&&bridge(q[0]))=>{let n=nat(x,z);if(q){const a=Math.abs(q[1]);if(a<120)n+=(sec(q[0],q[1])-n)*(1-st(85,120,a));if(b)n+=(b[2]-n)*(1-st(26,60,a))}return n};
  const ground=(x,z,q=loc(x,z,3),b=q&&bridge(q[0]))=>{let n=land(x,z,q,b);if(!q||b)return n;const[s,l]=q,w=W(s);if(l>60||l<-90)return n;const yb=way.height(s)-.62,R=wr(s),L=wl(s);
    if(R&&l>0){if(l<R)return yb;return Math.max(n,sec(s,R+1.2),yb+.2)}
    if(L&&l<-L)return Math.max(n,sec(s,-L-1.2),yb+.3);
    // inside the trench the survey is rounded off by what stands at its edges: nothing there rises above the beds
    if(L&&l<-w-ROOM&&l>-L)n=Math.min(n,yb+.5);
    n=bed(x,z,n);const g=l>-w/2?l-ROOM:-w-l-ROOM,c=clamp(Math.abs(n-yb)*1.5,.9,15);return g<0?yb:yb+(n-yb)*st(0,c,g)};
  return{ground,land,nat,sec,loc,near,under,bridge,wr,wl,decked:()=>null,walled:()=>null,wet:()=>false}}
