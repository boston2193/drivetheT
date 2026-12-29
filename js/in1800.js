// The 1800s from the inside, from the user's own ride between Andrew and Broadway (tools/cutin18.py): their doors, which slam shut and then rattle, and what a car sounds like standing and running. Riders talk all through the ride, so the hum is rebuilt from its own colours without them (user, 29 Dec).
import{dec}from'./phone.js';
const CUT={shut:[0,1.23],open:[1.38,.96],stand:[2.59,2.972],run0:[5.912,5.944],run1:[12.206,5.944],run2:[18.501,5.944],run3:[24.795,5.944]},RUN=['run0','run1','run2','run3'];
export const TRAVEL={1800:[.7,1.1]};// seconds the doors take to close and to open; every other fleet 1.9
const BANG=.28;// the slam in the recording: it falls together with the leaves meeting
export function inside18(c,bus){let B=null;const L={};
  fetch('sounds/in1800.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{B=b;for(const k of['stand','run']){L[k]=c.createGain();L[k].gain.value=0;L[k].connect(bus)}lay('stand',2.4)}).catch(()=>{});
  // one piece of hum, going round, that comes up and fades away again
  const lay=(k,up)=>{const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT[k];s.buffer=B;s.loop=true;s.loopStart=a;s.loopEnd=a+l;g.gain.value=0;g.gain.setTargetAtTime(1,c.currentTime,up/3);s.connect(g).connect(L[k=='stand'?k:'run']);s.start(0,a+Math.random()*l);return{k,s,g}};
  // running: never the same piece twice in a row, each for its own while, a little higher or lower, louder or softer, so nothing comes round again
  let now=null,next=0;const vary=t=>{if(t<next)return;const up=1.6+Math.random()*2,k=RUN.filter(q=>q!=now?.k)[Math.floor(Math.random()*3)];if(now){now.g.gain.setTargetAtTime(0,t,up/3);now.s.stop(t+up*2.4)}now=lay(k,up);now.s.playbackRate.value=.94+Math.random()*.13;now.g.gain.cancelScheduledValues(t);now.g.gain.setTargetAtTime(.8+Math.random()*.4,t,up/3);next=t+up+2.5+Math.random()*5};
  return{get ready(){return!!B},
    door(k,wait=0,g=.8){if(!B)return false;const s=c.createBufferSource(),q=c.createGain();s.buffer=B;q.gain.value=g;s.connect(q).connect(bus);s.start(c.currentTime+wait+(k=='shut'?TRAVEL[1800][0]-BANG:0),...CUT[k]);return true},
    // how loud: on = it is an 1800 at all, and how near you are to it
    tick(t,v,inside,on){if(!B)return;if(on)vary(t);const m=Math.min(1,v/9),a=on*(inside?1:.22);L.stand.gain.setTargetAtTime(.75*a*(1-.6*m),t,.3);L.run.gain.setTargetAtTime(.62*a*m,t,.3)}}}
