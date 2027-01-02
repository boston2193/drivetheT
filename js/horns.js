import{dec}from'./phone.js';
// Every fleet blows its own horn: cut from the user's videos of 31 Dec by tools/cuthorns.py. Each file holds one or more real blasts: [starts, loop from, loop to, died away].
// While the button is held the loud part goes round; let go and you hear that blast die away where it was recorded. No blast twice in a row where there is more than one.
// the Blue Line's horn is a dull one and was 5 to 7 dB weaker to the ear than all the others (the user, 1 Jan 2027: louder): [harder, where it is lifted, by how many dB]
const PUSH={horn07:[1.5,2300,9]};
const LOUD=8,TAP=.13,HELD=.14,SOFT=.6;/* harder still (the user, 2 Jan 2027: "you don't get how loud these things are even from inside") */
const H={horn:[[.1,.3,2.3,2.3]],horn18:[[0,.429,2.038,2.7289],[2.7789,3.2458,4.856,5.4768],[5.5268,5.9691,7.5706,8.3815]],horn19:[[0,.3048,1.8556,1.8556]],horn07:[[0,.3166,1.8737,2.4745],[2.5245,2.7255,4.3079,4.7088]],horn15:[[0,.4056,2.0096,2.6804]],horn8:[[0,.1713,1.7429,2.0237],[2.0737,2.2234,3.7846,4.1354]]};
// the Orange Line's 1400s are the 1900s' sisters; its 1200s are of the 1500s' age and borrow theirs
export const HORN=f=>({1800:'horn18',1900:'horn19',1400:'horn19',700:'horn07',8:'horn8'})[f]||'horn15';
// In a tunnel it comes back (the user, 2 Jan 2027): the far wall answers a moment later, again and again and duller each time, and the whole bore goes on ringing for seconds after you let go.
// echo: 0 in the open .. 1 underground; set through the function that blast() hands out
const ring=c=>{const n=Math.round(c.sampleRate*3.6),b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/n,q=.55-.50*Math.pow(t,.5);y+=q*(Math.random()*2-1-y);d[i]=y*Math.exp(-t*5.2)/Math.sqrt(q)*Math.min(1,i/(.05*c.sampleRate))}}return b};
// SUPER LOUD (the user's wish): the horn gets a stage of its own past every limiter. A bump where the ear is keenest, then driven hard against a soft ceiling, so it is as loud as the machine can go
export function blast(c,to=c.destination){const i=c.createGain(),f=c.createBiquadFilter(),h=c.createBiquadFilter(),w=c.createWaveShaper(),o=c.createGain();i.gain.value=LOUD/6;f.type='peaking';f.frequency.value=2400;f.Q.value=.7;f.gain.value=4;h.type='highpass';h.frequency.value=110;w.curve=Float32Array.from({length:4097},(_,k)=>Math.tanh((k/2048-1)*6)*.95);w.oversample='4x';const s=c.createGain(),top=c.createWaveShaper();s.gain.value=.5;top.curve=Float32Array.from({length:4097},(_,k)=>{const x=(k/2048-1)*2,a=Math.abs(x);return Math.sign(x)*(a<.72?a:.72+.25*Math.tanh((a-.72)/.25))});
  i.connect(h).connect(f).connect(w).connect(s).connect(top).connect(o).connect(to);
  let E=null,was=0;const make=()=>{const g=c.createGain(),lp=c.createBiquadFilter(),cv=c.createConvolver(),wet=c.createGain(),d1=c.createDelay(1),d2=c.createDelay(1),fb=c.createGain(),f1=c.createBiquadFilter(),sl=c.createGain(),p1=c.createStereoPanner(),p2=c.createStereoPanner();g.gain.value=0;lp.type='lowpass';lp.frequency.value=3000;cv.buffer=ring(c);wet.gain.value=1.5;
    d1.delayTime.value=.23;d2.delayTime.value=.31;fb.gain.value=.50;f1.type='lowpass';f1.frequency.value=1500;sl.gain.value=.16;p1.pan.value=-.45;p2.pan.value=.45;h.connect(g).connect(lp);lp.connect(cv).connect(wet).connect(s);lp.connect(d1).connect(f1).connect(d2).connect(fb).connect(d1);d1.connect(p1).connect(sl);d2.connect(p2).connect(sl);sl.connect(s);return g};
  return{in:i,out:o,echo(k){if(!E){if(k<.05)return;E=make()}if(Math.abs(k-was)<.02)return;was=k;E.gain.setTargetAtTime(k,c.currentTime,.25)}}}
export function horns(c){const B={},busy={};let last=-1,now=null;
  const cut=()=>{if(!now)return;const t=c.currentTime,{o,s}=now;now=null;o.gain.setValueAtTime(1,t);o.gain.linearRampToValueAtTime(0,t+.018);for(const q of s)try{q.stop(t+.03)}catch{}};
  const load=k=>B[k]||busy[k]||(busy[k]=fetch('sounds/'+k+'.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>B[k]=b).catch(()=>{busy[k]=null}));
  return{load,ready:k=>!!B[k],
    // Sounds into `to` until the function it gives back is called; nothing if the file is not there yet.
    // A tap (h h h) is a short toot at half strength, never shorter than TAP; only a horn that is held swells to full. A new one cuts the last one off, so quick taps stay apart.
    blow(k,to,gain=1){if(!B[k]){load(k);return null}cut();const L=H[k];let i=Math.floor(Math.random()*L.length);if(i==last&&L.length>1)i=(i+1)%L.length;last=i;const[a,l,e,z]=L[i],t0=c.currentTime+.004,s=c.createBufferSource(),g=c.createGain(),o=c.createGain();
      gain*=PUSH[k]?.[0]??1;s.buffer=B[k];s.loop=true;s.loopStart=l;s.loopEnd=e;g.gain.setValueAtTime(gain*SOFT,t0);g.gain.setValueAtTime(gain*SOFT,t0+HELD);g.gain.linearRampToValueAtTime(gain,t0+HELD+.14);s.connect(g).connect(o);const P=PUSH[k];if(P){const f=c.createBiquadFilter();f.type='peaking';f.frequency.value=P[1];f.Q.value=.6;f.gain.value=P[2];o.connect(f).connect(to)}else o.connect(to);s.start(t0,a);s.onended=()=>g.disconnect();
      const me=now={o,s:[s]};let off=false;
      return()=>{if(off)return;off=true;const t=Math.max(c.currentTime+.005,t0+TAP),v=gain*Math.min(1,Math.max(SOFT,SOFT+(1-SOFT)*(t-t0-HELD)/.14));g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(v,t);
        if(z>e+.05){g.gain.linearRampToValueAtTime(0,t+.03);s.stop(t+.05);const q=c.createBufferSource(),h=c.createGain();q.buffer=B[k];h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(v,t+.02);q.connect(h).connect(o);q.start(t,e,z-e);q.onended=()=>h.disconnect();me.s.push(q)}else{g.gain.setTargetAtTime(0,t,.035);s.stop(t+.3)}}}}}
