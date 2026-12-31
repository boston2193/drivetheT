import{Track,soften}from'../track.js';import{pchip}from'../green/gtrack.js';
// The Orange Line southbound, Wellington to Massachusetts Avenue: the real alignment (OpenStreetMap, tools/build_orange.py). s = metres from a point 480 m before Wellington.
// Heights outdoors come from the survey of the ground. There is no public survey of the tunnels: how deep they lie is an estimate.
export class OTrack extends Track{
  constructor(d){super(soften(d.c,d.step,()=>9),d.step);this.h=pchip(d.H.map(([s,h])=>[s,s<=4200?Math.max(h,GROUND+.72):h]))/* the stones have to lie on the ground, not in it */;this.S=pchip(d.sep.map(([s,v])=>[s,s>6160&&s<7110?Math.max(v,3.98):v]))/* the map draws the two tubes of State (and a wall between the tracks needs its room) */}
  height(s){return this.h(s)}
  sep(s){return this.S(s)}
  frame(s){return super.frame(Math.max(6,Math.min(this.len-12,s)))}// the very ends of the data have no direction
}
export const A0=3400,GROUND=2.2;
// where the line goes into the ground, comes out of it, and goes in again
export const PORTAL=4458,OUT0=7800,OUT1=8123,OUT2=9263,END=9962,LAST=9958,MYSTIC=[1143,1447],FLY=[2851,3247];
// how much daylight: 1 in the open, falling off inside each tunnel mouth
export const inside=s=>s<=PORTAL||s>=OUT0&&s<=OUT1||s>=OUT2?0:s<OUT0?Math.min(s-PORTAL,OUT0-s):Math.min(s-OUT1,OUT2-s);
export const under=s=>{const d=inside(s);return d<=0?1:Math.pow(Math.max(0,1-d/42),2)};
// the platforms you stop at. s = middle, side: 1 right, -1 left (an island between the tracks), depth of the platform, far = a platform across the tracks
export const EDGE=1.5;
const st=(name,s,side,depth,o={})=>({name,s,side,lat:side*EDGE,depth,far:null,half:62.5,...o});
export const PLAT=[
  st('Wellington',750.5,-1,6.4,{open:1}),st('Assembly',1742.5,-1,8.2,{open:1}),st('Sullivan Square',2659.5,-1,5.8,{open:1}),st('Community College',3995,-1,3.7,{open:1}),
  st('North Station',5316,1,8.5,{far:-5.6}),st('Haymarket',5727.5,1,5.6,{far:-5.5}),st('State',6307,-1,3.7,{alone:1}),st('Downtown Crossing',6577.5,1,4.6),st('Chinatown',7010,1,3.6),
  st('Tufts Medical Center',7297,1,4.6,{far:-6.9}),st('Back Bay',8251,-1,4.6),st('Massachusetts Avenue',9358,-1,9.6,{open:1})];
// platforms for trains the other way that are not across from ours
export const NORTH=[{name:'State',s:6087,d:3.6},{name:'Downtown Crossing',s:6477,d:4},{name:'Chinatown',s:6899,d:3.6}];
// here the northbound track has a tube of its own, below the southbound one (js/orange/oway.js)
export const LOW=[6024.5,6640];
// speed limits. Up to Sullivan they are the posted ones; the rest is an estimate from the curves
export const CODES=[[0,40],[600,45],[1880,45],[2929,40],[4440,40],[4480,25],[4640,40],[5180,25],[5400,40],[5500,20],[5700,25],[6120,15],[6290,25],[6700,20],[6900,25],[7120,20],[7280,25],[7420,25],[7760,40],[8120,25],[8330,25],[8480,40],[9100,25],[9430,20],[9520,0]];
