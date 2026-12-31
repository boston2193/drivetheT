// Realism mode: the T as it is on a good day. No jokes, no surprise events (except the car on the C tracks, kept on purpose), much calmer track and trains that behave,
// no driving help of any kind, doors and (on the trains without an automatic voice) the P.A. are yours, and too fast for too long means the emergency brake.
// Off unless switched on; one switch for the Red and the Green Line. js/drive.js does the enforcing (`real`).
import{manual}from'./manual.js';
const KEY='drivet.realism',Q=new URLSearchParams(location.search);
export const real={on:false,film:false/* one of the big moments, picked from the menu, is playing */,tell:[]};
// no jokes and no mishaps right now?
export const strict=()=>real.on&&!real.film;
export const mark=()=>{for(const b of document.querySelectorAll('[data-real]'))b.setAttribute('aria-pressed',real.on);for(const n of document.querySelectorAll('[data-real-note]'))n.hidden=!real.on;for(const b of document.querySelectorAll('[data-manual],[data-doors],[data-derail],#autoBtn,#testBtn'))b.disabled=real.on;document.body.classList.toggle('realism',real.on)};
export const setReal=on=>{real.on=!!on;try{localStorage.setItem(KEY,on?1:0)}catch{}mark();for(const f of real.tell)f(real.on)};
try{real.on=localStorage.getItem(KEY)=='1'}catch{}
if(Q.has('real'))real.on=true;
mark();document.addEventListener('click',e=>{if(e.target.closest?.('[data-real]'))setReal(!real.on)});
// nothing brakes for you: Full manual, or Realism mode, which includes it
export const raw=()=>manual.on||real.on;
// what the game tells you, without its asides: the first sentence, and any other that says what to do
export const plain=t=>{if(!strict()||!t)return t;return t.split(/(?<=[.?!]) /).filter((x,i)=>!i||/\b(press|hold|close|open|slow|brakes?|doors?|button|key|stop|move|back to)\b/i.test(x)).join(' ')};
export const NOTE={on:'Realism mode. No driving help, no automatic doors, and on trains without an automatic voice the P.A. (T) is yours. '+(/orange|index|\/$/.test(location.pathname)?'Too fast for too long and the emergency brake comes on. ':'Nothing slows the train for you. ')+'Too fast over switches or tight curves and you derail',off:'Realism mode is off. The T is itself again'};
