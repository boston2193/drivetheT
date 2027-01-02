import{Track,soften}from'../track.js';import{pchip}from'../green/gtrack.js';
// The Orange Line southbound, Wellington to Massachusetts Avenue: the real alignment (OpenStreetMap, tools/build_orange.py). s = metres from a point 480 m before Wellington.
// Heights outdoors come from the survey of the ground. There is no public survey of the tunnels: how deep they lie is an estimate.
export class OTrack extends Track{
  // x: the two ends, north to Oak Grove and south to Forest Hills (data/orangeway.json, tools/build_orange_ends.py). Metres below zero lie north of the point where the old data begins
  constructor(d,x){super(soften([...x.north,...d.c,...x.south],d.step,()=>9),d.step,{s0:x.n0});this.x=x;this.len=x.n0+this.len;this.h=pchip(d.H.map(([s,h])=>[s,s<=4200?Math.max(h,GROUND+.72):h]))/* the stones have to lie on the ground, not in it */;this.S=pchip(d.sep.map(([s,v])=>[s,s>6160&&s<7110?Math.max(v,3.98):v]))/* the map draws the two tubes of State (and a wall between the tracks needs its room) */}
  // the lists of the ends: one value every x.hs metres, those of the middle left out (h0 to h1)
  end(L,s){const x=this.x,n=s<0,o=n?0:x.h0-x.h1,a=n?0:x.h0,b=n?x.h0-1:L.length-1,f=Math.max(0,(s-x.n0)/x.hs+o),i=Math.max(a,Math.min(b-1,Math.floor(f))),t=Math.max(0,Math.min(1,f-i)),p=L[Math.max(a,i-1)],q=L[i],r=L[i+1],w=L[Math.min(b,i+2)];return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t)}
  height(s){return s<-8?this.end(this.x.h,s):s>END+8?this.end(this.x.h,s):this.h(Math.max(0,s))}
  sep(s){return s<-8?this.end(this.x.sep,s):s>END+8?this.end(this.x.sep,s):this.S(Math.max(0,s))}
  // the three tracks of the railway beside the south end: metres to our side of each (k = 0, 1, 2, the nearest first), and how much lower they lie
  nec(s,k){const n=this.x.nec,L=[n.a,n.b,n.c][k],f=Math.max(0,Math.min(L.length-1.001,(s-n.s0)/n.every)),i=Math.floor(f);return L[i]+(L[i+1]-L[i])*(f-i)}
  drop(s){const n=this.x.nec,f=Math.max(0,Math.min(n.drop.length-1.001,(s-n.s0)/n.every)),i=Math.floor(f);return n.drop[i]+(n.drop[i+1]-n.drop[i])*(f-i)}
  xz(s){const a=this.a,f=Math.min(this.n-2.001,Math.max(1,(s-this.x.n0)/this.step)),i=Math.floor(f),t=f-i,o=[];for(let k=0;k<2;k++){const p=a[i*2-2+k],q=a[i*2+k],r=a[i*2+2+k],w=a[i*2+4+k];o.push(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-w)*t*t+(3*q-p-3*r+w)*t*t*t))}return o}
  frame(s){return super.frame(Math.max(this.x.n0+8,Math.min(this.len-14,s)))}// the very ends of the data have no direction
}
export const A0=3400,GROUND=2.2;
// where the line goes into the ground, comes out of it, and goes in again
// (END: here the old data stops and the way to Forest Hills begins)
export const PORTAL=4458,OUT0=7800,OUT1=8123,OUT2=9263,END=9962,LAST=9958,MYSTIC=[1143,1447],FLY=[2851,3247];
// how much daylight: 1 in the open, falling off inside each tunnel mouth
// (COVER: the short dive north of Wellington, and the streets, parks and stations that lie on top of the line on the way to Forest Hills)
export const COVER=[[-374,-268],[9962,10058],[10113,10464],[10734,10809],[11526,11841],[12236,12260],[12489,12645],[12804,12911],[13264,13353],[13656,13855],[14348,14645]];
export const NORTH_END=-3436,SOUTH_END=14640;// where the track stops
export const cover=(s,m=0)=>COVER.find(c=>s>c[0]-m&&s<c[1]+m);
export const inside=s=>{if(s<0||s>END){const c=cover(s);return c?Math.min(s-c[0],c[1]-s):0}return middle(s)};
const middle=s=>s<=PORTAL||s>=OUT0&&s<=OUT1||s>=OUT2?0:s<OUT0?Math.min(s-PORTAL,OUT0-s):Math.min(s-OUT1,OUT2-s);
export const under=s=>{const d=inside(s);return d<=0?1:Math.pow(Math.max(0,1-d/42),2)};
// the platforms you stop at. s = middle, side: 1 right, -1 left (an island between the tracks), depth of the platform, far = a platform across the tracks
export const EDGE=1.5;
const st=(name,s,side,depth,o={})=>({name,s,side,lat:side*EDGE,depth,far:null,half:62.5,...o});
// ext: a station of the two ends, built by js/orx
export const PLAT=[
  st('Oak Grove',-3338.5,-1,8.0,{ext:1}),st('Malden Center',-2073.5,-1,6.9,{ext:1}),
  st('Wellington',750.5,-1,6.4,{open:1}),st('Assembly',1742.5,-1,8.2,{open:1}),st('Sullivan Square',2659.5,-1,5.8,{open:1}),st('Community College',3995,-1,3.7,{open:1}),
  st('North Station',5316,1,8.5,{far:-5.6}),st('Haymarket',5727.5,1,5.6,{far:-5.5}),st('State',6307,-1,3.7,{alone:1}),st('Downtown Crossing',6577.5,1,4.6),st('Chinatown',7010,1,3.6),
  st('Tufts Medical Center',7297,1,4.6,{far:-6.9}),st('Back Bay',8251,-1,4.6),st('Massachusetts Avenue',9358,-1,9.6,{open:1}),
  st('Ruggles',10027.5,-1,10,{ext:1}),st('Roxbury Crossing',10868,-1,11,{ext:1}),st('Jackson Square',11780,-1,6.6,{ext:1}),st('Stony Brook',12579,-1,7.6,{ext:1}),st('Green Street',13393.5,-1,9.5,{ext:1}),st('Forest Hills',14493,-1,11.3,{ext:1})];
// platforms for trains the other way that are not across from ours
export const NORTH=[{name:'State',s:6087,d:3.6},{name:'Downtown Crossing',s:6477,d:4},{name:'Chinatown',s:6899,d:3.6}];
// here the northbound track has a tube of its own, below the southbound one (js/orange/oway.js)
export const LOW=[6024.5,6640];
// speed limits. Up to Sullivan they are the posted ones; the rest is an estimate from the curves
export const CODES=[[-4200,25],/* 55 between Oak Grove and North Station since the fall of 2026, but not round the bends by Community College */[-3190,55],[2960,40],[4440,40],[4480,25],[4640,40],[5180,25],[5400,40],[5500,20],[5700,25],[6120,15],[6290,25],[6700,20],[6900,25],[7120,20],[7280,25],[7420,25],[7760,40],[8120,25],[8330,25],[8480,40],[9100,25],[9430,40],[14180,25],[14330,15],[14582,0]];
