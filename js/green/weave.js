// A loop out of the clean stretches of a recording. L: [from, length] in seconds. Every stretch is used forwards and once more backwards, so a steady hum lasts
// longer before it comes round again, and all the joins, the one at the end included, are blended.
export function weave(c,all,L,fade=.16){const r=all.sampleRate,x=all.getChannelData(0),m=Math.round(fade*r),P=L.map(([a,l])=>x.slice(Math.round(a*r),Math.round((a+l)*r)));for(const p of[...P].reverse())P.push(p.slice().reverse());
  const n=P.reduce((s,p)=>s+p.length-m,0),b=c.createBuffer(1,n,r),o=b.getChannelData(0);let at=0;for(const p of P){const e=p.length;for(let i=0;i<e;i++)o[(at+i)%n]+=p[i]*(i<m?Math.sin(Math.PI/2*i/m):i>=e-m?Math.cos(Math.PI/2*(i-e+m)/m):1);at+=e-m}return b}
// sounds/in9.m4a, a Type 9 standing and rolling. Left out: a beep (15.5) and a brake squeak (16.0) at the stop, a click (19.5), a bang (20.5) and puffs of hiss (19.8, 20.9, 21.2) on the way
export const STAND9=[[16.56,1.70]],RIDE9=[[18.58,.87],[19.96,.46]];
