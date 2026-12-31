// The two tracks to Braintree as the scenery sees them: where a point lies, and the rails as lists of points. way = the track of js/branch.js
const memo=new WeakMap();
// the nearest place on the line: [s, metres to the right of our track]; null when it is further off than R squares of 40 m
export const locator=way=>{let f=memo.get(way);if(f)return f;const H=new Map(),K=x=>Math.floor(x/40);for(let s=way.more.s0;s<=way.len-8;s+=4){const q=way.frame(s),k=K(q.x)*4096+K(q.z);(H.get(k)||H.set(k,[]).get(k)).push([q.x,q.z,q.rx,q.rz,s])}
  f=(x,z,R=3)=>{const a=K(x),b=K(z);let m=1e18,q=null;for(let r=0;r<=R;r++){for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++){if(Math.max(Math.abs(i-a),Math.abs(j-b))!=r)continue;const L=H.get(i*4096+j);if(L)for(const p of L){const D=(p[0]-x)**2+(p[1]-z)**2;if(D<m){m=D;q=p}}}if(q&&m<(r*40)**2)break}if(!q)return null;const dx=x-q[0],dz=z-q[1];return[q[4]+dx*q[3]-dz*q[2],dx*q[2]+dz*q[3]]};
  memo.set(way,f);return f};
// both tracks from a to z as a map file has them: [1, x, z, height, …]. own = they are drawn with the train's own rails, not as something beside the line
export const pair=(way,a,z,from=a)=>[0,1].map(o=>{const q=[1];for(let s=o?Math.max(a,from):a;;s=Math.min(z,s+8)){const p=way.point(s,o?-way.sep(s):0,o?way.up(s):0);q.push(p[0],p[2],p[1]);if(s>=z)break}q.own=true;return q});
// the metres of our track at which its scenery ends for the trains to Braintree, and which places belong to the other branch
export const PART=16400;
export const beyond=(way,loc)=>{const L=locator(way);return(x,z)=>{if(x<1600||z<6300)return false;const q=L(x,z,18);if(!q||q[0]<PART||Math.abs(q[1])>700)return false;const a=loc(x,z,12);return!a||Math.abs(q[1])<Math.abs(a[1])}};
// a road or a railway as a map file has it (i0 numbers first, then x, z, height), without the stretches that belong to the other side: one list for every rest
export const clip=(q,i0,out)=>{const R=[];let c=null;for(let i=i0;i+2<q.length;i+=3){const o=out(q[i],q[i+1]);if(o){if(c){c.push(q[i],q[i+1],q[i+2]);c=null}continue}if(!c){c=q.slice(0,i0);if(i>i0)c.push(q[i-3],q[i-2],q[i-1]);if(q.bus)c.bus=true;R.push(c)}c.push(q[i],q[i+1],q[i+2])}return R.filter(c=>c.length>=i0+6)};
