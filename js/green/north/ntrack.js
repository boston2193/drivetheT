import{Track,soften}from'../../track.js';import{GTrack,pchip,SEP}from'../gtrack.js';
// The Green Line north of Government Center, to Union Square. The map's metres simply go on below zero (0 = where data/dline.json begins, 318 = Government Center).
// The two tracks rarely run side by side up here: they split round Haymarket, lie on two levels at North Station and go round different sides of the
// Brickbottom yards. So each has its own line and its own heights; `s` on the inbound one is roughly the place beside it on the outbound one.
export const NP=-915,NEND=-3768;// the mouth of the tunnel at Science Park; the buffer stops at Union Square
// platforms [from, to]; out/in: where the train stops (its nose is 10.5 m further on, the marker 12); os/is: side of the platform, seen by the driver (1 = right)
export const NSTOPS=[
  {name:'Union Square',p:[-3723,-3655],out:-3669.5,in:-3708.5,os:-1,is:-1},
  {name:'Lechmere',p:[-2089,-1984],out:-2003,in:-2069,os:-1,is:-1},
  {name:'Science Park/West End',p:[-1237,-1158],out:-1182.5,in:-1222.5,os:1,is:1},
  {name:'North Station',p:[-504,-375],out:-396,in:-483,os:-1,is:1},
  {name:'Haymarket',p:[-83,4],out:-10.5,in:-68.5,os:-1,is:-1}];
