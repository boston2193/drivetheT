// How high the ground lies along one of the seven pieces of the two ends of the Orange Line (a sister of js/brt/ground.js: walls whose distance changes, and lids over the line). Out in the streets a grid of 50 m from the heights of the map, beside the
// line sections across it every 10 m (US Geological Survey), and right at the rails whatever the bed of the railway needs. Made by tools/build_orange_ends.py.
import{locator}from'../brt/way.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const CUT=3.7,SEA=.55;
export function terrain(way,d){
  const e=d.elev,C=d.sec,O=C.off,BR=d.bridges,WL=d.walls,W=s=>way.sep(s),S0=d.s0,S1=d.s1;
  const nat=(x,z)=>{const u=clamp((x-e.x)/e.g,0,e.nx-1.001),v=clamp((z-e.z)/e.g,0,e.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*e.nx+i,V=e.v;return((V[k]*(1-a)+V[k+1]*a)*(1-b)+(V[k+e.nx]*(1-a)+V[k+e.nx+1]*a)*b)/10};
  const sec=(s,l)=>{const v=clamp((s-C.s0)/C.every,0,C.h.length-1.001),i=v|0,t=v-i;let j=0;while(j<O.length-2&&l>O[j+1])j++;const u=clamp((l-O[j])/(O[j+1]-O[j]),0,1),A=C.h[i],B=C.h[i+1];return(A[j]*(1-u)+A[j+1]*u)*(1-t)+(B[j]*(1-u)+B[j+1]*u)*t};
  const loc=locator(way),near=(x,z,R=6)=>{const q=loc(x,z,R);if(!q)return 999;const w=W(q[0]);return Math.max(0,Math.abs(q[1]+w/2)-w/2)};
  const bridge=s=>BR.find(b=>s>b[0]&&s<b[1]),offs=(L,s)=>{let i=0;while(i<L.length-2&&s>L[i+1][0])i++;const a=L[i],b=L[i+1];return a[1]+(b[1]-a[1])*clamp((s-a[0])/(b[0]-a[0]||1),0,1)},
    // [from, to, metres beyond the far track, metres to our right] of the walls at s
    walled=s=>{const w=WL.find(w=>s>=w[0]&&s<=w[1]);return w&&[w[0],w[1],offs(w[2],s),offs(w[3],s)]},decked=(s,m=0)=>d.decks.find(k=>s>=k[0]-m&&s<=k[1]+m),SOUTH=S0>5000;
  // the beds of the other tracks and of the highways: points with a height, how wide it is level, and how soon the land takes over
  const B=new Map(),put=(x,z,y,r,f)=>{const k=Math.floor(x/16)*8192+Math.floor(z/16);(B.get(k)||B.set(k,[]).get(k)).push([x,z,y,r,f])},under=(x,z)=>{const q=loc(x,z,1);return!!q&&!!bridge(q[0])&&Math.abs(q[1])<45};
  const line=(r,i0,F)=>{for(let i=i0;i+5<r.length;i+=3){const n=Math.max(1,Math.ceil(Math.hypot(r[i+3]-r[i],r[i+4]-r[i+1])/3));for(let k=0;k<n;k++){const t=k/n;F(r[i]+(r[i+3]-r[i])*t,r[i+1]+(r[i+4]-r[i+1])*t,r[i+2]+(r[i+5]-r[i+2])*t)}}};
  const wet=(x,z)=>d.water.some(p=>inside(p,x,z));
  for(const r of d.rails)line(r,1,(x,z,y)=>SOUTH||(q=>q&&decked(q[0]))(loc(x,z,1))||(under(x,z)&&(r.own||y>nat(x,z)+3)||!r.own&&wet(x,z))||put(x,z,y-.72,3,4));for(const r of d.roads)if(r[1]==2)line(r,2,(x,z,y)=>put(x,z,y-.55,r[0]/2+1,11));
  const bed=(x,z,n)=>{const a=Math.floor(x/16),b=Math.floor(z/16);let m=0,y=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const p of B.get(i*8192+j)||[]){const D=Math.hypot(p[0]-x,p[1]-z);if(D<p[3]+p[4]){const k=1-st(p[3],p[3]+p[4],D);if(k>m){m=k;y=p[2]}}}return n+(y-n)*m};
  // the height of the water in every pond: the sea, or a little below its banks
  const level=d.water.map(p=>{let y=1e9;for(let i=0;i<p.length;i+=2)y=Math.min(y,nat(p[i],p[i+1]));return y<4?SEA:y-.4}),pool=(x,z)=>{const i=d.water.findIndex(p=>inside(p,x,z));return i<0?null:level[i]};
  // the land without the railway
  const land=(x,z,q=loc(x,z,3),b=q&&bridge(q[0]),dry=false)=>{let n=nat(x,z);if(q&&q[0]>S0-20&&q[0]<S1+30){const a=Math.abs(q[1]);if(a<120)n+=(sec(q[0],q[1])-n)*(1-st(85,120,a));if(b&&b[2]>0)n+=(b[2]-n)*(1-st(26,60,a))}if(!dry)n=bed(x,z,n);const w=pool(x,z);return w!=null?Math.min(n,w-1.4):n};
  // height of the ground. b: under which bridge we are, if any
  const raw=(x,z,q=loc(x,z,3),b=q&&bridge(q[0]))=>{const n=land(x,z,q,b);if(!q)return n;const[s,l]=q,w=W(s),e=l>-w/2?l:-w-l;if(b&&b[2]<0&&e<17)return Math.min(n,way.height(s)-1.7);if(decked(s))return l<5&&l>(SOUTH?-w-34:-w-5)?Math.max(n,way.height(s)+(SOUTH?6.1:5.4)):n;if(e>(SOUTH?70:41)||b)return n;const yb=way.height(s)-.62,k=walled(s);if(k){const E=l>-w/2?k[3]:k[2];return e<E?(SOUTH&&l<-w-4.4?yb-way.drop(s):yb):e<16?land(x,z,q,b,true):n}
    const c=clamp(Math.abs(n-yb)*1.5,1.6,15);return yb+(n-yb)*st(CUT,CUT+c,e)};
  // d.low: tracks that dive below ours. Around them the bank is cut away, straight up behind walls
  const lows=[];for(const r of d.low||[])for(let i=1;i+5<r.length;i+=3){const n=Math.max(1,Math.ceil(Math.hypot(r[i+3]-r[i],r[i+4]-r[i+1])/1.5));for(let k=0;k<n;k++){const t=k/n;lows.push([0,1,2].map(j=>r[i+j]+(r[i+3+j]-r[i+j])*t))}}
  const deep=(x,z)=>{let D=1e9,h=0;for(const p of lows){const e=(p[0]-x)**2+(p[1]-z)**2;if(e<D){D=e;h=p[2]}}return[Math.sqrt(D),h]};
  const ground=(x,z,q=loc(x,z,3),b=q&&bridge(q[0]))=>{const y=raw(x,z,q,b);if(!lows.length||!q||q[0]<25900||q[0]>26260)return y;const[D,h]=deep(x,z);return D<5.9?Math.min(y,h-.72+(D<4.7?0:(y-h+.72)*(D-4.7)/1.2)):y};
  return{decked,raw,deep,ground,land,nat,loc,near,under,bridge,walled,level,wet,pool}}
export const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!=(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
