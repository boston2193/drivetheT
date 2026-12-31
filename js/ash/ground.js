// How high the ground lies between JFK/UMass and Ashmont. Out in the streets from the heights of the map, beside the line from sections across it taken every
// 20 m (US Geological Survey), and right at the rails whatever the bed of the railway needs. Made by tools/build_branch.py.
import{PORTAL_F,ASH_E}from'../track.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const Z0=5400,S0=15146,END=19130,CUT=3.7;
export function terrain(track,d){
  const e=d.elev,C=d.sec,O=C.off,BR=d.bridges;
  const nat=(x,z)=>{const u=clamp((x-e.x)/e.g,0,e.nx-1.001),v=clamp((z-e.z)/e.g,0,e.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*e.nx+i,V=e.v;return((V[k]*(1-a)+V[k+1]*a)*(1-b)+(V[k+e.nx]*(1-a)+V[k+e.nx+1]*a)*b)/10};
  const sec=(s,l)=>{const v=clamp((s-C.s0)/C.every,0,C.h.length-1.001),i=v|0,t=v-i;let j=0;while(j<O.length-2&&l>O[j+1])j++;const u=clamp((l-O[j])/(O[j+1]-O[j]),0,1),A=C.h[i],B=C.h[i+1];return(A[j]*(1-u)+A[j+1]*u)*(1-t)+(B[j]*(1-u)+B[j+1]*u)*t};
  // the nearest place on the line: [s, metres to the right of our track]
  const H=new Map(),K=x=>Math.floor(x/40);for(let s=15080;s<=END;s+=4){const f=track.frame(s),k=K(f.x)+','+K(f.z);(H.get(k)||H.set(k,[]).get(k)).push([f.x,f.z,f.rx,f.rz,s])}
  const loc=(x,z,R=3)=>{const a=K(x),b=K(z);let m=1e18,q=null;for(let r=0;r<=R;r++){for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++){if(Math.max(Math.abs(i-a),Math.abs(j-b))!=r)continue;const L=H.get(i+','+j);if(L)for(const p of L){const D=(p[0]-x)**2+(p[1]-z)**2;if(D<m){m=D;q=p}}}if(q&&m<(r*40)**2)break}if(!q)return null;const dx=x-q[0],dz=z-q[1];return[q[4]+dx*q[3]-dz*q[2],dx*q[2]+dz*q[3]]};
  const near=(x,z,R=6)=>{const q=loc(x,z,R);if(!q)return 999;const w=track.sep(q[0]);return Math.max(0,Math.abs(q[1]+w/2)-w/2)};
  // the beds of the other tracks and of the expressway: points with a height, how wide it is level, and how soon the land takes over
  const B=new Map(),put=(x,z,y,r,f)=>{const k=Math.floor(x/16)+','+Math.floor(z/16);(B.get(k)||B.set(k,[]).get(k)).push([x,z,y,r,f])},under=(x,z)=>{for(const[a,b,r]of d.gaps)if((x-a)**2+(z-b)**2<r*r)return true;const q=loc(x,z,1);return!!q&&BR.some(b=>q[0]>b[0]&&q[0]<b[1])&&Math.abs(q[1])<45};
  const line=(r,i0,F)=>{for(let i=i0;i+5<r.length;i+=3){const n=Math.max(1,Math.ceil(Math.hypot(r[i+3]-r[i],r[i+4]-r[i+1])/3));for(let k=0;k<n;k++){const t=k/n;F(r[i]+(r[i+3]-r[i])*t,r[i+1]+(r[i+4]-r[i+1])*t,r[i+2]+(r[i+5]-r[i+2])*t)}}};
  for(const r of d.rails)line(r,1,(x,z,y)=>under(x,z)||put(x,z,y-.72,3,5));for(const r of d.roads)if(r[1]==2)line(r,2,(x,z,y)=>put(x,z,y-.55,r[0]/2+1,11));
  const bed=(x,z,n)=>{const a=Math.floor(x/16),b=Math.floor(z/16);let m=0,y=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const p of B.get(i+','+j)||[]){const D=Math.hypot(p[0]-x,p[1]-z);if(D<p[3]+p[4]){const k=1-st(p[3],p[3]+p[4],D);if(k>m){m=k;y=p[2]}}}return n+(y-n)*m};
  const cove=d.water,wet=(x,z)=>cove.some(p=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!=(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c});
  // the land without the railway
  const land=(x,z,q=loc(x,z,3),b=q&&BR.find(b=>q[0]>b[0]&&q[0]<b[1]))=>{if(z<Z0-.5)return 1.9;/* that is the land of js/rlx */let n=nat(x,z);if(q&&q[0]>S0-60&&q[0]<END){const a=Math.abs(q[1]);if(a<120)n+=(sec(q[0],q[1])-n)*(1-st(85,120,a));if(b)n+=(b[2]-n)*(1-st(26,60,a))}n=bed(x,z,n);return z>5500&&wet(x,z)?Math.min(n,-.9):n};
  // height of the ground. b: under which bridge we are, if any; t: true above the tunnel
  const ground=(x,z,q=loc(x,z,3),b=q&&BR.find(b=>q[0]>b[0]&&q[0]<b[1]),t=q&&q[0]>PORTAL_F&&q[0]<ASH_E)=>{let n=land(x,z,q,b);if(!q||q[0]>=END)return n;const[s,l]=q,w=track.sep(s),e=l>-w/2?l:-w-l;if(e>41||b||z<Z0-.5)return n;const yr=track.height(s);
    if(t){const y=yr+5.15;return n<y?y+(n-y)*st(4.5,17,e):n}
    const yb=yr-.62;let edge=CUT;edge+=4.4*(1-st(66,72,Math.abs(s-17007)));if(s>18700)edge=9.3-5*st(19010,19050,s);const c=clamp(Math.abs(n-yb)*1.5,1.6,s>18700?2.4:15);return yb+(n-yb)*st(edge,edge+c,e)};
  return{ground,land,nat,loc,near,under,bridge:s=>BR.find(b=>s>b[0]&&s<b[1])}}
