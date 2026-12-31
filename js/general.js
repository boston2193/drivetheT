// The reminders that belong to no stop: priority seats, watch your step, no smoking, your belongings. They come up at random, anywhere on the way, on every line (the user, 30 Dec).
// The voice is the Blue Line's newer set (tools/cutblue.swift). Behind the old microphones it is the operator who says something of the kind.
import{voice}from'./annc.js';
const R=Math.random,CUT={file:'general',law:[0,5.7],step:[5.85,2.6],smoke:[8.6,1.98],things:[10.73,2.03]};
export const SAID={law:'Federal law requires priority seats be available for seniors and persons with disabilities.',step:'Please watch your step while exiting the train.',smoke:'No smoking, please.',things:'Don’t forget your belongings.'};
const HUH=['The operator says something about belongings. Or bees.','An announcement. It was important, by the sound of it.','The operator reminds you not to do something.'];
// o: snd · out = where the voice goes · ding() · lead = when the words may start after it · busy() · ann(text) · mumble(): given where an operator talks · own(key): given where the train has the clips itself
export function reminders(o){let wait=70+R()*110,last='',V=null,used=0;
  const tick=(dt,free)=>{if(!o.snd.c)return;wait-=dt;if(!V&&wait<45&&!o.own)V=voice(o.snd.c,o.out(),CUT,o.vol||1);if(wait>0||!free)return;if(o.busy()){wait=9;return}wait=170+R()*220;const op=o.mumble?.();
    if(op){op();o.ann(HUH[used++%HUH.length]);return}
    const L=Object.keys(SAID).filter(k=>k!=last&&(o.own||V?.has(k)));if(!L.length){wait=20;return}const k=last=L[Math.floor(R()*L.length)];if(o.own)o.own(k);else{o.ding();V.say(k,1,0,o.lead?.()??1.7)}o.ann(SAID[k]);tick.said=k};
  tick.now=()=>wait=0;tick.busy=()=>!!V?.busy();tick.stop=()=>V?.stop();return tick}
