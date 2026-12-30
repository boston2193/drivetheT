import*as T from'three';
// The tunnel of the other track, seen from yours: walls, vault, rails and a lamp every so often, going on until the light gives out.
// It is painted with its own light, so the sun over a ramp cannot shine on the back of it. at(s,l,y) -> matrix; from s0 on in direction d (1 or -1).
const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),P=[[2.05,-.40],[2.05,.35],[2.05,1.2],[2.05,2.2],[2.05,3.2],[1.72,4.0],[1.05,4.42],[0,4.5],[-1.05,4.42],[-1.72,4.0],[-2.05,3.2],[-2.05,2.2],[-2.05,1.2],[-2.05,.35],[-2.05,-.40],[0,-.34],[2.05,-.40]];
export function otherBore(at,s0,d,{lat=()=>0,y=()=>0,len=90,day=0,w=1,gap=11,lamp=[1,.80,.52]}={}){const p=[],c=[],ix=[],v=new T.Vector3(),st=1.5,N=Math.ceil(len/st),M=P.length,pt=(u,l,h)=>{const s=s0+d*u;v.set(0,0,0).applyMatrix4(at(s,lat(s)+l,y(s)+h));p.push(v.x,v.y,v.z)};
  const light=(u,l,h,floor)=>{let q=.010+day*.16*Math.exp(-u/7);const n=Math.round((u-5)/gap);for(const k of[n-1,n,n+1]){const e=5+k*gap,g=k%2?1:-1;if(e<4)continue;const r=(u-e)**2+(l-g*2)**2+(h-2.9)**2;q+=.17/(.55+r*.42)}return q*(floor?.55:1)*Math.max(0,1-u/len)**1.3};
  for(let i=0;i<=N;i++){const u=i*st;for(let j=0;j<M;j++){const[l,h]=P[j];pt(u,l*w,h);const fl=j>=M-3,q=light(u,l,h,fl)*(.86+.14*Math.sin(u*1.7+j*2.3)),t=fl?[.62,.56,.48]:h<.9?[.62,.56,.46]:[.92,.84,.68];c.push(q*t[0]*lamp[0]*1.05,q*t[1],q*t[2])}}
  for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+M;ix.push(a,a+1,b+1,a,b+1,b)}
  const quad=(q,C)=>{const k=p.length/3;for(const[u,l,h]of q){pt(u,l,h);const f=Math.max(0,1-u/len)**1.2;c.push(C[0]*f,C[1]*f,C[2]*f)}ix.push(k,k+1,k+2,k,k+2,k+3)};
  // the far end, rails, ribs, a cable and the lamps
  const e=N*st-.1;quad([[e,-2.1,-.4],[e,2.1,-.4],[e,2.1,4.5],[e,-2.1,4.5]],[0,0,0]);
  for(let u=0;u<e-3;u+=3){const q=light(u+1.5,.75,0)*2.6+.012;for(const x of[-.75,.75]){quad([[u,x-.035,.0],[u,x+.035,.0],[u+3,x+.035,.0],[u+3,x-.035,.0]],[q,q*.97,q*.92]);for(const g of[-1,1])quad([[u,x+g*.035,.0],[u+3,x+g*.035,.0],[u+3,x+g*.05,-.2],[u,x+g*.05,-.2]],[q*.3,q*.24,q*.19])}for(const g of[-1,1])quad([[u,g*1.98*w,1.55],[u+3,g*1.98*w,1.55],[u+3,g*1.98*w,1.63],[u,g*1.98*w,1.63]],[.004,.004,.004])}
  for(let u=.4;u<Math.min(e,60);u+=.62){const q=light(u,0,-.2)*.75;quad([[u,-1.25,-.20],[u,1.25,-.20],[u+.23,1.25,-.20],[u+.23,-1.25,-.20]],[q*.62,q*.55,q*.46])}
  for(let u=2.4;u<e;u+=3)for(const g of[-1,1]){const q=light(u,g*2,1.8)*.45;quad([[u,g*1.96*w,-.3],[u+.22,g*1.96*w,-.3],[u+.22,g*1.96*w,3.3],[u,g*1.96*w,3.3]],[q,q*.8,q*.58])}
  for(let k=0;5+k*gap<e-2;k++){const u=5+k*gap,g=k%2?1:-1,B=1.5;quad([[u-.09,g*1.93*w,2.82],[u+.09,g*1.93*w,2.82],[u+.09,g*1.93*w,3.02],[u-.09,g*1.93*w,3.02]],[B*lamp[0],B*lamp[1],B*lamp[2]])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name='other bore';return m}
