// The station announcements: real ones, from the user's own rides (cut by tools/cutann.js). Red: an operator between Central and Park who enjoys the work.
// Green: the automatic voice, heard from a seat. A station with a clip plays it by itself; at every other station the P.A. button gives the chime and nothing more (the user, 28 Dec).
// key: [start, length] in the file. X = leaving for X, or standing at X on the Green Line · XNear = rolling in
import{dec}from './phone.js';
// WORDS = where the operator starts talking, after the 1800's own chime. That recording is from an 1800, so the 1500s and 1700s ring their own chime first and join here (the user, 28 Dec)
export const WORDS={Kendall:1.25,Charles:1.28,CharlesNear:1.28,Park:1.22,ParkNear:1.1},CHIME=1.95;
// Taken off the Red Line for now: that was the Red Comet operator, not the 1800s' own automatic voice (the user, 28 Dec). Every Red station gets only the P.A. ding until
// the automatic ones are recorded; to bring the operator back, say RED=COMET below and put sounds/annred.m4a online
export const COMET={file:'annred',Kendall:[0,9.8],Charles:[10,6.25],CharlesNear:[16.45,5.9],Park:[22.55,22.8],ParkNear:[45.55,18.65]};
export const RED={};
export const GREEN={file:'anngreen',ArlingtonNear:[0,5.2],CopleyNear:[5.4,8.55],Hynes:[14.15,2.7],KenmoreNear:[17.05,5.05],Kenmore:[32.75,1.9],MaryNear:[34.85,3.7],Mary:[38.75,5.85],PaulNear:[44.8,4.7],CoolidgeNear:[49.7,6.6],Coolidge:[56.5,6],SummitNear:[62.7,3.65],Summit:[66.55,6.4]};
export const keyOf=(L,name)=>['Kendall','Charles','Park','Arlington','Copley','Hynes','Kenmore','Mary','Paul','Coolidge','Summit'].find(k=>name.includes(k)&&(L[k]||L[k+'Near']));
export function voice(c,out,L,vol=1){let B=null,cur=null;if(L.file)fetch(`sounds/${L.file}.m4a`).then(r=>r.arrayBuffer()).then(b=>dec(c,b,24000)).then(b=>B=b).catch(()=>{});
  const stop=(k=.12)=>{if(cur){cur.g.gain.setTargetAtTime(0,c.currentTime,k);cur.s.stop(c.currentTime+k*6);cur=null}};
  return{has:k=>!!(k&&B&&L[k]),stop,get on(){return cur&&c.currentTime<cur.end},say(k,loud=1,skip=0,wait=0){if(!k||!B||!L[k])return false;stop();const[a0,l0]=L[k],a=a0+skip,l=l0-skip,s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.02+wait;s.buffer=B;if(skip){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*loud,t+.05)}else g.gain.value=vol*loud;s.connect(g).connect(out);s.start(t,a,l);cur={s,g,end:t+l,k};return true}}}
