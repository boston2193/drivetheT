import{lerp}from'./core.js';
// Commonwealth Avenue's lanes wander: out of Packards Corner the cars going out drive left of the tracks, and at Warren Street they cross back to the right.
// data/bline.json, x.lanes: four chains of [metre, offset], [outbound outer, outbound inner, inbound outer, inbound inner], measured off the lines painted on the road.
export const SWAP=[2550,3994];// where the outbound cars cross the rails
const at=(L,s)=>{let a=0,b=L.length-1;if(s<=L[0][0])return L[0][1];if(s>=L[b][0])return L[b][1];while(b-a>1){const c=(a+b)>>1;L[c][0]<=s?a=c:b=c}const t=(s-L[a][0])/(L[b][0]-L[a][0]),e=L[b][0]-L[a][0]>30?t*t*(3-2*t):t;return lerp(L[a][1],L[b][1],e)};
export function laneMap(R){const C=R.d.x.lanes.map(q=>q[1]),chain=(g,l)=>C[g>0?(l?0:1):(l?2:3)];
  return{w:(g,s,l)=>l<=0?at(chain(g,0),s):l>=1?at(chain(g,1),s):lerp(at(chain(g,0),s),at(chain(g,1),s),l),/* how far the lane swings sideways per metre, for the car's heading */turn(g,s,l){return(this.w(g,s+3,l)-this.w(g,s-3,l))/6},
    swaps:SWAP.map(s=>{let k=0;R.gaps.forEach((q,i)=>{if(Math.abs(q[0]-s)<Math.abs(R.gaps[k][0]-s))k=i});return k})}}
// the narrow second roads: slow, and mostly people looking for somewhere to park
export function serviceRoads(flow,R){const d=R.d.x;for(const[g,K,way]of[[1,['rA','rB'],1],[-1,['mA','mB'],-1]]){let run=null;const end=()=>{if(run&&run.length>30){const P=way>0?run:run.slice().reverse();flow.road(P,{n:Math.ceil(run.length/90),v:5.5})}run=null};
    for(let i=0;i<d[K[0]].length;i++){const a=d[K[0]][i],b=d[K[1]][i],s=i*R.step;if(!a){end();continue}const w=b-a>9?a+(b-a)*.62:(a+b)/2,v=R.sv(g,s);(run??=[]).push(R.at(s,g*w,(v?v[2]:R.H(s,g*w))+.06))}end()}}
