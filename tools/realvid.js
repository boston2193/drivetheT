// Cuts the user's two videos into the game's sounds. Run on /tools/: await (await import('/tools/realvid.js')).run()
//   sounds/real1700.wav  1700s: Harvard clip (doors, release, pull-out) and the long video (arrival at Charles, passing at JFK)
//                        and the Red Comet recording: 1500 rolling (roll15), the air whirl of a standing 1700 (idle, 2:41), Park's door bells, the PA chime
//   sounds/comet1.wav  that operator's welcome (the game fades it before his "next stop")
// Ends chosen to leave out voices: the platform's "next Alewife train" starts 37.5 s into the Harvard clip (h), something like a voice 9 s into the 1500 ride (m)
//   sounds/buzz1800.wav  the braking buzz of the 1800 that stops at Charles at 7:51 in the long video
// Only filters, level and joins; nothing is added.
import{wav}from './mix.js';import{fft}from './clean_events.js';
const SR=44100,n=t=>Math.round(t*SR),dir='/sounds/originals/cuts/',T0={h:0,a:86,b:130,c:240,d:626,k:455,m:0,r:0};
const load=async k=>{const c=new OfflineAudioContext(1,SR,SR);return(await c.decodeAudioData(await(await fetch(k=='r'?'/sounds/originals/Recording 13.m4a':dir+(k=='m'?'comet':k)+'.wav')).arrayBuffer())).getChannelData(0)};
export const flt=async(x,l)=>{const c=new OfflineAudioContext(1,x.length,SR),b=c.createBuffer(1,x.length,SR);b.copyToChannel(x,0);const s=c.createBufferSource();s.buffer=b;let q=s;for(const[t,f,Q,g]of l){const e=c.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=Q??.707;e.gain.value=g||0;q.connect(e);q=e}q.connect(c.destination);s.start();return(await c.startRendering()).getChannelData(0)};
const rms=x=>{let e=0;for(const v of x)e+=v*v;return Math.sqrt(e/x.length)},soft=v=>{const a=Math.abs(v);return a<.7?v:Math.sign(v)*(.7+.28*Math.tanh((a-.7)/.28))};
const level=(x,t)=>{const g=t/rms(x);return x.map(v=>soft(v*g))},fade=(x,a,b)=>{const y=x.slice(),A=n(a),B=n(b);for(let i=0;i<A;i++)y[i]*=i/A;for(let i=0;i<B;i++)y[y.length-1-i]*=i/B;return y};
const loop=(x,L,s)=>{const y=new Float32Array(L);for(let i=0;i<L;i++){const u=i/s*Math.PI/2;y[i]=i<s?x[i]*Math.sin(u)+x[L+i]*Math.cos(u):x[i]}return y};
// evens out slow level changes (the train getting nearer) without touching the knocks
const even=(x,w=1.2)=>{const W=n(w),c=new Float64Array(x.length+1);for(let i=0;i<x.length;i++)c[i+1]=c[i]+x[i]*x[i];const m=rms(x);return x.map((v,i)=>{const a=Math.max(0,i-W),b=Math.min(x.length,i+W);return v*Math.pow(m/Math.sqrt((c[b]-c[a])/(b-a)+1e-12),.85)})};
const EQ=[['highpass',70],['peaking',330,.7,-5],['highshelf',2500,.7,4]];
const SQ=[['highpass',2300],['highpass',2300]],XQ=[['highpass',90],['peaking',300,.7,-3],['highshelf',2200,.7,4]];
// name: [file, from, seconds, filters, level, fade in, fade out, hole]. hole = from-to in the file that is left out: "next stop Porter" runs from 22.1 to 24.3 in h
const patch=(x,a,b,w)=>{const A=n(a),B=n(b),W=n(w),y=new Float32Array(x.length-(B-A));y.set(x.subarray(0,A));y.set(x.subarray(B),A);for(let i=0;i<W;i++){const u=i/W*Math.PI/2;y[A-W+i]=x[A-W+i]*Math.cos(u)+x[B-W+i]*Math.sin(u)}return y};
const P={in:['a',87.0,19.6,[['highpass',70],['peaking',300,.7,-5],['highshelf',3000,.7,3]],.11,.6,.5],bell:['h',6.78,1.6,[['highpass',300]],.13,.02,.12],out:['h',18.35,17.9,EQ,.13,.05,2.5,[21.95,24.9]],roll:['d',626.3,8.8,EQ,.13],
  thud0:['a',90.83,.24],thud1:['a',91.55,.21],thud2:['a',91.78,.22],thud3:['b',137.21,.24],thud4:['a',90.37,.24],dump:['h',13.42,.75,[['highpass',250]],.16,.006,.25],air1:['b',140.35,.6,[['highpass',1500]],.09,.02,.2],air2:['b',158.6,1.3,[['highpass',900]],.14,.01,.6],
  eek0:['a',97.4,1.2,[['highpass',2600],['highpass',2600]],.07,.1,.3],eek1:['a',101.4,1.0,[['highpass',2900],['highpass',2900]],.07,.1,.3],eek2:['d',642.95,1.0,[['highpass',2600],['highpass',2600]],.07,.05,.3],idle:['m',158.95,3.8,[['highpass',110],['peaking',280,2.2,-7],['highshelf',1500,.7,3]],.07],roll15:['m',1.0,5.8,[['highpass',70],['peaking',300,.7,-4],['highshelf',3000,.7,2]],.13],many:['m',67.15,5.4,[['highpass',330]],.11,.02,.4],pa:['m',91.1,2.25,[['highpass',300]],.12,.01,.3],
  // brakes squealing as a train stops: Charles twice, JFK, and the older 1700 recording
  brk0:['a',100.4,1.9,SQ,.09,.15,.25],brk1:['d',642.4,2.0,SQ,.09,.12,.25],brk2:['a',110.9,5.0,SQ,.09,.2,.3],brk3:['r',18.3,2.5,SQ,.09,.12,.25],
  // the clatter of the crossovers on the way into Park, from the 1500 ride: single hits, and a stretch of it to run under them
  x0:['m',11.42,.24,XQ,.2,.003,.2],x1:['m',11.67,.28,XQ,.2,.003,.2],x2:['m',12.57,.19,XQ,.2,.003,.14],x3:['m',12.76,.28,XQ,.2,.003,.2],x4:['m',17.21,.36,XQ,.2,.003,.25],x5:['m',21.22,.26,XQ,.2,.003,.2],xbed:['m',16.7,3.2,[['highpass',80],['peaking',300,.7,-3],['highshelf',2500,.7,3]],.13]};
