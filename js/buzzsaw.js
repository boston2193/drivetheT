import{dec}from'./phone.js';
// What the game plays: the real buzzsaw, from the user's video of an 1800 stopping at Charles (7:51), cut by tools/realvid.js.
// The recording settles what it is: one hard 200 Hz rasp that holds its pitch while the train slows, then flicks upward and is gone. In the game that happens at about 5 mph (the user: "the 1800s buzz until about 5 mph").
// Three cars are within earshot, each a hair off the others.
// It comes and goes (the user: "on then back off, its intermittent, not all at once"): but the first try, bursts of a second or two with gaps as long, was "too intermittent" (26 Dec). Now it holds for three to five seconds, drops out for about half a second, and runs unbroken from 12 mph down.
export function realBuzz(c){const out=c.createGain(),lv=c.createGain();lv.gain.value=0;const tp=c.createBiquadFilter();tp.type='highshelf';tp.frequency.value=6500;tp.gain.value=-5;lv.connect(tp).connect(out);out.gain.value=.4/* half of what it was: in the user's video of 31 Dec it hardly stands out of the train (tools/horntest.js) */;const v=[];
  fetch('sounds/buzz1800.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{for(const[r,g]of[[1,1],[1.004,.45],[.9955,.35]]){const s=c.createBufferSource(),q=c.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=r;q.gain.value=0;s.connect(q).connect(lv);s.start(0,r==1?0:1.3*r);v.push([s,r,q.gain,g])}}).catch(()=>{});
  let on=false,brk=false,run=false,next=0;const rnd=(a,b)=>a+Math.random()*(b-a);return{out,get ready(){return v.length>0},get buzzing(){return on},set(mph,level,t=c.currentTime){let L=mph>5?/* the drive lets go at about 5 mph and the brakes finish the stop */level*(mph>26?.40:mph>14?.62:.82):0;
    if(L>0){if(!brk){brk=run=true;next=t+rnd(2.4,4)}else if(t>next){run=!run;next=t+(run?rnd(2.6,4.8):rnd(.35,.75))}if(mph<12)run=true;if(!run)L=0}else brk=false;
    if(L>0&&!on)for(const[s,r]of v){s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(r,t)}
    if((L>0)!=on)v.forEach(([,,q,g],i)=>q.setTargetAtTime(L>0?g:0,t+(L>0?i*.16:i*.05),L>0?.05:.06));
    if(L<=0&&on){if(mph<5.6&&level>0)for(const[s,r]of v){s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(r,t);s.playbackRate.linearRampToValueAtTime(r*1.22,t+.4)}}
    on=L>0;if(on)lv.gain.setTargetAtTime(L,t,.06)}}}

// ---- the made-up ones it replaced, kept for tools/lab.js ----
// The 1800s' braking buzz, in five flavours. F = the drive's frequency (about 2.35 Hz per mph). `motor` = a node carrying the real motor recording.
// A real motor sharpened hard · B circular saw blade · C saw cutting wood · D low electric rasp · E stepped, changes gear as it slows · F the user's pick: D and E together, separate from the motor
export function buzz(c,kind,nb,motor){
  const out=c.createGain();out.gain.value=0;const G=v=>{const g=c.createGain();g.gain.value=v;return g},Q=(t,f,q=1,g=0)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b},O=(t,d=0)=>{const o=c.createOscillator();o.type=t;o.detune.value=d;o.start();return o},W=k=>{const w=c.createWaveShaper();w.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*k));w.oversample='4x';return w},N=()=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.start();return s},P=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
  const pitch=[];// [param, F => Hz]
  if(kind=='A'){P(motor,Q('highpass',420,.7),G(9),W(5),Q('peaking',2300,.9,7),Q('lowpass',7500,.6),G(.17),out)}
  if(kind=='B'){const mix=G(.5);for(const d of[-11,0,13]){const o=O('sawtooth',d);pitch.push([o.frequency,F=>90+F*7.5]);o.connect(mix)}const am=G(.6),l=O('sine');pitch.push([l.frequency,F=>8+F*.55]);P(l,G(.35),am.gain);P(mix,Q('highpass',350,.7),Q('peaking',2700,1.1,11),am,W(1.4),Q('lowpass',9000,.6),G(.34),out);const h=G(0),t=O('sawtooth');pitch.push([t.frequency,F=>90+F*7.5]);P(t,G(.5),h.gain);P(N(),Q('highpass',3200,.7),h,G(1.3),out)}
  if(kind=='C'){const h=G(.12),t=O('square');pitch.push([t.frequency,F=>35+F*3]);P(t,G(.5),h.gain);const n=P(N(),Q('highpass',500,.7),h),s=G(1);for(const[f,q,g]of[[980,5,1.5],[2150,6,1.6],[3650,6,1.3]])P(n,Q('bandpass',f,q),G(g*4.2),s);const o=O('sawtooth');pitch.push([o.frequency,F=>35+F*3]);P(o,Q('bandpass',1500,.8),G(.55),s);P(s,W(1.5),G(.42),out)}
  if(kind=='D'){const mix=G(.6);for(const[t,d,k]of[['sawtooth',-7,2],['square',6,2],['sawtooth',0,1]]){const o=O(t,d);pitch.push([o.frequency,F=>26+F*k]);o.connect(mix)}P(mix,G(3),W(3),Q('highpass',180,.7),Q('peaking',1250,1.0,9),Q('peaking',3100,1.4,8),Q('lowpass',6500,.6),G(.15),out)}
  if(kind=='E'){const step=F=>F>44?6:F>33?9:F>24?13:F>16?18:F>9?26:36,mix=G(.5);for(const d of[-9,9]){const o=O('sawtooth',d);pitch.push([o.frequency,F=>Math.max(60,F*step(F))]);o.connect(mix)}const u=O('square');pitch.push([u.frequency,F=>Math.max(30,F*step(F)/2)]);P(u,G(.35),mix);P(mix,G(2),W(2.2),Q('highpass',260,.7),Q('peaking',1900,.9,9),Q('peaking',4200,1.3,6),Q('lowpass',8500,.6),G(.17),out)}
  // the chosen one: D's low rasp and E's stepped teeth as one clear buzz of its own, standing in front of the motor
  if(kind=='F'){const step=F=>F>44?3:F>33?4.5:F>24?6.5:F>16?9:F>9?13:18,mix=G(.5);for(const[t,d,m,g]of[['sawtooth',-6,1,1],['sawtooth',7,1,.9],['square',0,.5,.55],['sawtooth',3,2,.35]]){const o=O(t,d);pitch.push([o.frequency,F=>Math.max(38,F*step(F)*m)]);P(o,G(g),mix)}
    const am=G(.72),l=O('sawtooth');pitch.push([l.frequency,F=>20+F*.35]);P(l,G(.28),am.gain);P(mix,G(2.6),W(3),am,Q('highpass',120,.7),Q('peaking',950,.9,5),Q('peaking',2600,1.0,9),Q('peaking',4600,1.6,5),Q('lowpass',9500,.6),G(.17),out)}
  if('GHI'.includes(kind))return regen(c,kind,nb,out);
  return{out,set(F,level,t=c.currentTime){for(const[p,f]of pitch)p.setTargetAtTime(f(F),t,.012);out.gain.setTargetAtTime(level,t,.07)}};
}

