// What a cold morning does to a train, on every line: condensation along the bottom of the windows that clears by itself in a few minutes, or at once with the defogger, and a few birds outside when it is quiet.
import{SPUD}from'./fade.js';import{SEASON}from'./season.js';
// k: how much of it there is now; v: the number the glass shader reads (js/rain.js)
export const DEW={on:false,fan:false,k:.9,v:{value:0}};
export function dewy(on){if(on&&!DEW.on)DEW.k=.9;DEW.on=on;if(!on)DEW.v.value=0}
// once per picture. cab: you look through the windshield, which the defogger clears; the passengers' windows it never reaches. Returns true while there is something to draw
export function dew(dt,cab){if(!DEW.on||SPUD.on){DEW.v.value=0;return false}const to=DEW.fan?0:.30;DEW.k+=(to-DEW.k)*(1-Math.exp(-dt*(DEW.fan?.30:.010)));return(DEW.v.value=cab?DEW.k*.52:Math.max(.66,DEW.k))>.02}
// two or three small birds, each with a call of its own, far enough away to be missed. open: how much sky there is; v: speed
let wait=4,out_=null,at=null;
export function birds(dt,c,out,open,v,inside){if(!DEW.on||!c||!out||c.state!='running'||open<.6||v>9||(wait-=dt)>0)return;const winter=(SEASON.v||'')=='winter';wait=(winter?9:4)+Math.random()*(winter?16:9);
  if(at!=c){at=c;out_=c.createGain();const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=5200;out_.connect(f).connect(out)}
  out_.gain.value=(inside?.010:.020)*(1-v/9);const pan=c.createStereoPanner(),kind=Math.random(),f0=2500+Math.random()*1500;pan.pan.value=Math.random()*1.6-.8;pan.connect(out_);let t=c.currentTime+.05;const n=kind<.5?3+Math.floor(Math.random()*4):2;
  for(let i=0;i<n;i++){const o=c.createOscillator(),g=c.createGain(),d=kind<.5?.07+Math.random()*.05:.22,a=f0*(1+.25*(Math.random()-.5)),b=kind<.5?a*(.72+.7*Math.random()):f0*(i?.80:1);o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+d*.25);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(pan);o.start(t);o.stop(t+d+.02);t+=d+(kind<.5?.05+Math.random()*.09:.10)}}
