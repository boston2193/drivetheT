import{Track,soften,level}from'../track.js';import{pchip}from'../green/gtrack.js';
// The Blue Line outbound, the whole of it: Bowdoin to Wonderland (tools/build_blue.py). s = metres from the stop at Bowdoin.
// Heights are metres above the harbour. Outdoors: the survey of the ground. Under the harbour: the builders' own drawing of 1903, floor plus half a metre of track. Bowdoin, Government Center and Maverick were built later and are estimates.
const H=[[0,2.2],[150,1.6],[310,1.0],[440,.55],[490,.3],[560,-.6],[610,-1.6],[700,-5.1],[930,-14.4],[954,-15.2],[1012,-15.3],[1100,-17.4],[1330,-22.5],[1360,-23.2],[1700,-24.9],[1940,-26.1],[1967,-26.3],[1995,-25.5],[2100,-20.5],[2300,-10.6],[2350,-8.9],[2420,-8.5],[2520,-8.4],[2660,-7.9],[2800,-6.4],[3000,-4.3],[3130,-2.9],[3210,-2.4],[3300,1.7],[3440,3.3],[3500,3.5],[3560,3.5],[3850,3.0],[3978,-3.2],[4060,-3.5],[4142,-3.2],[4262,2.3],[4400,2.6],[4900,3.1],[5400,3.6],[5900,2.9],[6100,2.7],[6500,2.4],[6900,2.9],[7100,2.9],[7480,2.2],[7520,3.0],[7600,6.4],[7660,7.2],[7800,7.3],[7850,7.0],[7950,3.2],[8100,2.7],[8500,2.3],[8640,1.8],[9060,1.8],[9130,2.1],[9600,2.1],[9700,2.1]];
// a steady climb stays steady: straight between the marks, and only rounded off where one grade meets the next
const EVEN=(()=>{const D=12,n=Math.floor(9700/D)+1,v=Array.from({length:n},(_,i)=>{const s=i*D,k=Math.max(1,H.findIndex(q=>q[0]>=s)),[a,p]=H[k-1],[b,q]=H[k];return p+(q-p)*(s-a)/(b-a)});return level(v,D,16).map((h,i)=>[i*D,h])})();
export class BTrack extends Track{
  // underground the drawing has corners where the real rails bend (32 m at the tightest): those are rounded, the open line is left almost as it is
  constructor(d){super(soften(d.c,d.step,s=>s<560?14:9),d.step);this.h=pchip(EVEN);
    // Bowdoin's platform is a wedge between the two tracks, wide at the back where the loop begins (the map draws it with one line only)
    this.S=pchip([[-140,13],[-46,11.8],[-10,9.4],[30,7.0],[52,5.7],[74,4.4],...d.sep.filter(q=>q[0]>90)])}
  height(s){return this.h(Math.max(0,s))}
  sep(s){return this.S(s)}
  // before the first mark: straight along the platform, then round into the loop
  frame(s){if(s>=6)return super.frame(Math.min(this.len-12,s));const f=super.frame(6),d=6-s,L=56,R=42,u=Math.max(0,d-L)/R,e=Math.min(d,L),bx=-(e+R*Math.sin(u)),bl=-R*(1-Math.cos(u)),c=Math.cos(u),n=Math.sin(u)*1;return{x:f.x+f.tx*bx+f.rx*bl,z:f.z+f.tz*bx+f.rz*bl,y:this.height(s),tx:f.tx*c+f.rx*n,tz:f.tz*c+f.rz*n,rx:f.rx*c-f.tx*n,rz:f.rz*c-f.tz*n,grade:0}}
}
export const GROUND=2.2,END=9640;
// where daylight begins and ends: out at the East Boston portal, down again under Frankfort Street, out for good
export const OUT0=3208,DIP0=3987,DIP1=4132;
export const inside=s=>s<OUT0?OUT0-s:s>DIP0&&s<DIP1?Math.min(s-DIP0,DIP1-s):0;
export const under=s=>{const d=inside(s);return d<=0?1:Math.pow(Math.max(0,1-d/42),2)};
// the third rail ends and the wire begins at Airport; through the station there are both, so either kind of train can change over standing still
export const RAIL_END=3570,WIRE=3430;
// the platforms. s = middle, side: 1 right, -1 left (an island), half = half its length
// how far from the middle of the track a platform begins. At the height of the floor a car is 1.31 wide on each side, and bulges out over the edge above it
export const EDGE=1.39;
const st=(name,s,side,depth,o={})=>({name,s,side,lat:side*EDGE,depth,far:null,half:46,...o});
export const PLAT=[
  st('Bowdoin',0,-1,5),st('Government Center',227,-1,10),st('State',554,1,3.4,{far:1}),st('Aquarium',949,1,5.5,{far:1}),st('Maverick',2438,-1,7.4),
  st('Airport',3501,1,5.6,{far:1,open:1}),st('Wood Island',4365,1,4.6,{far:1,open:1}),st('Orient Heights',6110,1,5,{far:1,open:1}),st('Suffolk Downs',6883,1,4,{far:1,open:1}),
  st('Beachmont',7702,1,4.4,{far:1,open:1}),st('Revere Beach',8908,1,4.6,{far:1,open:1}),st('Wonderland',9548,1,5,{far:1,open:1})];
// speed limits, estimated from the curves: there is no public table
export const CODES=[[0,10],[330,15],[600,25],[1200,40],[2290,25],[2580,30],[2980,35],[3140,25],[3320,40],[4110,30],[4240,40],[4410,35],[4710,30],[4980,40],[6480,35],[6970,40],[7600,30],[7860,30],[8120,40],[9300,25],[9480,15],[9602,0]];

// crossovers, from the map and checked on satellite pictures and the T's own track display (blue-line-plan, part 12). [from, to, direction]: 1 leaves our track, -1 comes onto it. The one at Airport is half hidden under ramps, so its ends are an estimate
export const BLUE_X=[[308.8,349.5,-1],[2654.2,2681.9,1],[2654.2,2681.9,-1],[3575,3620,-1],[5898.4,5931.7,1],[6183.1,6215.7,-1],[6387.1,6423.8,1],[7016.7,7052.4,-1],[8954.2,8990.2,-1]]; // behind Wonderland they are part of the tail tracks in data/blueland.json
