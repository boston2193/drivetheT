// The 1800s from the inside, from the user's own ride between Andrew and Broadway (tools/cutin18.py): their doors, which slam shut and then rattle, and what a car sounds like standing and running.
import{dec}from'./phone.js';
const CUT={shut:[0,1.23],open:[1.38,.96],stand:[2.59,3.9],run:[6.84,11.6]};
export const TRAVEL={1800:[.7,1.1]};// seconds the doors take to close and to open; every other fleet 1.9
const BANG=.28;// the slam in the recording: it falls together with the leaves meeting
export function inside18(c,bus){let B=null;const L={};
  fetch('sounds/in1800.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b)).then(b=>{B=b;for(const k of['stand','run']){const s=c.createBufferSource(),g=L[k]=c.createGain();s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=[CUT[k][0],CUT[k][0]+CUT[k][1]];g.gain.value=0;s.connect(g).connect(bus);s.start(0,CUT[k][0])}}).catch(()=>{});
  return{get ready(){return!!B},
    door(k,wait=0,g=.8){if(!B)return false;const s=c.createBufferSource(),q=c.createGain();s.buffer=B;q.gain.value=g;s.connect(q).connect(bus);s.start(c.currentTime+wait+(k=='shut'?TRAVEL[1800][0]-BANG:0),...CUT[k]);return true},
    // how loud: on = it is an 1800 at all, and how near you are to it
    tick(t,v,inside,on){if(!B)return;const m=Math.min(1,v/9),a=on*(inside?1:.22);L.stand.gain.setTargetAtTime(.42*a*(1-.6*m),t,.3);L.run.gain.setTargetAtTime(.62*a*m,t,.3)}}}
