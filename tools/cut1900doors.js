// Cuts the user's 1900 door recording (CRRC door chime.m4a) into opening, one waiting beep, and the whole closing sequence.
import{lift,SR}from './clean_events.js';import{load}from './lab.js';import{eq}from './cut1700.js';import{wav}from './mix.js';
export async function run(name='doors'){const x=await load('/sounds/originals/CRRC%20door%20chime.m4a'),A=[[4.85,6.25],[6.85,7.45]],P={};
  for(const[k,a,b,i,o]of[['open',1.27,4.2,.005,.25],['one',4.262,4.72,.004,.04],['shut',7.525,11.56,.004,.06]]){const y=await eq(lift(x,a,b,A,{lo:110,hi:15000,over:1.3,floor:.16,fade:.003}),[['highpass',130,.7],['peaking',350,.8,-3],['highshelf',2500,.6,2]]),n=y.length;P[k]=y.map((v,j)=>v*Math.min(1,j/(i*SR),(n-j)/(o*SR)))}
  // one loudness for all three, set by the beep itself
  const pk=x=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));return m},g=.8/Math.max(pk(P.one),pk(P.shut)*.9,pk(P.open)*.8);let n=0;const T={};for(const k in P){T[k]=[+(n/SR).toFixed(4),+(P[k].length/SR).toFixed(4)];n+=P[k].length+2205}const all=new Float32Array(n);for(const k in P){const o=Math.round(T[k][0]*SR);P[k].forEach((v,i)=>all[o+i]=Math.max(-.97,Math.min(.97,v*g)))}await wav(name,all);return{T,all}}
