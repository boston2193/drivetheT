import{soften}from'../../track.js';import{DEPTH}from'../gtrack.js';import{LTrack,north,NSTOPS,NCODES,NEND}from'../north/ntrack.js';
// The E branch north of Government Center, to Medford/Tufts. As far as the junction past Lechmere it is the way to Union Square (js/green/north); from there on it has
// a viaduct and a trench of its own, beside the commuter rail to Lowell. Same metres as everywhere on the Green Line: 0 = just before Government Center.
export const BUF=-7547;// the buffers, beyond the platforms at Medford/Tufts
const at=(name,a,b)=>({name,p:[a,b],out:b-14.5,in:a+14.5,os:-1,is:-1});
export const MSTOPS=[at('Medford/Tufts',-7500,-7432),at('Ball Square',-6476,-6407),at('Magoun Square',-5715,-5646),at('Gilman Square',-4614,-4545),at('East Somerville',-3380,-3310),...NSTOPS.slice(1)];
// mph, from the outbound driver's seat
export const MCODES=[[BUF,10],[-6802,40],[-3524,20],[-3481,10],[-2955,30],[-2579,25],...NCODES.filter(q=>q[0]>-2400)];
// crossovers between our two tracks, and where a switch leads off to the yard
export const M_X=[[-7327.4,-7282.5,-1],[-7261.9,-7213.8,1],[-5845.8,-5790.7,-1],[-3196.9,-3162.7,1],[-3153.3,-3120,-1]],MFROGS=[-7327,-7282,-7262,-7214,-5845,-5791,-3197,-3162,-3153,-3120,-3095];
const pairs=c=>{const o=[];for(let i=0;i<c.length;i+=2)o.push([c[i],c[i+1]]);return o};
// straight on beyond the first point, n steps of 4 m
const before=(P,n)=>{const[a,b]=[P[0],P[6]],l=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]-b[0])/l,z=(a[1]-b[1])/l,o=[];for(let k=n;k>0;k--)o.push([a[0]+x*4*k,a[1]+z*4*k]);return[...o,...P]};
export async function medford(d,surface){
  const[glx,w]=await Promise.all([north(),fetch('data/med/way.json').then(r=>{if(!r.ok)throw Error('The map to Medford did not load ('+r.status+')');return r.json()})]);
  // the rails as one line each, from the buffers to Government Center
  const o=before(pairs(w.out),20),n=Math.round((w.s0+4*(w.out.length/2)-glx.s0)/4),out=[...o,...pairs(glx.out).slice(n)].flat(),inn=before(pairs(w.inn),20).flat(),end=s=>[[BUF-60,w[s][0][1]],...w[s]];
  // the survey has the two tracks up to 40 cm apart in height where a platform lies between them: there both get the middle
  const even=[[BUF-60,-7392],[-6500,-6352],[-5740,-5604],[-4680,-4500],[-3404,-3282]],at_=L=>{const P=end(L);return s=>{let i=0;while(i<P.length-2&&P[i+1][0]<s)i++;const t=Math.min(1,Math.max(0,(s-P[i][0])/(P[i+1][0]-P[i][0])));return P[i][1]+(P[i+1][1]-P[i][1])*t}},end0=at_('ho'),end1=at_('hi'),hs=[];for(let s=BUF-60;s<-2625;s+=8){const a=end0(s),b=end1(s),k=even.reduce((m,[u,v])=>Math.max(m,1-Math.min(1,Math.max(0,Math.max(u-s,s-v)/56))),0);hs.push([s,a+(b-a)*.5*k,b+(a-b)*.5*k])}
  const join=(L,U)=>[...L,...U.filter(q=>q[0]>-2625)],g={...glx,s0:BUF,out,inn,HO:u=>join(hs.map(q=>[q[0],q[1]]),u),/* the inbound track stays up beside the outbound one and only meets the one from Union Square at -2432: until then that one is still on its way up from below */HI:u=>[...hs.map(q=>[q[0],q[2]]),[-2616,16.81],[-2580,16.6],[-2544,16.28],[-2500,15.68],[-2460,15.0],[-2432,14.57],...u.filter(q=>q[0]>-2400)],end:BUF,codes:MCODES,stops:MSTOPS,way:w,union:glx};
  const H=DEPTH.slice();for(let s=3596;s<3830;s+=8)H.push([s,surface(s)]);
  return{g,H0:H,tk:new LTrack(g,d,H,[])}}