export async function run(){const X={};for(const k of'habdkmr')X[k]=await load(k);const cut={},out=[];let p=0;
  for(const[k,[f,a,l,q=[['highpass',110],['peaking',300,.7,-3]],g=.2,i=.003,o=.12,hole]]of Object.entries(P)){const lp=k=='roll'||k=='idle'||k=='roll15'||k=='xbed',s=lp?n(.6):0,at=n(a-T0[f]),pre=n(.2);let x=(await flt(X[f].slice(Math.max(0,at-pre),at+n(l)+s),q)).slice(Math.min(pre,at));if(hole)x=patch(x,hole[0]-a,hole[1]-a,.5);if(lp){if(k!='idle')x=even(x);x=loop(x,n(l),s)}x=level(x,g);if(!lp)x=fade(x,i,o);cut[k]=[+(p/SR).toFixed(4),+(x.length/SR-(lp?0:.001)).toFixed(4)];out.push([p,x]);p+=x.length+n(.05)}
  const O=new Float32Array(p);for(const[o,x]of out)O.set(x,o);await wav('real1700',O);for(const[k,p,q]of[['comet1',91.0,121]]){const y=await flt(X.m.slice(n(p),n(q)),[['highpass',110],['peaking',280,2,-5],['peaking',2200,.8,4]]);await wav(k,fade(level(y,.15),.02,5))}const bz=await buzz(X.k);await wav('buzz1800',bz.y);return{cut,len:p/SR,bz:bz.info}}
// The buzz is one steady tone with dozens of overtones. Its pitch is followed (it drifts under 1%), evened to exactly 200 Hz, and every beat averaged
// with its neighbours: the buzz repeats and stays, the street and the wheels do not and fall away. A third of the untouched sound goes back in for grit.
async function buzz(K){const a=16.15,b=20.95,N=16384,H=n(.05),f=[];for(let t=a;t<=b+.001;t+=.05){const o=n(t)-N/2,re=new Float64Array(N),q=new Float64Array(N);for(let i=0;i<N;i++)re[i]=K[o+i]*(.5-.5*Math.cos(6.28318*i/N));fft(re,q);const D=Array.from({length:N/2},(_,k)=>Math.log(re[k]**2+q[k]**2+1e-9));let B=-1e9,F=200;for(let g=198;g<202.5;g+=.02){let s=0;for(let h=12;h<48;h++){const k=h*g*N/SR,i=k|0;s+=D[i]*(1-k+i)+D[i+1]*(k-i)}if(s>B){B=s;F=g}}f.push(F)}
  const fs=f.map((_,i)=>{const w=f.slice(Math.max(0,i-3),i+4).sort((x,y)=>x-y);return w[w.length>>1]}),sm=fs.map((_,i)=>{const w=fs.slice(Math.max(0,i-2),i+3);return w.reduce((x,y)=>x+y)/w.length});
  // 200 Hz exactly, at 44000 samples a second = 220 samples a beat
  const R=44000,y=[];let q=n(a);while(q<n(b)){const u=(q/SR-a)/.05,i=Math.min(sm.length-2,u|0),F=sm[i]+(sm[i+1]-sm[i])*(u-i),j=Math.floor(q),z=q-j,m1=K[j-1],m0=K[j],p1=K[j+1],p2=K[j+2];y.push(m0+.5*z*(p1-m1+z*(2*m1-5*m0+4*p1-p2+z*(3*(m0-p1)+p2-m1))));q+=200/F*SR/R}
  const M=9,Z=220,c=new Float32Array(y.length);for(let i=0;i<y.length;i++){let s=0,w=0;for(let m=-M;m<=M;m++){const j=i+m*Z;if(j>=0&&j<y.length){const g=.5+.5*Math.cos(Math.PI*m/(M+1));s+=y[j]*g;w+=g}}c[i]=s/w}
  const d=await flt(Float32Array.from(y),[['highpass',1500],['highpass',1500]]),e=await flt(c,[['highpass',170],['highshelf',2200,.7,5]]);let v=e.map((x,i)=>x+.33*d[i]);const L=Math.floor((v.length-22000)/Z)*Z;v=loop(v,L,22000*.9|0);return{y:level(even(v,.5),.17),info:{pitch:[Math.min(...sm),Math.max(...sm)],sec:L/R,tone:rms(e),grit:rms(d)*.33}}}
