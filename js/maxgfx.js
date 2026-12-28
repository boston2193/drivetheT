import{PHONE}from'./phone.js';import{MAXU}from'./shine.js';
// Max graphics: its own switch, off unless somebody turns it on, for strong computers only. If the page dies or crawls while it is on, it is off the next time.
const KEY='redline.max',RUN='redline.maxrun',get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const mine={get:()=>{try{return sessionStorage.getItem(RUN)}catch{return null}},set:v=>{try{v?sessionStorage.setItem(RUN,1):sessionStorage.removeItem(RUN)}catch{}}};
export const max={on:get(KEY)=='1',crashed:false,why:''};
// a page that ends properly takes its mark away. A mark left behind, and gone quiet, means the last one did not end properly
{const t=+get(RUN)||0;if(max.on&&t&&(mine.get()||Date.now()-t>6000)){max.on=false;max.crashed=true;set(KEY,null)}set(RUN,null);mine.set(0)}
const beat=()=>{if(max.on&&!document.hidden){set(RUN,Date.now());mine.set(1)}else if(mine.get()){set(RUN,null);mine.set(0)}};
beat();setInterval(beat,2000);addEventListener('pagehide',()=>{if(mine.get()){set(RUN,null);mine.set(0)}});document.addEventListener('visibilitychange',beat);
MAXU.value=max.on?1:0;const L=[];
export const onMax=f=>L.push(f);
export function setMax(on,why=''){max.on=on;max.why=why;max.crashed=false;set(KEY,on?'1':null);MAXU.value=on?1:0;beat();for(const f of L)f(on,why)}
// raw = seconds the last picture took. Ten seconds at a crawl and it switches itself off
let bad=0,seen=0;export const tired=raw=>{if(!max.on||document.hidden||raw>2)return;seen+=raw;if(seen<12)return;bad=Math.max(0,bad+(raw>.11?raw:-raw*2));if(bad>10){bad=seen=0;setMax(false,'slow')}};
addEventListener('webglcontextlost',()=>{if(max.on)setMax(false,'crash')},true);
// the switch, under the graphics slider
export function maxSwitch(host){const b=document.createElement('button'),n=document.createElement('small');b.type='button';b.id='maxBtn';b.style.cssText='justify-self:start;margin-top:6px';n.id='maxNote';n.setAttribute('role','status');host.append(b,n);let ask=false;
  const show=()=>{b.textContent=ask?'Turn it on anyway':'Max graphics: '+(max.on?'on':'off');b.setAttribute('aria-pressed',max.on);n.textContent=ask?(PHONE?'NOT recommended on a phone. It will get hot, drain the battery and very likely crash. ':'')+'Only a good computer can do this: a recent one with strong graphics. Expect fans. If the game crashes or crawls, this switches itself back off. Press again to turn it on.':
      max.on?'Real reflections, bounced light, the sharpest shadows and the most detailed people. Switches itself off if the game crashes.':max.crashed?'The game stopped while Max graphics was on, so it is off again.':max.why=='slow'?'This was too much for this computer, so Max graphics is off again.':'A big step above Full detail. For good computers only'+(PHONE?', not for phones.':'.')};
  b.onclick=()=>{if(max.on)setMax(false);else if(!ask){ask=true;show()}else{ask=false;setMax(true)}};b.onblur=()=>{if(ask)setTimeout(()=>{ask=false;show()},200)};onMax(show);show()}