// heights of the rails
// (the survey of 2021 plus 0.2 m: tools/build_glx.py). Coming from Union Square the outbound track climbs to 16.8 m and the branch to Medford joins it up there; the inbound one leaves, turns and passes under both
const UPO=[[-3800,2.67],[-3768,2.67],[-3460,3.74],[-3268,5.06],[-3208,4.99],[-3012,3.76],[-2988,3.85],[-2932,4.48],[-2916,4.77],[-2900,5.35],[-2828,9.08],[-2804,10.16],[-2784,10.78],[-2736,11.8],[-2716,12.39],[-2696,13.29],[-2640,16.34],[-2628,16.72],[-2616,16.81],[-2544,16.31],[-2500,15.64],[-2460,14.8],[-2356,13.19],[-2308,12.7],[-2232,12.48],[-1988,12.51],[-1828,12.34],[-1556,12.53],[-1252,12.53],[-1176,12.39],[-1156,12.14],[-1136,11.45],[-1116,10.33],[-1060,6.78],[-916,-2.4],[-880,-3.7]],UPI=[[-3800,2.67],[-3768,2.71],[-3472,3.67],[-3300,4.9],[-3256,5.08],[-3204,4.95],[-2924,3.25],[-2880,3.24],[-2840,3.54],[-2740,4.83],[-2712,5.61],[-2692,6.62],[-2672,8.1],[-2648,10.13],[-2620,12.98],[-2608,13.84],[-2596,14.51],[-2576,15.31],[-2564,15.62],[-2548,15.77],[-2488,15.38],[-2348,13.08],[-2316,12.68],[-2284,12.5],[-2020,12.51],[-1940,12.71],[-1884,12.41],[-1268,12.51],[-1172,12.35],[-1152,12.07],[-1136,11.5],[-1116,10.41],[-1060,6.85],[-916,-2.4],[-880,-3.4]];
const HO=[...UPO,[-820,-4.6],[-520,-5.4],[-355,-5.4],[-240,-3.6],[-92,-1.5],[14,-1.5],[212,3]],HI=[...UPI,[-820,-3.9],[-690,-2.2],[-520,.1],[-345,.1],[-215,-.9],[-92,-1.5],[14,-1.5],[205,3],[384,3]];
export const hIn=pchip(HI);// the inbound rails
// mph, from the outbound driver's seat; 6 on the ramp is what the little signs there really say
export const NCODES=[[NEND,10],[-3570,25],[-3249,35],[-2897,25],[-2692,10],[-2575,25],[-2135,10],[-1970,25],[-1275,10],[-1160,15],[-1000,6],[-840,15],[-530,10],[-355,15],[-110,10],[72,15]];
export async function north(){const g=await fetch('data/glx.json').then(r=>{if(!r.ok)throw Error('The map to Union Square did not load ('+r.status+')');return r.json()});return g}
// the outbound track: data/dline.json with the new metres put in front
export class LTrack extends GTrack{
  constructor(g,d,H,S){super([...g.out,...d.c],d.step,[...(g.HO?g.HO(HO):HO),...H.filter(q=>q[0]>212)],[]);this.s0=g.s0;this.len=this.end=this.len+g.s0;const low=[],a=new Track(soften([...g.out,...d.c.slice(0,400)],4,()=>8),4);
    // how far away the inbound track is, for whoever needs just that
    const N=[];for(let i=0;i+3<g.inn.length;i+=2)for(let k=0;k<4;k++)N.push([g.inn[i]+(g.inn[i+2]-g.inn[i])*k/4,g.inn[i+1]+(g.inn[i+3]-g.inn[i+1])*k/4]);/* the same line as the trains really follow (NIn): even steps, corners softened */const Q=[];{let d=0,w=0;const q=g.inn;for(let i=0;i+3<q.length;i+=2){const l=Math.hypot(q[i+2]-q[i],q[i+3]-q[i+1]);while(w<=d+l){const t=(w-d)/(l||1);Q.push(q[i]+(q[i+2]-q[i])*t,q[i+1]+(q[i+3]-q[i+1])*t);w+=4}d+=l}}const J=new Track(soften(Q,4,()=>7),4),M=[];for(let d=0;d<J.len;d+=2)M.push(J.xz(d));for(let s=g.s0+8;s<62;s+=s>-130?4:24){const f=s>-130?dirAt(this,s):dirAt(a,s-g.s0);let b=1e9,v=4;/* round Haymarket to the centimetre: the hall lays its rails with this, and they have to meet the ones in the tunnel */if(s>-130){let pu=null,pl=0;for(const[x,z]of M){const u=(x-f.x)*f.tx+(z-f.z)*f.tz,l=-((x-f.x)*f.rx+(z-f.z)*f.rz);if(pu!=null&&pu*u<=0&&Math.abs(pu-u)<9){const q=pl+(l-pl)*(pu/((pu-u)||1));if(q>1&&q<b&&q<60){b=q;v=q}}pu=u;pl=l}}else for(const[x,z]of N){const u=(x-f.x)*f.tx+(z-f.z)*f.tz,l=-((x-f.x)*f.rx+(z-f.z)*f.rz);if(Math.abs(u)<1.2&&l>1&&Math.abs(u)+l*.2<b){b=Math.abs(u)+l*.2;v=l}}if(b<1e9)low.push([s,v])}
    /* from Government Center on they are neighbours again */this.S=pchip([...low,[222,4.2],[384,4.2],...SEP.filter(q=>q[0]>390),...S])}
  xz(s){return super.xz(s-this.s0)}
}
const dirAt=(t,s)=>{const[x,z]=t.xz(s),[a,b]=t.xz(s-1.5),[c,d]=t.xz(s+1.5),l=Math.hypot(c-a,d-b)||1,tx=(c-a)/l,tz=(d-b)/l;return{x,z,tx,tz,rx:-tz,rz:tx}};
// the inbound track, from Union Square to where Government Center's own drawing (gov.js) takes over
export class NIn{
  constructor(g,gp,b,tk){this.gp=gp;const a=g.inn.slice(),q=gp.inb,e=q.xz(q.len);while(a.length>8&&(Math.hypot(a[a.length-2]-e[0],a[a.length-1]-e[1])<3||past(a,e)))a.length-=2;const n0=a.length/2;
    for(let d=q.len;d>=gp.i0;d-=4)a.push(...q.xz(d));
    // even steps
    const P=[];{let L=0;const D=[0];for(let i=2;i<a.length;i+=2)D.push(L+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]));let k=0;for(let u=0;u<=L;u+=4){while(k<D.length-2&&D[k+1]<u)k++;const t=(u-D[k])/(D[k+1]-D[k]||1);P.push(a[k*2]+(a[k*2+2]-a[k*2])*t,a[k*2+1]+(a[k*2+3]-a[k*2+1])*t)}this.gov=D[n0]}
    this.t=new Track(soften(P,4,()=>7),4);this.b=b;
    // metres here -> the place beside it on the outbound track
    const K=[];let near=0;const X=[];for(let s=g.s0;s<60;s+=4)X.push([s,...tk.xz(s)]);/* at Haymarket the two tracks swing apart: closer steps there, up to the end of the station, or the platform and the tunnel end metres away from where the train thinks they are */for(let d=0,fin=false;d<=this.t.len-40&&!fin;d+=K.length&&K[K.length-1][0]>-230?20:60){const[x,z]=[P[Math.round(d/4)*2],P[Math.round(d/4)*2+1]];let m=1e18,j=near;for(let i=near;i<Math.min(X.length,near+60);i++){const v=(X[i][1]-x)**2+(X[i][2]-z)**2;if(v<m){m=v;j=i}}near=j;let s=X[j][0];for(let w=2;w>.05;w/=2)for(const e of[s-w,s+w]){const q=tk.xz(Math.max(X[0][0],e)),v=(q[0]-x)**2+(q[1]-z)**2;if(v<m){m=v;s=Math.max(X[0][0],e)}}if(s>34){fin=true;continue}if(!K.length||s>K[K.length-1][0]+15)K.push([s,d])}
    const end=this.t.len,sEnd=b,sGov=b+gp.i0-gp.I1;K.push([sGov,end-(sEnd-sGov)],[sEnd,end]);this.K=K;this.d=pchip(K);this.h=g.HI?pchip(g.HI(HI)):hIn}
  sep(){return 0}height(s){return this.h(s)}
  xz(s){const v=this.t.xz(this.d(s));if(s<200)return v;const q=this.gp.inb,w=q.xz(Math.max(0,Math.min(q.len,this.gp.i0+this.b-s))),t=Math.min(1,(s-200)/36);return[v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t]}
  frame(s){const[x,z]=this.xz(s),[a,b]=this.xz(s-1.2),[c,d]=this.xz(s+1.2),l=Math.hypot(c-a,d-b)||1,tx=(c-a)/l,tz=(d-b)/l;return{x,y:this.h(s),z,tx,tz,rx:-tz,rz:tx,grade:(this.h(s+3)-this.h(s-3))/Math.max(1,this.d(s+3)-this.d(s-3))}}
  point(s,l=0,u=0){const f=this.frame(s);return[f.x+f.rx*l,f.y+u,f.z+f.rz*l]}
  yaw(s){const f=this.frame(s);return Math.atan2(-f.tx,-f.tz)}
}
// is the last point already further along than e?
const past=(a,e)=>{const n=a.length,dx=a[n-2]-a[n-6],dz=a[n-1]-a[n-5];return(e[0]-a[n-2])*dx+(e[1]-a[n-1])*dz<0};
// from the street's point of view: how much daylight there is at s, 0..1 (both mouths of the downtown tunnel)
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const daylight=(s,P)=>s<0?1-ss(NP-28,NP+6,s):ss(P-6,P+34,s),outside=(s,P)=>s>P||s<NP;
