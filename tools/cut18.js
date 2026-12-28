// The user's Recording 18 (28 Dec 2026, Green Line): a trolley dinging its way in, the door beep, the P.A. chime. People talk at 0.7-3.2 s and again right up to the chime
// and after it (9.0-9.5 s, 9.9 s on), so nothing from there is used; the beep and the chime are pure notes and are lifted out by their own frequencies, voice and rumble left behind.
import{load}from'./lab.js';import{lift,SR}from'./clean_events.js';import{wav}from'./mix.js';
// parts: [Hz, width in Hz, gain]
async function notes(x,a,b,parts,{fade,tail,wet}){const n=(b-a+tail)*SR|0,c=new OfflineAudioContext(1,n,SR),u=c.createBuffer(1,(b-a)*SR|0,SR);u.copyToChannel(x.subarray(a*SR|0,(a*SR|0)+u.length),0);const s=c.createBufferSource(),e=c.createGain(),o=c.createGain();s.buffer=u;e.gain.setValueAtTime(0,0);e.gain.linearRampToValueAtTime(1,.012);e.gain.setValueAtTime(1,b-a-fade);e.gain.exponentialRampToValueAtTime(.001,b-a);
  for(const[f,w,g]of parts){const p=c.createBiquadFilter(),q=c.createBiquadFilter(),k=c.createGain();for(const z of[p,q]){z.type='bandpass';z.frequency.value=f;z.Q.value=f/w}k.gain.value=g;s.connect(p).connect(q).connect(k).connect(e)}e.connect(o);
  // the little speaker rings on in the trolley
  const ir=c.createBuffer(1,tail*SR|0,SR),d=ir.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-5*i/SR)*.03;const v=c.createConvolver(),w=c.createGain();v.normalize=false;v.buffer=ir;w.gain.value=wet;e.connect(v).connect(w).connect(o);o.connect(c.destination);s.start();const y=(await c.startRendering()).getChannelData(0);let m=0;for(const t of y)m=Math.max(m,Math.abs(t));return y.map((t,i)=>t*.85/m*Math.min(1,(n-i)/(.05*SR)))}
export async function run(){const x=await load('/sounds/originals/Recording%2018.m4a?1');
  const dings=lift(x,3.3,6.95,[[2.95,3.28],[6.75,7.3]],{lo:1500,over:2.0,floor:.03,fade:.04,peak:.8,N:2048});
  const beep=await notes(x,8.12,8.74,[[603,45,1],[2422,60,1.6]],{fade:.12,tail:.5,wet:.35}),chime=await notes(x,9.525,9.93,[[1468,60,1],[2936,60,.2]],{fade:.16,tail:1.3,wet:.9});
  await wav('dings18',dings);await wav('beep18',beep);await wav('chime18',chime);return{dings,beep,chime}}
