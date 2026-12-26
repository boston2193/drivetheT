// Second pass over sounds/real1700.wav (25 Dec). The old rolling loop was four copies of the recording laid over each other: that filled the holes
// the phone's noise filter leaves, but it also averaged every knock away, which is the murk. This rebuilds the loop from one stretch of the pull-out,
// makes every knock stand out from the bed behind it, thins the boxy 200-600 Hz, and gives back some of the top the phone threw away
// (made from the recording's own upper band, so it moves with the real sound). Run on /tools/: await (await import('/tools/crisp1700.js')).run()
import{wav}from './mix.js';import{CUT}from '/js/real1700.js';
const SR=44100,flt=async(x,list,shape)=>{const c=new OfflineAudioContext(1,x.length,SR),b=c.createBuffer(1,x.length,SR);b.copyToChannel(x,0);const s=c.createBufferSource();s.buffer=b;let q=s;for(const[t,f,Q,g]of list){const e=c.createBiquadFilter();e.type=t;e.frequency.value=f;e.Q.value=Q??.707;e.gain.value=g||0;q.connect(e);q=e}q.connect(c.destination);s.start();return(await c.startRendering()).getChannelData(0)};
const rms=x=>{let e=0;for(const v of x)e+=v*v;return Math.sqrt(e/x.length)};
// knocks forward, bed back: how far the sound right now is above its own recent level
const punch=(x,k,lo,hi)=>{const y=new Float32Array(x.length),af=1-Math.exp(-1/(SR*.0025)),rf=1-Math.exp(-1/(SR*.03)),as=1-Math.exp(-1/(SR*.12));let f=0,s=rms(x);const s0=s*.25;for(let i=0;i<x.length;i++){const a=Math.abs(x[i]);f+=(a-f)*(a>f?af:rf);s+=(a-s)*as;y[i]=x[i]*Math.min(hi,Math.max(lo,Math.pow(f/(s*1.35+s0),k)))}return y};
const B=[[['lowpass',190],['lowpass',190]],[['highpass',190],['highpass',190],['lowpass',650],['lowpass',650]],[['highpass',650],['highpass',650],['lowpass',2400],['lowpass',2400]],[['highpass',2400],['highpass',2400]]];
export async function crisp(x,{k=1,gain=[1,.62,1.05,1.35],air=1}={}){const y=new Float32Array(x.length);for(let b=0;b<4;b++){const q=punch(await flt(x,B[b]),[.45,.9,.95,.8][b]*k,[.7,.45,.5,.5][b],[1.8,2.4,3,3][b]);for(let i=0;i<y.length;i++)y[i]+=q[i]*gain[b]}
  const u=await flt(y,[['highpass',2300],['highpass',2300]]),p=rms(u)+1e-9,z=await flt(u.map(v=>{const q=v/p;return Math.tanh(q*.9)*Math.abs(Math.tanh(q*.6))}),[['highpass',5200],['highpass',5200],['lowpass',13500]]),g=air*.55*p/(rms(z)+1e-9);for(let i=0;i<y.length;i++)y[i]+=z[i]*g;return y}
const level=(x,t)=>{const g=t/rms(x);return x.map(v=>{const y=v*g,a=Math.abs(y);return a<.7?y:Math.sign(y)*(.7+.28*Math.tanh((a-.7)/.28))})},n=t=>Math.round(t*SR);
export async function run(src='/sounds/real1700.wav',name='real1700'){const c=new OfflineAudioContext(1,SR,SR),X=(await c.decodeAudioData(await(await fetch(src)).arrayBuffer())).getChannelData(0),O=X.slice(),get=k=>X.slice(n(CUT[k][0]),n(CUT[k][0])+n(CUT[k][1])),put=(k,y)=>O.set(y.subarray(0,n(CUT[k][1])),n(CUT[k][0]));
  for(const[k,o]of[['in',{k:.75}],['out',{k:.75}],['idle',{k:.5,air:.6}],['dump',{k:.3,air:1}],['eek0',{k:.4}],['eek1',{k:.4}],['eek2',{k:.4}],...[0,1,2,3,4].map(i=>['thud'+i,{k:.5,gain:[1.5,.8,1,1.2],air:1.3}])]){const x=get(k);put(k,level(await crisp(x,o),rms(x)))}
  // the loop: 9.6 s of the steady part of the pull-out, its ends crossed over 0.6 s
  const L=n(CUT.roll[1]),s=n(.6),r=X.slice(n(CUT.out[0]+5.9),n(CUT.out[0]+5.9)+L+s),half=new Float32Array(L);const y=await crisp(r,{});for(let i=0;i<L;i++){const u=i/s*Math.PI/2;half[i]=i<s?y[i]*Math.sin(u)+y[L+i]*Math.cos(u):y[i]}
  // a quiet second copy from elsewhere in the loop covers the phone's dropouts without hiding the knocks
  const roll=half.map((v,i)=>v+.24*half[(i+Math.floor(.43*L))%L]);put('roll',level(roll,.13));await wav(name,O);return O}
