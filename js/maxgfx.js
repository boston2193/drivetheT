import{PHONE}from'./phone.js';import{MAXU}from'./shine.js';import{ULTRA,UU,install}from'./ultra.js';
// Max graphics: its own switch, off unless somebody turns it on, for strong computers only. If the page dies or crawls while it is on, it is off the next time.
const KEY='redline.max',RUN='redline.maxrun',get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const mine={get:()=>{try{return sessionStorage.getItem(RUN)}catch{return null}},set:v=>{try{v?sessionStorage.setItem(RUN,v):sessionStorage.removeItem(RUN)}catch{}}};
// '1' = Max, '2' = Ultra, the level above it (js/ultra.js): Max and then some, so max.on is true as well
export const max={on:/^[12]$/.test(get(KEY)||''),ultra:get(KEY)=='2'&&!PHONE,crashed:false,why:''};
// While Max runs, the page keeps a mark: who it is, since when, and that it is still alive. A page that ends properly takes it away. A mark left behind is not proof of a crash:
// quitting the browser, a flat battery or closing the lid leave one too. It only counts when this very tab is back within a minute and a half, or when the page died soon after it started.
{let m=null;try{m=JSON.parse(get(RUN))}catch{}const back=performance.getEntriesByType?.('navigation')[0]?.type=='back_forward'/* a copied or restored tab */,ago=Date.now()-(m?.t||0);
  if(max.on&&m?.id&&!back&&(mine.get()==m.id&&ago<9e4||mine.get()!=m.id&&ago>6e3&&ago<6e5&&m.t-m.t0<45e3)){max.crashed=max.ultra?'ultra':true;max.on=max.ultra;max.ultra=false;set(KEY,max.on?'1':null)}if(!(m?.id&&ago<6e3&&mine.get()!=m.id))set(RUN,null);mine.set(0)}
const ID=Math.random().toString(36).slice(2),T0=Date.now();
const beat=()=>{if(max.on&&!document.hidden){set(RUN,JSON.stringify({id:ID,t0:T0,t:Date.now()}));mine.set(ID)}else if(mine.get()){set(RUN,null);mine.set(0)}};
let shown=0;/* when the page last came into view: a computer that just woke up is slow for a moment */
beat();setInterval(beat,2000);addEventListener('pagehide',()=>{if(mine.get()){set(RUN,null);mine.set(0)}});document.addEventListener('visibilitychange',()=>{shown=performance.now();beat()});addEventListener('focus',()=>shown=performance.now());
MAXU.value=max.on?1:0;const ult=()=>{ULTRA.on=max.ultra;UU.x=max.ultra?1:0};ult();if(max.ultra)install();const L=[];
// Ultra needs a page that started with it. True if this one has to be opened again
export const fresh=()=>max.ultra&&!ULTRA.boot;
export const onMax=f=>L.push(f);
// on: true, false or 'ultra'. Ultra that was too much steps down to Max, and Max to what the slider says
export function setMax(on,why=''){max.ultra=on=='ultra'&&!PHONE;max.on=on=!!on;max.why=why;max.crashed=false;set(KEY,max.ultra?'2':on?'1':null);MAXU.value=on?1:0;ult();beat();for(const f of L)f(on,why)}
const down=why=>{const u=max.ultra;setMax(u,u?'u'+why:why)};
// raw = seconds the last picture took. Under seven pictures a second for a good half minute and it switches itself off. A window you are not looking at is slowed down by the browser itself, and single hiccups are normal: neither counts
let bad=0,seen=0;export const tired=raw=>{if(!max.on||document.hidden||!document.hasFocus()||raw>.8||performance.now()-shown<1e4)return;seen+=raw;if(seen<15)return;bad=Math.max(0,bad+(raw>.145?raw:-raw*2));if(bad>30){bad=seen=0;down('slow')}};
// the graphics gave up. In a page nobody is looking at, or one that has just come back, that is the browser saving memory, not Max
addEventListener('webglcontextlost',e=>{if(max.on&&e.target?.id=='c'&&!document.hidden&&performance.now()-shown>1e4)down('crash')},true);
// the switch, under the graphics slider
export function maxSwitch(host){const b=document.createElement('button'),n=document.createElement('small');b.type='button';b.id='maxBtn';b.style.cssText='justify-self:start;margin-top:6px';n.id='maxNote';n.setAttribute('role','status');host.append(b,n);let ask=false;
  const show=()=>{b.textContent=ask?'Turn it on anyway':'Max graphics: '+(max.on?'on':'off');b.setAttribute('aria-pressed',max.on);n.textContent=ask?(PHONE?'NOT recommended on a phone. It will get hot, drain the battery and very likely crash. ':'')+'Only a good computer can do this: a recent one with strong graphics. Expect fans. If the game crashes or crawls, this switches itself back off. Press again to turn it on.':
      max.on?'Real reflections, bounced light, the sharpest shadows and the most detailed people. Switches itself off if the game crashes or crawls for half a minute.':max.crashed?'The game stopped while Max graphics was on, so it is off again.':max.why=='slow'?'This was too much for this computer, so Max graphics is off again.':'A big step above Full detail. For good computers only'+(PHONE?', not for phones.':'.')};
  b.onclick=()=>{if(max.on)setMax(false);else if(!ask){ask=true;show()}else{ask=false;setMax(true)}};b.onblur=()=>{if(ask)setTimeout(()=>{ask=false;show()},200)};onMax(show);show()}
