// The door chimes of the old trains. No two of these cars sound alike, so no stop has to: every closing takes the next one out of a shuffled bag.
// All of them come from the user's own recording (29 Dec), let through only at the notes they are made of (tools/cutchimes.py). r = 1500s and 1700s, o = the Orange Line's 1200s.
// The rest of a closing, air and slamming leaves, stays the recording it always was; its own chime is taken out with narrow filters (OUT) when another one plays.
import{dec}from'./phone.js';
const CUT={r0:[0,2.28],r1:[2.38,1.55],r2:[4.03,1.98],r3:[6.11,1.99],r4:[8.2,2.27],r5:[10.57,1.71],r6:[12.38,2.32],r7:[14.8,2.19],r8:[17.09,1.9],r9:[19.09,2.11],r10:[21.3,2.15],r11:[23.55,2.35],r12:[26,1.83],r13:[27.93,2.51],r14:[30.54,2.05],r15:[32.69,2.14],o0:[34.93,2.22],o1:[37.25,2.35],o2:[39.7,2.24],o3:[42.04,2.78],o4:[44.919,2.01]};
export const OUT={r:[766,1531,2292,3819],o:[506,1522,1569,1865,2535,2617,3548]};
export function chimes(c,bus){let B=null,last=null;const bag={r:[],o:[]};fetch('sounds/chimes.m4a').then(r=>r.arrayBuffer()).then(b=>dec(c,b,24000)).then(b=>B=b).catch(()=>{});
  const play=(k,vol,t)=>{const s=c.createBufferSource(),g=c.createGain(),[a,l]=CUT[k];s.buffer=B;g.gain.value=vol;s.connect(g).connect(bus);s.start(t,a,l);last=k};
  return{log:[],get ready(){return!!B},/* the next one of its kind; false = this time the recording keeps its own */next(kind,vol=.3,t=c.currentTime){if(!B)return false;const b=bag[kind];if(!b.length){b.push('own',...Object.keys(CUT).filter(k=>k[0]==kind));for(let i=b.length;i-->1;){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b[b.length-1]==last)b.unshift(b.pop())}const k=b.pop();this.log.push(k);if(k=='own'){last=k;return false}play(k,vol,t);return true},
    /* the chime button: the one this car has just used, or a first one */again(kind,vol=.3){if(!B)return false;if(!last||last=='own'||last[0]!=kind)return this.next(kind,vol);play(last,vol,c.currentTime);return true}}}
// a closing without its own chime: the filters stand in the way for as long as it would ring
export function hush(c,src,kind,rate=1){let q=src;for(const f of OUT[kind]){const n=c.createBiquadFilter();n.type='notch';n.frequency.value=f*rate;n.Q.value=14;q.connect(n);q=n}return q}
