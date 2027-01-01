// Which way you drive. The world is built once, along the southbound track (metres from Alewife); driving the other way is the same world
// read backwards: a place u metres along your ride is at SUM - u on the map, on the other track, with right and left changed over.
// Everything about the ride (stops, limits, signals, other trains, cameras) counts in u; everything about the map stays in s.
const Q=new URLSearchParams(location.search),green=/beacon|dline|eline|bline/.test(location.pathname),KEY=(green?'greenline':'redline')+'.dir',get=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
if(Q.has('dir'))try{localStorage.setItem(KEY,Q.get('dir')=='in'?'in':'out')}catch{}
export const IN=Q.has('scene')?false:Q.has('dir')?Q.get('dir')=='in':get()=='in';
// the other way: the page starts again, because every sign, signal and stop is set up for one direction
export const setDir=v=>{if((v=='in')==IN)return;try{localStorage.setItem(KEY,v)}catch{}const u=new URL(location.href);u.searchParams.delete('scene');u.searchParams.delete('from');u.searchParams.delete('at');u.searchParams.set('dir',v);if(green)u.searchParams.set('go',1);const on=q=>document.querySelector('[data-'+q+'][aria-pressed=true]');for(const t of['morning','day','sunset','night'])if(on('time='+t))u.searchParams.set('time',t);if(document.querySelector('[data-wxs]')?.value=='live')u.searchParams.set('live',1);else u.searchParams.delete('live');for(const k of['rain','snow'])on(k)?u.searchParams.set(k,1):u.searchParams.delete(k);location.href=u};
export const SUM=14420/* stays, wherever the line ends: south of JFK/UMass the northbound metres run below zero */,wo=s=>IN?SUM-s:s;// Porter and Broadway change places
export const turnZones=L=>IN?L.map(([a,b])=>[SUM-b,SUM-a]).reverse():L;
// limits [[from, mph], …]: the same stretches, entered from the other end
export const turnCodes=C=>{if(!IN)return C;/* the last limit is the dead end behind the last stop: it is no limit for a train that sets out there */const o=[];for(let i=C.length-2;i>=0;i--)o.push([i==C.length-2?-1e5:SUM-C[i+1][0],C[i][1]]);o.push([C[C.length-1][0],0]);return o};
// where the northbound track runs, seen from the southbound one: metres to the side and up. At Porter it is on the level below, at Harvard on the level above.
const K=[[1960,-14.4,0],[2600,-11.9,-3.565],[2815,-11.9,-3.565],[3150,-13,-2.2],[3900,-12.3,2.6],[4236,-3.3,4.385],[4396,-3.3,4.385],[4640,-4.5,0]];
export class Flip{
  constructor(t){this.t=t;this.len=SUM}
  off(s){if(s>=4640)return[-this.t.sep(s),this.t.up?.(s)||0];if(s<=K[0][0])return[-this.t.sep(s),0];let i=0;while(s>K[i+1][0])i++;const[a,l,h]=K[i],[b,L,H]=K[i+1],t=(s-a)/(b-a),u=t*t*(3-2*t);return[l+(L-l)*u,h+(H-h)*u]}
  sep(u){return-this.off(SUM-u)[0]}
  height(u){const s=SUM-u;return this.t.height(s)+this.off(s)[1]}
  xz(u){const s=SUM-u,f=this.t.frame(s),l=this.off(s)[0];return[f.x+f.rx*l,f.z+f.rz*l]}
  frame(u){const[x,z]=this.xz(u),[x0,z0]=this.xz(u-1.5),[x1,z1]=this.xz(u+1.5),l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l;return{x,y:this.height(u),z,tx,tz,rx:-tz,rz:tx,grade:(this.height(u+3)-this.height(u-3))/6}}
  point(u,lat=0,up=0){const f=this.frame(u);return[f.x+f.rx*lat,f.y+up,f.z+f.rz*lat]}
  yaw(u){const f=this.frame(u);return Math.atan2(-f.tx,-f.tz)}
}
// the platforms, in the order you come to them. Two are not the mirror image of the southbound ones: they have a level of their own
const OWN={Porter:{lat:-1.64,depth:2.7,far:null,side:-1,noClock:true},Harvard:{lat:-1.64,depth:4.2,far:null,side:-1,clockY:4.0,rod:1.05}};
export const turnStops=P=>IN?P.map(p=>{const{clock,clear,posts,at,...q}=p;return{...q,...(p.name=='Charles/MGH'?{at:61.5}:{}),...OWN[p.name],s:SUM-p.s}}).reverse():P;
