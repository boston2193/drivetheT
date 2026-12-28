// The Green Line recordings of 28 Dec 2026, all the user's own: Recording 15 (doors closing: three warning beeps, the thud; the user wanted the thunk before the beeps out) and Recording 14 (the farebox:
// three quick beeps = card declined, one long one = accepted). Phone taps at the start and the end are left out; nothing else had to go. Steady hiss lowered.
import{load}from'./lab.js';import{lift,SR}from'./clean_events.js';import{wav}from'./mix.js';
const level=(x,a)=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));return x.map(v=>v*a/m)};
export async function run(){const d=await load('/sounds/originals/Recording%2015.m4a?3'),f=await load('/sounds/originals/Recording%2014.m4a?3');
  const door=lift(d,1.78,4.82,[[4.9,5.5]],{lo:90,over:1.0,floor:.35,fade:.05,peak:.9});
  const no=lift(f,1.47,2.02,[[.4,1.05],[2.1,2.6]],{lo:300,over:1.6,floor:.05,fade:.015,peak:.8}),ok=lift(f,2.70,3.21,[[.4,1.05],[2.1,2.6]],{lo:300,over:1.6,floor:.05,fade:.015,peak:.8});
  const fare=new Float32Array(2*SR);fare.set(no,0);fare.set(ok,SR);await wav('greendoor',level(door,.9));await wav('fare',fare);return{door:door.length/SR,no:no.length/SR,ok:ok.length/SR}}