// The real thing. In regenerative braking the motors feed power back through the drive, whose GTO switches chop it into pulses.
// The pulses are locked to the motor's turning, and the drive changes pattern ("gear") as the train slows. Orders and change-over
// points were measured from the user's pickup recording (Recording 10, 66-84 s); its loudness is not trusted, phones filter this noise out.
// G true pattern, hard edge · H the same with more torn-metal hiss, like teeth in steel · I heavier, with the low growl of the motor frame
const pwm=N=>{const n=4096,x=new Float64Array(n),w=[];for(let i=0;i<n;i++){const q=i/n,tri=2*Math.abs(2*((q*N+.25)%1)-1)-1,a=Math.sin(6.28318*q)*.86>tri?1:0,b=Math.sin(6.28318*(q-1/3))*.86>2*Math.abs(2*((q*N+.25)%1)-1)-1?1:0;x[i]=a-b}for(let k=0;k<=5*N;k++){let r=0,m=0;for(let i=0;i<n;i++){r+=x[i]*Math.cos(6.28318*k*i/n);m+=x[i]*Math.sin(6.28318*k*i/n)}w.push([r/n*2,m/n*2])}return w};
const orders=l=>{const w=Array.from({length:100},()=>[0,0]);for(const[k,db]of l){const g=10**(db/20);w[k]=[g*Math.cos(k*.3),g*Math.sin(k*.3)]}return w};
// [lowest drive frequency for this pattern, spectrum]
const GEARS=[[47.5,()=>orders([[1,-9],[5,-6],[7,-3],[11,-2],[13,0],[17,-5],[19,-2],[23,-2],[25,0],[29,-2],[31,-9],[35,-8],[37,-6],[41,-9],[47,-12],[53,-14],[61,-11],[65,-11],[67,-12],[71,-13],[73,-12],[91,-14]])],[38.4,()=>orders([[1,-9],[7,-10],[11,0],[13,-1],[17,-6],[19,-10],[23,-9],[25,-5],[29,-6],[31,-9],[35,-12],[43,-10],[47,-14],[59,-14],[71,-15],[85,-15]])],[34.6,()=>pwm(15)],[31.8,()=>pwm(21)],[25.2,()=>pwm(27)],[19.3,()=>pwm(33)]];
export const FIXED=534,CUT_OUT=8;// below 19.3 Hz the drive switches at one fixed rate; under 8 Hz (3.4 mph) the air brakes take over
let waves;
function regen(c,kind,nb,out){
  const G=v=>{const g=c.createGain();g.gain.value=v;return g},Q=(t,f,q=1,g=0)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b},P=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]},W=f=>{const w=c.createWaveShaper();w.curve=Float32Array.from({length:4097},(_,i)=>f(i/2048-1));w.oversample='4x';return w};
  // the steel around the motor answers the higher pulses more strongly, so each spectrum is tilted up before it is used
  waves??=GEARS.map(([,f])=>{const w=f(),re=new Float32Array(w.length),im=new Float32Array(w.length);let e=0;w.forEach(([a,b],k)=>{if(!k)return;const g=k==1?.25:Math.pow(k/12,.35);re[k]=a*g;im[k]=b*g;e+=re[k]**2+im[k]**2});e=Math.sqrt(e);return[re.map(v=>v/e),im.map(v=>v/e)]});
  const pw=waves.map(([a,b])=>c.createPeriodicWave(a,b,{disableNormalization:true})),sync=G(1),fixed=G(0),mix=G(1),v=[];
  // three cars within earshot: their wheels are worn differently, so their motors never turn at quite the same speed
  for(const[m,g]of[[1,.62],[1.0065,.42],[.9915,.36]]){const o=c.createOscillator();o.setPeriodicWave(pw[0]);P(o,G(g),sync);o.start();
    const a=c.createOscillator(),r=G(0),z=c.createOscillator();a.type='sawtooth';a.frequency.value=FIXED*(1+(m-1)*.25);z.frequency.value=20;P(z,r.gain);P(a,r,G(g*.95),fixed);const a2=c.createOscillator(),r2=G(0);a2.type='square';a2.frequency.value=FIXED*2*(1+(m-1)*.25);z.connect(r2.gain);P(a2,r2,G(g*.55),fixed);a.start();a2.start();z.start();v.push({o,z,m,gear:-1})}
  sync.connect(mix);fixed.connect(mix);
  // sharp edges: keep the spikes, drop the smooth middle, then let the housing ring a little
  const edge=W(x=>{const a=Math.abs(x),y=a<.12?a*.35:.042+(a-.12)*1.25;return Math.sign(x)*Math.tanh(y*1.7)}),bus=G(1);P(mix,G(.62),edge,Q('highpass',kind=='I'?90:210,.7),bus);
  const body=G(1);for(const[f,q,g]of kind=='I'?[[230,1.4,.9],[640,1.6,1.1],[1750,1.5,1.2],[3300,1.6,.9]]:[[780,1.5,.7],[1850,1.6,1.25],[3150,1.8,1.35],[4900,1.7,.9]])P(bus,Q('bandpass',f,q),G(g),body);P(bus,G(.35),body);
  // torn-metal rasp: hiss let through only while the pulses are passing, so it chatters at the pulse rate
  const n=c.createBufferSource();n.buffer=nb;n.loop=true;n.start();const gate=G(0),det=W(x=>Math.min(1,Math.abs(x)*1.6)**2);P(mix,det,gate.gain);P(n,Q('highpass',1700,.7),Q('peaking',4300,.8,8),gate,G(kind=='H'?5:kind=='I'?1.2:1.9),body);
  // and nothing about it is steady: load and rail make it swell and flutter
  const am=G(.86),sh=c.createBufferSource();sh.buffer=nb;sh.loop=true;sh.playbackRate.value=.02;sh.start(0,1);P(sh,Q('lowpass',14,.6),G(.55),am.gain);P(body,am,Q('lowpass',9000,.6),G(kind=='H'?.20:kind=='I'?.25:.23),out);
  let on=0;return{out,set(F,level,t=c.currentTime){const L=F>CUT_OUT?level:0;out.gain.setTargetAtTime(L,t,L>on?.025:.05);on=L;const fx=F<GEARS[5][0];sync.gain.setTargetAtTime(fx?0:1,t,.006);fixed.gain.setTargetAtTime(fx?1:0,t,.006);
    for(const q of v){const f=Math.max(4,F*q.m);q.o.frequency.setTargetAtTime(f,t,.02);q.z.frequency.setTargetAtTime(f,t,.02);let g=0;while(g<5&&F<GEARS[g][0])g++;if(g!=q.gear){q.gear=g;q.o.setPeriodicWave(pw[g])}}}}}
