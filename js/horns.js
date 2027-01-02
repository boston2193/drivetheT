import{dec}from'./phone.js';
// Every fleet blows its own horn: cut from the user's videos of 31 Dec by tools/cuthorns.py. Each file holds one or more real blasts: [starts, loop from, loop to, died away].
// While the button is held the loud part goes round; let go and you hear that blast die away where it was recorded. No blast twice in a row where there is more than one.
// the Blue Line's horn is a dull one and was 5 to 7 dB weaker to the ear than all the others (the user, 1 Jan 2027: louder): [harder, where it is lifted, by how many dB]
const PUSH={horn07:[1.5,2300,9]};
const LOUD=8,TAP=.13,HELD=.14,SOFT=.6;/* harder still (the user, 2 Jan 2027: "you don't get how loud these things are even from inside") */
const H={horn:[[.1,.3,2.3,2.3]],horn18:[[0,.429,2.038,2.7289],[2.7789,3.2458,4.856,5.4768],[5.5268,5.9691,7.5706,8.3815]],horn19:[[0,.3048,1.8556,1.8556]],horn07:[[0,.3166,1.8737,2.4745],[2.5245,2.7255,4.3079,4.7088]],horn15:[[0,.4056,2.0096,2.6804]],horn8:[[0,.1713,1.7429,2.0237],[2.0737,2.2234,3.7846,4.1354]]};
// the Orange Line's 1400s are the 1900s' sisters; its 1200s are of the 1500s' age and borrow theirs
export const HORN=f=>({1800:'horn18',1900:'horn19',1400:'horn19',700:'horn07',8:'horn8'})[f]||'horn15';
// SUPER LOUD (the user's wish): the horn gets a stage of its own past every limiter. A bump where the ear is keenest, then driven hard against a soft ceiling, so it is as loud as the machine can go
export function blast(c,to=c.destination){const i=c.createGain(),f=c.createBiquadFilter(),h=c.createBiquadFilter(),w=c.createWaveShaper(),o=c.createGain();i.gain.value=LOUD/6;f.type='peaking';f.frequency.value=2400;f.Q.value=.7;f.gain.value=4;h.type='highpass';h.frequency.value=110;w.curve=Float32Array.from({length:4097},(_,k)=>Math.tanh((k/2048-1)*6)*.95);w.oversample='4x';i.connect(h).connect(f).connect(w).connect(o).connect(to);return{in:i,out:o}}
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
