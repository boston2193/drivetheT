import{lerp}from'./core.js';
// Commonwealth Avenue's lanes wander: out of Packards Corner the cars going out drive left of the tracks, and at Warren Street they cross back to the right.
// data/bline.json, x.lanes: four chains of [metre, offset], [outbound outer, outbound inner, inbound outer, inbound inner], measured off the lines painted on the road.
export const SWAP=[2550,3994];// where the outbound cars cross the rails
const at=(L,s)=>{let a=0,b=L.length-1;if(s<=L[0][0])return L[0][1];if(s>=L[b][0])return L[b][1];while(b-a>1){const c=(a+b)>>1;L[c][0]<=s?a=c:b=c}const t=(s-L[a][0])/(L[b][0]-L[a][0]),e=L[b][0]-L[a][0]>30?t*t*(3-2*t):t;return lerp(L[a][1],L[b][1],e)};
export function laneMap(R){const C=R.d.x.lanes.map(q=>q[1].map(p=>p.slice())),chain=(g,l)=>C[g>0?(l?0:1):(l?2:3)];
  // the cars change sides on the asphalt of the crossing, all of it, and not on the ballast before and after
  const via=(c,a,z,P)=>{const q=c.filter(p=>p[0]<a||p[0]>z);q.push(...P);q.sort((p,o)=>p[0]-o[0]);c.splice(0,c.length,...q)};via(C[0],2526,2566,[[2530,9.4],[2568,-8.3]]);via(C[1],2526,2566,[[2530,6.9],[2568,-11.3]]);via(C[0],3958,4048,[[3975,-8],[4012,8.6]]);via(C[1],3966,4048,[[3975,-11.4],[4012,5.2]]);
  // between the curbs, whatever the lines on the road say: two lanes of cars, and nobody on the grass (the user, 1 Jan 2027)
  for(const g of[1,-1]){const a=chain(g,0),b=chain(g,1),W=a.concat(b).map(p=>p[0]).sort((x,y)=>x-y).filter((x,i,q)=>!i||x-q[i-1]>3),A=[],Z=[];for(const s of W){let u=at(a,s),v=at(b,s);if(!SWAP.some(x=>Math.abs(s-x)<24)){const G=Math.sign(u)||g,lo=R.g(G>0?'nI':'sI',s)+1.15,hi=R.g(G>0?'nO':'sO',s)-1.15,in_=Math.abs(u)<Math.abs(v),fit=(w,i)=>G*Math.min(Math.max(Math.abs(w),lo+(i?0:2.6)),Math.max(lo,hi-(i?2.6:0)));u=fit(u,in_);v=fit(v,!in_)}A.push([s,u]);Z.push([s,v])}a.splice(0,a.length,...A);b.splice(0,b.length,...Z)}
  return{w:(g,s,l)=>l<=0?at(chain(g,0),s):l>=1?at(chain(g,1),s):lerp(at(chain(g,0),s),at(chain(g,1),s),l),/* how far the lane swings sideways per metre, for the car's heading */turn(g,s,l){return(this.w(g,s+3,l)-this.w(g,s-3,l))/6},
    swaps:SWAP.map(s=>{let k=0;R.gaps.forEach((q,i)=>{if(Math.abs(q[0]-s)<Math.abs(R.gaps[k][0]-s))k=i});return k})}}
// Along Automobile Row, street metres 1676 to 2520, the bikes ride at the curb, behind a row of white posts, and the cars park outside of them.
export const BIKE=(R,g,s)=>s>1676&&s<2520&&!R.gap(s,3)&&!R.mouth(s,g,2);
// The cars standing around, as seen from the air: each is put back into a parking lane or onto a lot, and left out where it would stand on the grass, on the sidewalk, in a crossing or in the way of the traffic.
export function parked(R,St,lane){const out=[];for(const[s,w0,a,k]of R.d.x.cars){const g=w0>0?1:-1,A=Math.abs(w0),v=R.sv(g,s),mo=R.mouth(s,g,1);if(R.gap(s,4.5))continue;const band=(lo,hi)=>hi-lo<.2?null:Math.min(Math.max(A,lo),hi),O=R.g(g>0?'nO':'sO',s),near=[band(St.I(g,s)+1.15,O-(s>1676&&s<2520?3.4:1.1)),v?band(v[0]+1.1,v[1]-1.05):null].filter(w=>w!=null&&Math.abs(w-A)<2.4).sort((x,y)=>Math.abs(x-A)-Math.abs(y-A));
    let w=null,y=null,yaw=a;if(mo){if(A<St.O(g,s)+12)continue;w=A}else if(near.length){w=near[0];if(Math.abs(w-A)>.25||Math.abs(a)<.3)yaw=0;if(lane&&[1,-1].some(q=>[0,1].some(l=>Math.abs(lane.w(q,s,l)-g*w)<1.95)))continue}
    else{const e=Math.max(St.bk(g,s),St.O(g,s)+5)+3,c=v?v[1]+7:0;if(!St.shop(g,s)||A<Math.max(e,c)||A>44||!St.shop(g,s-3)||!St.shop(g,s+3))continue;w=A}
    if(w>St.O(g,s)+5&&!(v&&w<v[1]))y=R.H(s,g*w)+(mo?.08:.04);out.push([s,g*w,yaw,k,y])}return out}
// the narrow second roads: slow, and mostly people looking for somewhere to park
export function serviceRoads(flow,R){const d=R.d.x;for(const[g,K,way]of[[1,['rA','rB'],1],[-1,['mA','mB'],-1]]){let run=null;const end=()=>{if(run&&run.length>30){const P=way>0?run:run.slice().reverse();flow.road(P,{n:Math.ceil(run.length/90),v:5.5})}run=null};
    for(let i=0;i<d[K[0]].length;i++){const a=d[K[0]][i],b=d[K[1]][i],s=i*R.step;if(!a){end();continue}const w=b-a>9?a+(b-a)*.62:(a+b)/2,v=R.sv(g,s);(run??=[]).push(R.at(s,g*w,(v?v[2]:R.H(s,g*w))+.06))}end()}}
