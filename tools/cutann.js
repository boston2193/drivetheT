// Cuts the announcements, the 1500/1700 doors and the Green Line backgrounds out of the user's own recordings (28 Dec):
//   R 6.20 · A "A Whole Lot Of Announcements" · O "OH NO" · U Recording 7 · P Recording 6. Riders' voices are left out: every piece was checked with tools/voicescan.
// Open /tools/ and run (await import('/tools/cutann.js')).run(); it prints the tables for js/annc.js and saves shots/{annred,anngreen,doors1700,glride}.png (really WAV files).
import{lift,save,SR}from'./clean_events.js';import{load}from'./lab.js';
const F={R:'6.20',O:'OH NO',U:'Recording 7',P:'Recording 6'};
const RED={Kendall:['R',117.95,127.75],Charles:['R',242.1,248.35],CharlesNear:['R',331.8,337.7],Park:['R',382.95,405.75],ParkNear:['R',492.8,511.45]};
const GREEN={ArlingtonNear:['U',43.75,48.95],CopleyNear:['U',128.15,136.7],Hynes:['U',289.65,292.35],KenmoreNear:['U',404.05,409.1],KenmoreNearC:['U',404.05,414.3],Kenmore:['U',435.1,437.0],MarysNear:['O',81.9,85.6],Marys:['O',99.55,105.4],PaulNear:['O',325.5,330.2],CoolidgeNear:['O',492.75,499.35],Coolidge:['O',499.6,505.6],SummitNear:['O',661.1,664.75],Summit:['O',664.8,671.2]};
const join=L=>{const n=L.reduce((s,x)=>s+x.length+SR*.2,0),o=new Float32Array(Math.ceil(n)),T=[];let p=0;for(const x of L){o.set(x,p);T.push([+(p/SR).toFixed(3),+(x.length/SR).toFixed(3)]);p+=x.length+Math.round(SR*.2)}return[o,T]};
// same loudness for every announcement: the level of its louder moments, not of its pauses
const even=(x,to)=>{const e=[];for(let i=0;i+2205<x.length;i+=2205){let s=0;for(let k=0;k<2205;k++)s+=x[i+k]**2;e.push(Math.sqrt(s/2205))}e.sort((a,b)=>b-a);const g=to/e[Math.floor(e.length*.25)];return x.map(v=>{const y=v*g,a=Math.abs(y);return a<.6?y:Math.sign(y)*(.6+.37*Math.tanh((a-.6)/.37))})};
// a loop that joins up: the end is faded over the beginning, equal power
export const loop=(x,a,b,f=1.5)=>{const s=x.slice(a*SR|0,(b+f)*SR|0),n=Math.round((b-a)*SR),k=Math.round(f*SR),o=s.slice(0,n);for(let i=0;i<k;i++){const u=i/k*Math.PI/2;o[i]=s[i]*Math.sin(u)+s[n+i]*Math.cos(u)}return o};
export async function run(){const X={};for(const k in F)X[k]=await load('/sounds/originals/'+encodeURIComponent(F[k])+'.m4a');const out={};
  const ann=(T,over)=>Object.values(T).map(([r,a,b])=>{const x=X[r],q=[[a-2.2,a-.25],[b+.25,b+2.2]];return even(lift(x,a,b,q,{lo:170,hi:7500,over,floor:.16,fade:.06}),.17)});
  for(const[n,T,o]of[['annred',RED,1.1],['anngreen',GREEN,1.5]]){const[x,t]=join(ann(T,o));await save(x,n);out[n]=Object.fromEntries(Object.keys(T).map((k,i)=>[k,t[i]]))}
  const lvl=(x,p)=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));return x.map(v=>v*p/m)},door=(a,b)=>lift(X.R,a,b,[[113.4,117.5],[106,108.6]],{lo:70,hi:15000,over:.8,floor:.25,fade:.03,peak:.9}),[d,t]=join([door(108.85,112.76),lift(X.R,364.85,366.2,[[363,364.6],[367,369]],{lo:70,hi:15000,over:.8,floor:.25,fade:.03,peak:.8})]);await save(d,'doors1700');out.doors1700={shut:t[0],open:t[1]};
  const L=[loop(X.U,479.3,486.3,1.2),loop(X.U,521.5,531.5,1.5),loop(X.O,543,561,2),loop(X.P,43,63,2.5),X.P.slice(1.2*SR,10.5*SR)].map(x=>{let s=0;for(const v of x)s+=v*v;const g=.11/Math.sqrt(s/x.length);return x.map(v=>Math.max(-.97,Math.min(.97,v*g)))}),[g,u]=join(L);await save(g,'glride');out.glride=Object.fromEntries(['air8','air8b','ride7','park','gongs'].map((k,i)=>[k,u[i]]));return JSON.stringify(out)}
