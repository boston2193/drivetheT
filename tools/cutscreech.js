// The Green Line's wheels in a curve: the user's Recording 17 from 1.12 s on (before that only the phone being handled), made into a loop without a seam.
import{load,SR}from'./lab.js';import{eq}from'./cut1700.js';import{wav}from'./mix.js';
const rms=x=>Math.sqrt(x.reduce((a,v)=>a+v*v,0)/x.length);
export async function run(name='screech'){const x=await load('/sounds/originals/Recording%2017.m4a'),y=await eq(x.subarray(1.12*SR|0,8.22*SR|0),[['highpass',180,.7],['highshelf',11000,.7,-6]]),F=.7*SR|0,n=y.length-F,o=new Float32Array(n);
  // the tail runs under the head
  for(let i=0;i<n;i++)o[i]=i<F?y[i]*Math.sin(i/F*Math.PI/2)+y[n+i]*Math.cos(i/F*Math.PI/2):y[i];
  const all=await load('/sounds/green.wav'),was=rms(all.subarray(73.9*SR|0,77.9*SR|0));let g=was/rms(o),m=0;for(const v of o)m=Math.max(m,Math.abs(v*g));for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]*g/1.0*1.0);await wav(name,o);return{sec:n/SR,was,gain:g,peak:m,now:rms(o)}}
