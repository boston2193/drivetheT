// Which way you drive the Orange Line. The world is built once, along the southbound track. Going north, u metres along your ride are at SUM - u on the map, on the other track,
// with right and left changed over. Everything about the ride counts in u, everything about the map stays in s.
import{pchip}from'../green/gtrack.js';import{PLAT,NORTH,CODES,EDGE,LOW,NORTH_END,SOUTH_END}from'./otrack.js';import{ORANGE_X}from'../switchwork.js';
const Q=new URLSearchParams(location.search),KEY='orangeline.dir';let v=Q.get('dir');try{if(v)localStorage.setItem(KEY,v=='in'?'in':'out');else v=localStorage.getItem(KEY)}catch{}
export const IN=v=='in',SUM=10000,wo=s=>IN?SUM-s:s;
const aim=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/l,tz=(q[1]-p[1])/l;return{tx,tz,rx:-tz,rz:tx}};
class Line{
  frame(s){return{x:0,z:0,...(([x,z])=>({x,z}))(this.xz(s)),y:this.height(s),...aim(this.xz(s-1.5),this.xz(s+1.5)),grade:(this.height(s+3)-this.height(s-3))/6}}
  point(s,lat=0,up=0){const f=this.frame(s);return[f.x+f.rx*lat,f.y+up,f.z+f.rz*lat]}
  yaw(s){const f=this.frame(s);return Math.atan2(-f.tx,-f.tz)}
}
// The northbound track, still counted in metres of the map and looking south, so that the same builders can work along it. sep is negative: the other track is on its right.
// Under Washington Street there is no room for four things side by side, so between Haymarket and Downtown Crossing it runs in a tube of its own, deeper down:
// the southbound platform of State lies on top of it. How deep is an estimate, as everywhere on this line
export class North extends Line{
  constructor(t){super();this.t=t;this.len=t.len;const at=s=>[s,t.height(s)];this.n=pchip([at(5900),at(5960),at(LOW[0]),[6100,-6.62],[6160,-6.95],[6244,-6.98],[6369,-6.55],[6414,-4.95],[6540,-1.95],at(LOW[1]),at(6700),at(6760)])}
  sep(s){return-this.t.sep(s)}
  height(s){return s>LOW[0]&&s<LOW[1]?this.n(s):this.t.height(s)}
  xz(s){const f=this.t.frame(s),l=-this.t.sep(s);return[f.x+f.rx*l,f.z+f.rz*l]}
}
// any of the two, driven from the other end
class Turned extends Line{
  constructor(t,sep){super();this.t=t;this.sep=sep;this.len=SUM}
  height(u){return this.t.height(SUM-u)}
  xz(u){const f=this.t.frame(SUM-u);return[f.x,f.z]}
}
// your own track, and the one for the trains that come the other way
export const ride=(t,n)=>IN?new Turned(n,u=>t.sep(SUM-u)):t;
export const other=(t,n)=>IN?new Turned(t,u=>-t.sep(SUM-u)):n;
// the platforms for the ride north, in the order you come to them. Outdoors and at Back Bay you share an island with the other direction; the rest have a platform of their own, not always across the tracks
const OWN={State:NORTH[0],'Downtown Crossing':NORTH[1],Chinatown:NORTH[2]},FACE=['North Station','Haymarket','Tufts Medical Center'],/* here the northbound side has an island of its own, on the right (a player, 1 Jan 2027) */EAST=['Sullivan Square','Wellington'];
export const stops=t=>IN?PLAT.map(p=>{const o=OWN[p.name],f=FACE.includes(p.name),e=EAST.includes(p.name),side=o||f||e?1:-1;const{alone,...q}=p;return{...q,s:SUM-(o?.s??p.s),at0:o?.s??p.s,side,lat:side*EDGE,depth:o?.d??(p.name=='North Station'?4.6:p.depth),far:f?-t.sep(p.s)-EDGE:e?-EDGE:null,...(e?{pair:true}:{})}}).reverse():PLAT;
export const codes=()=>{if(!IN)return CODES;const o=[],C=CODES;for(let i=C.length-2;i>=0;i--)o.push([i==C.length-2?SUM-15000:SUM-C[i+1][0],C[i][1]]);o.push([SUM+3428,0]);return o};
// how far the track goes, in metres of the ride
export const FIRST=IN?SUM-SOUTH_END:NORTH_END,FINAL=IN?SUM-NORTH_END:SOUTH_END;
export const joints=()=>IN?ORANGE_X.map(([a,b,d])=>[SUM-b,SUM-a,d]).reverse():ORANGE_X;
// where the trains the other way stop: s of the ride, l = doors on their left
export const meets=()=>IN?PLAT.map(p=>({s:SUM-p.s,l:p.side<0})).sort((a,b)=>a.s-b.s):[...PLAT.filter(p=>!OWN[p.name]).map(p=>({s:p.s,l:p.side<0&&!EAST.includes(p.name)})),...NORTH.map(p=>({s:p.s}))].sort((a,b)=>a.s-b.s);
export const TO=IN?'OAK GROVE':'FOREST HILLS',FROM=IN?'FOREST HILLS':'OAK GROVE',NICE=IN?'Oak Grove':'Forest Hills';
