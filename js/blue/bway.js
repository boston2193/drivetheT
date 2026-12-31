// Which way you drive the Blue Line. The world is built once, along the outbound track. Going inbound, u metres along your ride are at SUM - u on the map, on the other track, with right and left changed over.
// Everything about the ride counts in u, everything about the map stays in s.
import{PLAT,CODES,BLUE_X,EDGE}from'./btrack.js';
const Q=new URLSearchParams(location.search),KEY='blueline.dir';let v=Q.get('dir');try{if(v)localStorage.setItem(KEY,v=='in'?'in':'out');else v=localStorage.getItem(KEY)}catch{}
export const IN=v=='in',SUM=9660,wo=s=>IN?SUM-s:s;
export class Back{
  constructor(t){this.t=t;this.len=SUM}
  sep(u){return this.t.sep(SUM-u)}
  height(u){return this.t.height(SUM-u)}
  xz(u){const s=SUM-u,f=this.t.frame(s),l=-this.t.sep(s);return[f.x+f.rx*l,f.z+f.rz*l]}
  frame(u){const[x,z]=this.xz(u),[x0,z0]=this.xz(u-1.5),[x1,z1]=this.xz(u+1.5),l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l;return{x,y:this.height(u),z,tx,tz,rx:-tz,rz:tx,grade:(this.height(u+3)-this.height(u-3))/6}}
  point(u,lat=0,up=0){const f=this.frame(u);return[f.x+f.rx*lat,f.y+up,f.z+f.rz*lat]}
  yaw(u){const f=this.frame(u);return Math.atan2(-f.tx,-f.tz)}
}
export const ride=t=>IN?new Back(t):t;
// the platforms in the order you come to them. They are alike in both directions: an island is on the left either way, a platform of its own on the right
export const stops=()=>{const L=PLAT.map(p=>({...p,far:null,two:!!p.far,s:wo(p.s),lat:p.side*EDGE,at0:p.s}));return IN?L.reverse():L};
export const codes=()=>{if(!IN)return CODES;const o=[],C=CODES;for(let i=C.length-2;i>=0;i--)o.push([i==C.length-2?0:SUM-C[i+1][0],C[i][1]]);o.push([SUM+60,0]);return o};
export const joints=()=>IN?BLUE_X.map(([a,b,d])=>[SUM-b,SUM-a,d]).reverse():BLUE_X;
