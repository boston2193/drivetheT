import{strict}from'./realism.js';
// Bad track, on purpose (the user: "random track geometry issues like a shoot up then back down on older trains, right before harvard northbound"; "random ones throughout underground").
// A spot is a place in the rails; every car meets it as it gets there. Shapes are written over metres past the spot, so they are smooth at any speed, and they fade out as the train slows.
//   hop  shoots up, drops, bounces · dip  falls into a hole and out of it · kick  a knock sideways · sway  rolls from side to side · chat  a row of small bumps
const KEYS={hop:{y:[.17,[[0,0],[5,1],[12,-.55],[18,.30],[24,-.14],[30,0]]]},dip:{y:[.11,[[0,0],[7,-1],[13,.45],[19,-.18],[25,0]]]},
  kick:{l:[.06,[[0,0],[1.8,1],[6,-.35],[11,.12],[16,0]]],r:[.020,[[0,0],[1.8,1],[6,-.5],[11,.2],[16,0]]],y:[.02,[[0,0],[2,1],[6,-.4],[12,0]]]},
  sway:{r:[.030,[[0,0],[7,1],[17,-1],[27,.8],[37,-.55],[47,.25],[56,0]]],l:[.05,[[0,0],[7,1],[17,-1],[27,.8],[37,-.55],[47,.25],[56,0]]]},
  chat:{y:[.035,[[0,0],[2.5,1],[5,-1],[7.5,1],[10,-1],[12.5,1],[15,-1],[17.5,.8],[20,-.5],[23,0]]]}};
// where the wheels bang: [metres past the spot, how loud]
export const HITS={hop:[[.5,.45],[12,1],[13,.7],[24,.35]],dip:[[6.5,.85],[7.6,.5]],kick:[[1,.9]],sway:[[7,.22],[27,.2]],chat:[[2.5,.4],[7.5,.45],[12.5,.45],[17.5,.35]]};
// how much each train passes on to you: the older the springs, the more
export const SPRINGS={1500:1.6,1700:.95,1800:.5,1900:.28,7:.65,8:1.3,9:.4,10:.22};
const MIX=['hop','dip','dip','kick','kick','sway','sway','sway','chat','chat'],SPAN=60,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1;
const curve=(K,d)=>{for(let i=1;i<K.length;i++)if(d<K[i][0]){const[a,p]=K[i-1],[b,q]=K[i],u=(d-a)/(b-a);return p+(q-p)*u*u*(3-2*u)}return 0};
export class Rough{
  constructor(){this.spots=[];this.set([])}
  set(L){this.spots=L.sort((a,b)=>a.s-b.s);return this}
  // scatter over [from,to] stretches, never within `clear` of the places to keep smooth ([place, metres])
  scatter(stretches,keep,fixed=[],gap=[170,380]){const L=[...fixed],ok=s=>keep.every(([p,r])=>s<p-r-SPAN||s>p+r)&&fixed.every(f=>Math.abs(f.s-s)>150);
    for(const[a,b]of stretches)for(let s=a+Math.random()*gap[1];s<b-SPAN;s+=gap[0]+Math.random()*(gap[1]-gap[0])){let q=s,n=0;while(!ok(q)&&n++<12)q+=20;if(ok(q)&&q<b-SPAN&&(!L.length||L.every(e=>Math.abs(e.s-q)>90)))L.push({s:q,k:MIX[Math.floor(Math.random()*MIX.length)],g:.55+Math.random()*.45,m:Math.random()<.5?1:-1})}
    return this.set(L)}
  // at place s: [up, sideways, roll]. amp = springs x speed. dir -1 meets every spot from the other end
  at(s,amp,dir=1,out=[0,0,0]){out[0]=out[1]=out[2]=0;if(!amp)return out;for(const p of this.spots){const d=dir>0?s-p.s:p.s+30-s;if(d<=0||d>=SPAN)continue;const K=KEYS[p.k],g=p.g*amp;if(K.y)out[0]+=K.y[0]*curve(K.y[1],d)*g;if(K.l)out[1]+=K.l[0]*curve(K.l[1],d)*g*p.m;if(K.r)out[2]+=K.r[0]*curve(K.r[1],d)*g*p.m}return out}
  // bangs that a wheel passes between s0 and s1
  hits(s0,s1,f){for(const p of this.spots){if(p.s>s1||p.s+SPAN<s0)continue;HITS[p.k].forEach(([d,g],i)=>{const h=p.s+d;if(s0<h&&s1>=h)f(g*p.g,h,p,i)})}}
}
export const amp=(kind,v)=>(SPRINGS[kind]??.5)*Math.min(1.15,Math.max(0,Math.abs(v)-.4)/11)*calm()*(strict()?.38:1);
// The Type 8 never stops moving: it rolls, wags and bounces all the way, more the faster it goes (the user: "t8s should sway a lot and bounce more"). t seconds, s place, adds to out
export function wallow(t,s,v,out,k=1){const g=Math.min(1.2,Math.max(0,Math.abs(v)-.5)/11)*k*calm()*(strict()?.45:1),q=s*.06,w=.75+.25*Math.sin(t*.37+q);
  out[2]+=g*w*(.021*Math.sin(t*4.1-q)+.008*Math.sin(t*6.7+1-q));out[1]+=g*w*(.032*Math.sin(t*4.1+.7-q));out[0]+=g*(.020*Math.sin(t*9.6-q*3)*(.6+.4*Math.sin(t*.9))+.012*Math.sin(t*5.3-q));return out}
// the bang of each spot that throws you about the most
export const worst=(p,n)=>n==(p.k=='dip'||p.k=='kick'?0:1);
export const GRIPE=['Huh. Never thought I could get seasick on a train, but here we are.','Was that a ramp?','We were airborne. I counted.','My coffee was full at the last stop.','That rail has been like that since I was in school.','The chiropractor is at the next stop.','They measured the track. It is a track.',
  'I paid $2.40 for this. Six Flags is ninety.','Is it supposed to do that?','That one got my hip.','I just had this knee done.','Okay, WHO hit a curb?','My phone counted that as exercise.','I bit my tongue. I was going to say something nice, too.','Somebody left a rail out. I felt it.','And that is why I do not do my makeup on here.','It is fine. The bolts are mostly decorative.','Anybody else see their childhood just now?','I think my spine changed lines.','You know what does not do this? A canoe.','That was not in the video they show visitors.','Next time I am bringing a helmet.','I have been on calmer ferries. In a storm. On fire.',
  ['Did we hit something?','Yes. The track.'],['Whoa.','First time?'],['Should somebody report that?','They know. They named it.'],['I think I am going to be sick.','Please aim at the next car.'],['Are the wheels still on?','Most of them, sounds like.']];
const deck=[];
export const gripe=()=>{if(!deck.length)deck.push(...[...GRIPE].sort(()=>Math.random()-.5));return deck.pop()};
