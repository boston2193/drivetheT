import{dec,loud}from'../phone.js';
// Green Line sounds, all from the user's own video (cut by tools/greenvid.js), each kind of trolley with its own.
import{CUT as RED}from'../real1700.js';import{Sound,MOT}from'../audio.js';import{clatter}from'../clatter.js';import{voice,GREEN}from'../annc.js';
// backgrounds from the user's own rides (tools/cutann.js): the air rushing past a fast Type 8 in the tunnel, a Type 7 rolling along Beacon Street, the Green Line platform at Park, and trolleys going by there with their gongs
const HUM8=.9;const RIDE={air8:[0,7],air8b:[7.2,10],ride7:[17.4,18],park:[35.6,20],gongs:[55.8,9.3]};
const CUT={roll7:[0,4.8],roll8:[4.85,8.4],roll9:[13.3,7.2],pass7:[20.55,17],pass8:[37.6,18],pass9:[55.65,17],squeal:[73.9,4]};
const GONGS=7,SLOT=1.4; // sounds/gongs.wav: single strikes from the user's video, cleaned by tools/gongs.swift
const PACE=[.17,.23,.12,.29,.41,.40,.34,.37,.24,.13,.33];
const SQ=2.6; // how loud the curve is
// Types 9 and 10: a plain electric motor whine until the user has recorded the real ones ("just add like a generic sound to give it something", 27 Dec).
// It goes on top of the recorded rolling sound. The inverter's steady note leads while pulling away, the gears' rising one takes over with speed; loud under power and braking, faint while coasting.
// The Type 7 has older DC motors: no steady note, only the gears, and quiet, because the roof units drown them out (user, 28 Dec: "a little motor sounds not too pronounced"). A stand-in too.
const WHINE={7:{note:200,gear:41,hum:4.6,vol:.10,dc:1},9:{note:930,gear:58,hum:5.2,vol:.085},10:{note:760,gear:47,hum:4.4,vol:.080}};
export class GreenSound{
  constructor(){this.on=true;this.type=9;this.seen=new Map();this.t=0}
  async wake(){if(this.c){if(this.c.state=='suspended'&&this.on)this.c.resume();return}loud();const c=this.c=new AudioContext();this.out=c.createGain();this.out.gain.value=.9;const k=c.createDynamicsCompressor();this.out.connect(k).connect(c.destination);this.ends=[k];
    const all=await dec(c,await(await fetch('sounds/green.wav')).arrayBuffer()),part=([a,l])=>{const r=all.sampleRate,b=c.createBuffer(1,Math.round(l*r),r);b.copyToChannel(all.getChannelData(0).subarray(Math.round(a*r),Math.round((a+l)*r)),0);return b};this.b={};for(const k in CUT)this.b[k]=part(CUT[k]);/* a trolley dinging, the door beep and the P.A. chime: Recording 18 (tools/cut18.js) */for(const k of['dings18','chime18'])fetch(`sounds/${k}.wav`).then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>this.b[k]=b).catch(()=>{});/* doors closing and the farebox: Recordings 15 and 14 (tools/cutgreen28.js) */fetch('sounds/greendoor.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>this.b.doorshut=b).catch(()=>{});fetch('sounds/fare.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(all=>{const r=all.sampleRate;for(const[k,a]of[['no',0],['ok',1]]){const b=c.createBuffer(1,Math.round(.8*r),r);b.copyToChannel(all.getChannelData(0).subarray(Math.round(a*r),Math.round((a+.8)*r)),0);this.b[k]=b}}).catch(()=>{});/* wheels in a curve: the user's Recording 17 (tools/cutscreech.js) */try{this.b.squeal=await dec(c,await(await fetch('sounds/screech.wav')).arrayBuffer())}catch{}fetch('sounds/gongs.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(all=>{const r=all.sampleRate;for(let i=0;i<GONGS;i++){const b=c.createBuffer(1,Math.round(SLOT*r),r);b.copyToChannel(all.getChannelData(0).subarray(Math.round(i*SLOT*r),Math.round((i+1)*SLOT*r)),0);this.b['gong'+i]=b}}).catch(()=>{});
    this.an=voice(c,this.out,GREEN,.95);fetch('sounds/glride.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(all=>{const r=all.sampleRate,B={};for(const k in RIDE){const[a,l]=RIDE[k],b=c.createBuffer(1,Math.round(l*r),r);b.copyToChannel(all.getChannelData(0).subarray(Math.round(a*r),Math.round((a+l)*r)),0);B[k]=b}this.b.gongs=B.gongs;const L={};for(const k of['air8','air8b','ride7','park']){const s=c.createBufferSource(),g=c.createGain();s.buffer=B[k];s.loop=true;g.gain.value=0;s.connect(g).connect(this.out);s.start(0,Math.random()*3);L[k]=g.gain}this.bg=L}).catch(()=>{});
    this.loop={};for(const k of['roll7','roll8','roll9','squeal']){const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.b[k];s.loop=true;g.gain.value=0;f.type='lowpass';f.frequency.value=9000;s.connect(f).connect(g).connect(this.out);s.start();this.loop[k]={s,g,f}}
    // Type 7: all you hear is the roof units (the user: "the hvac is very loud, the traction motors are basically silent"). It is the stretch of their video where
    // those units pass the microphone, never changing with speed; two copies out of step so the loop does not show
    {const g=this.hv=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=5600;f.connect(g).connect(this.out);for(const[r,k,o]of[[1,.78,0],[.973,.62,2.3]]){const s=c.createBufferSource(),q=c.createGain();s.buffer=this.b.roll7;s.loop=true;s.playbackRate.value=r;q.gain.value=k;s.connect(q).connect(f);s.start(0,o)}}
    // Type 8: roof units too, only quieter (the user: "not at all silent when not moving"). A standing one, from their own ride: tools/cuthum.js
    {const g=this.hv8=c.createGain();g.gain.value=0;g.connect(this.out);fetch('sounds/hum8.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{for(const[r,k,o]of[[1,.75,0],[.981,.60,3.1]]){const s=c.createBufferSource(),q=c.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=r;q.gain.value=k;s.connect(q).connect(g);s.start(0,o)}}).catch(()=>{})}
    // the curves: the recorded screech at its own pitch, with two more wheels a hair apart from it on either side, sent round the limiter so nothing holds them down
    {const k=this.loop.squeal,sh=c.createWaveShaper();k.g.disconnect();sh.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*1.5)*.80);sh.oversample='2x';k.top=c.createGain();k.top.gain.value=1;k.g.connect(k.top);k.more=[[1.018,.5,-.6,2.1],[.984,.5,.6,4.3]].map(([r,g,p,o])=>{const s=c.createBufferSource(),q=c.createGain(),n=c.createStereoPanner();s.buffer=this.b.squeal;s.loop=true;s.playbackRate.value=r;q.gain.value=g;n.pan.value=p;s.connect(q).connect(n).connect(k.g);s.start(0,o);return q});k.f.frequency.value=14000;
      const ir=c.createBuffer(2,c.sampleRate*1.4,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)*.05}const cv=c.createConvolver(),w=c.createGain();this.echo=cv;cv.normalize=false;cv.buffer=ir;w.gain.value=.8;k.top.connect(cv).connect(w).connect(sh);k.top.connect(sh);sh.connect(c.destination);(this.ends??=[]).push(sh)}
    // the Type 8's motors: the induction recording, played at the moment that matches the speed (see MOT in js/audio.js)
    this.fleet=8;this.mot={};this.saw={gain:c.createGain().gain};this.mg=c.createGain();this.mg.gain.value=0;this.mg.connect(this.out);fetch('sounds/'+MOT[8].file+'.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b,24000)).then(b=>this.mot[8]=b).catch(()=>{});
    {const o=this.wh=c.createGain(),f=c.createBiquadFilter();o.gain.value=0;f.type='lowpass';f.frequency.value=2600;f.Q.value=.4;f.connect(o).connect(this.out);this.wo=[['triangle',0],['sine',-.35],['sine',.35],['triangle',0],['sine',.2],['sawtooth',0]].map(([t,p])=>{const s=c.createOscillator(),g=c.createGain(),n=c.createStereoPanner();s.type=t;s.frequency.value=200;g.gain.value=0;n.pan.value=p;s.connect(g).connect(n).connect(f);s.start();return{s,g}})}
    // wheels over switches: the recorded crossover hits
    fetch('sounds/horn.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>this.hb=b).catch(()=>{});this.ck=clatter(c,this.out);fetch('sounds/real1700.wav').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>this.ck.use(b)).catch(()=>{})}
  set(on){this.on=on;if(on)this.wake();else this.c?.suspend()}
  play(k,vol=1,pan=0,late=0){if(!this.b||!this.on)return;const c=this.c,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner();s.buffer=this.b[k];g.gain.value=vol;p.pan.value=pan;s.connect(g).connect(p).connect(this.out);s.start(late?c.currentTime+late:0);return s}
  // one pair of wheels over a gap in a switch; a Type 8 takes it far worse than the others
  clack(v,near,big){if(!this.ck||!this.on||!this.c)return;const g=Math.min(1.1,Math.max(.25,Math.pow(Math.abs(v)/11,.8)))*near;this.ck(this.c.currentTime+.03,g*(this.type==8?.62:.26),big||this.type==8,near)}
  // one press, one ding, and never the same strike twice in a row
  gong(late=0,vol=1){if(!this.bag?.length){this.bag=[...Array(GONGS).keys()].sort(()=>Math.random()-.5);if(this.bag[0]==this.last)this.bag.push(this.bag.shift())}const i=this.last=this.bag.shift();this.play('gong'+i,(.85+Math.random()*.15)*vol,0,late)}
  // a trolley going ding ding ding ding: single strikes at the uneven pace of the user's Recording 18 (sounds/dings18.wav)
  gongs(n){const at=[];for(let i=0,t=0;i<n;i++){at.push(t);if(this.on)this.gong(t,i?.62+Math.random()*.25:.9);t+=PACE[i%PACE.length]*(.93+Math.random()*.14)}return at}
  // the horn, from the user's own Type 7 recording: it sounds for as long as it is held. LOUD: it goes round the limiter with its own soft ceiling, and the rest of the trolley ducks under it
  horn(on){if(!this.hb||!this.c)return;const c=this.c,t=c.currentTime;if(on){if(this.hs||!this.on)return;const s=this.hs=c.createBufferSource(),g=this.hg=c.createGain();s.buffer=this.hb;s.loop=true;s.loopStart=.30;s.loopEnd=2.30;g.gain.value=2.7;if(!this.hw){const w=this.hw=c.createWaveShaper(),e=this.he=c.createGain();w.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*3)*.97);w.oversample='2x';const q=c.createGain();q.gain.value=1/3;q.connect(w).connect(c.destination);this.hi=q;e.connect(this.echo);this.ends.push(w)}this.he.gain.value=.30*(this.dark??0);s.connect(g);g.connect(this.hi);g.connect(this.he);s.start(t);this.out.gain.setTargetAtTime(.38*(this.loud??1),t,.02)}else if(this.hs){this.hg.gain.setTargetAtTime(0,t,.045);this.hs.stop(t+.4);this.hs=null}}
  // the door alarm: di du di du di du, high and piercing, from a little speaker over the door
  alarm(pairs=6){if(!this.c||!this.on)return;const c=this.c,t=c.currentTime+.02,L=.145,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner();o.type='square';f.type='bandpass';f.frequency.value=2700;f.Q.value=.9;g.gain.value=0;p.pan.value=.35;for(let i=0;i<pairs*2;i++){const a=t+i*L;o.frequency.setValueAtTime(i%2?2180:2790,a);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.12,a+.005);g.gain.setValueAtTime(.12,a+L-.022);g.gain.linearRampToValueAtTime(0,a+L-.008)}o.connect(f).connect(g).connect(p).connect(this.out);o.start(t);o.stop(t+pairs*2*L)}
  // the overspeed alarm (full manual), the same note as the Red Line's
  over(on){if(!this.c)return;if(!this.ov){if(!on)return;const c=this.c,g=this.ov=c.createGain(),o=c.createOscillator(),l=c.createOscillator(),k=c.createGain(),h=c.createGain();g.gain.value=0;o.type=l.type='square';o.frequency.value=1180;l.frequency.value=4;k.gain.value=h.gain.value=.5;l.connect(k).connect(h.gain);o.connect(h).connect(g).connect(this.out);o.start();l.start()}this.ov.gain.setTargetAtTime(on?.05:0,this.c.currentTime,.02)}
  // the small noises of the desk
  tone(f,l=.09,v=.05,type='square',at=0){if(!this.c||!this.on)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+l*.7);g.gain.linearRampToValueAtTime(0,t+l);o.connect(g).connect(this.out);o.start(t);o.stop(t+l+.02)}
  beep(k=1){this.tone(1320*k,.10,.04,'sine')}
  blink(){this.red('thud0',.05,.3)}
  // wheels letting go: half a second of the user's own rail squeal
  slip(){const s=this.play('squeal',.20,Math.random()*.6-.3);if(s){s.playbackRate.value=.62+Math.random()*.2;s.stop(this.c.currentTime+.5)}}
  crash(){this.red('dump',.9);for(let i=0;i<9;i++){this.red('thud2',1,Math.random()-.5,i*.17);this.red('thud4',.9,Math.random()-.5,.08+i*.21)}}
  clunk(k=1){this.red('thud2',.9*k);this.red('thud4',.6*k,0,.18)}
  ramp(out){for(let i=0;i<4;i++)this.tone(980,.16,.03,'sine',i*.42);this.red('thud1',.5,.5,out?1.8:1.5)}
  level(){this.out?.gain.setTargetAtTime(.9*(this.loud??1),this.c.currentTime,.1)}
  fan(k){if(!this.c)return;const c=this.c;if(!this.fg){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<d.length;i++){y+=.12*(Math.random()*2-1-y);d[i]=y*2.2}const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=620;this.fg=c.createGain();this.fg.gain.value=0;s.connect(f).connect(this.fg).connect(this.out);s.start()}this.fg.gain.setTargetAtTime(Math.min(.16,k*.075),c.currentTime,.5)}
  // short pieces of the Red Line recordings: the door hiss and thump, the closing bell, the brakes letting go
  async red(k,vol,pan=0,at=0){if(!this.on||!this.b)return;if(!this.b['r_'+k]){const c=this.c,all=this.rall??=dec(c,await(await fetch('sounds/real1700.wav')).arrayBuffer()),q=await all,r=q.sampleRate,[a,l]=RED[k],b=c.createBuffer(1,Math.round(l*r),r);b.copyToChannel(q.getChannelData(0).subarray(Math.round(a*r),Math.round((a+l)*r)),0);this.b['r_'+k]=b}if(at)await new Promise(r=>setTimeout(r,at*1000));this.play('r_'+k,vol,pan)}
  // a card on the farebox: one beep if it is good, three quick ones if it is not
  fare(ok){this.play(ok?'ok':'no',.55,.35)}
  // opening makes no ding or beep, only the P.A. does that (user); closing does beep
  open(){this.shs?.stop();this.shs=null;this.red('air1',.5,.35);this.red('thud1',.6,.4,1.2)}
  // the whole closing as recorded: three beeps, then the doors meet at 2.1 s (js/green/run.js SHUT times them to it)
  shut(){this.shs?.stop();this.shs=this.b?.doorshut&&this.play('doorshut',1.1,.3)}
  air(k=.4){this.red(k>1?'dump':'air1',Math.min(.6,.12+k*.3))}
  tick(){this.red('thud0',.10,-.3)}
  // the P.A. chime, borrowed from the Red Line recordings the first time it is pressed
  // the P.A. chime, the user's own (Recording 18)
  say(k){return!!(this.on&&this.an?.say(k))}
  async pa(){if(!this.on)return;await this.wake();this.play('chime18',.8)}
  whine(v,n,dark){const w=WHINE[this.type],T=this.c.currentTime;if(!this.wo)return;if(!w||v<.05&&n<=0)return this.wh.gain.setTargetAtTime(0,T,.12);
    const sm=(a,b)=>{const x=Math.min(1,Math.max(0,(v-a)/(b-a)));return x*x*(3-2*x)},e=v*7,lo=w.dc?0:1-sm(4.5,9),hi=w.dc?sm(.4,3.5):sm(1.5,7),G=60+v*w.gear,on=n?1:.22,set=(i,f,g)=>{this.wo[i].s.frequency.setTargetAtTime(f,T,.05);this.wo[i].g.gain.setTargetAtTime(g,T,.12)};
    set(0,w.note,.55*lo);set(1,w.note-2*e-3,.42*lo);set(2,w.note+2*e+3,.42*lo);set(3,G,.62*hi);set(4,G*2.01,(w.dc?.38:.20)*hi);set(5,30+v*w.hum*6,.30*(.4+.6*lo));
    // fades with the last of the speed, the way the motors let go just before the stop
    this.wh.gain.setTargetAtTime(w.vol*on*(n<0?.85:1)*(n>0?1:sm(.3,1.8))*(.85+.35*dark),T,n?.14:.35)}
  // v in m/s, dark 0..1 = how far underground, curve 0..1 = how hard the wheels are fighting the rails, 1 on the famous one; others = [{t: a trolley, d: metres away}]
  step(dt,v,dark,curve,others,acc=0){this.dark=dark;/* wo is the last thing wake() builds: until then half the sounds do not exist yet */if(!this.wo||!this.on)return;const c=this.c,T=c.currentTime,u=Math.min(1,Math.abs(v)/17);this.t+=dt;this.hv.gain.setTargetAtTime(this.type==7?1.05:0,T,.35);this.hv8.gain.setTargetAtTime(this.type==8?HUM8*(1-.35*u):0,T,.35);for(const k of['roll7','roll8','roll9']){const L=this.loop[k],me=k=='roll'+(this.type==10?9:this.type);L.g.gain.setTargetAtTime(me?Math.pow(u,.8)*(.55+.5*dark)*(this.type==8?.45:this.type==7?.10:1):0,T,.25);if(me){L.s.playbackRate.setTargetAtTime(.72+.42*u,T,.3);L.f.frequency.setTargetAtTime(k=='roll8'?420+260*u:1800+7500*u,T,.3)}}
    // power, coasting or braking, with a little slack so it does not flutter between them
    const n=this.nt??0;this.nt=acc>(n>0?.12:.3)?2:acc<(n<0?-.12:-.3)?-2:0;if(this.type==8&&this.mot[8])this.motors(Math.abs(v)*2.237,this.nt,.62+.2*dark);else if(this.mg)this.mg.gain.setTargetAtTime(0,T,.1);this.whine(Math.abs(v),this.nt,dark);
    if(this.bg){const V=Math.abs(v),f=Math.max(0,Math.min(1.15,(V-6)/9)),q=(k,x,s=.4)=>this.bg[k].setTargetAtTime(x,T,s),wind=dark*Math.pow(f,1.4)*(this.type==8?1:.7);q('air8',.95*wind);q('air8b',.75*wind);q('ride7',this.type==7?.85*Math.pow(u,.7)*(1-.45*dark):0);const st=dark>.8&&V<.4;q('park',st?.42:0,.9);
      if(st&&this.still!=null){if((this.still-=dt)<0){this.still=34+Math.random()*40;this.play('gongs',.55,-.45)}}else this.still=st?9+Math.random()*16:null}
    {const k=this.loop.squeal,on=curve>.02&&Math.abs(v)>1.2,t=this.t;this.out.gain.setTargetAtTime((this.hs?.38:.9-.3*curve)*(this.loud??1),T,this.hs?.05:.4);k.g.gain.setTargetAtTime(on?SQ*curve*Math.min(1,.45+Math.abs(v)/9)*(.82+.30*Math.sin(t*1.7)*Math.sin(t*.61)):0,T,on?.28:.5);k.more.forEach((q,i)=>q.gain.setTargetAtTime(.55*(.55+.65*Math.max(0,Math.sin(t*(1.1+i*.47)+i*2.1))),T,.15))}
    // another trolley going by: its own recording, once each time
    for(const{t,d}of others){const last=this.seen.get(t)??-99;if(d<34&&t.v+Math.abs(v)>3&&this.t-last>24){this.seen.set(t,this.t);this.play('pass'+t.types[0],.55+.35*dark,-.5);if(Math.random()<.45)this.play('dings18',.5,-.4)}}}
}
GreenSound.prototype.motors=Sound.prototype.motors;
