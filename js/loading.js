// The loading screen: one remark at a time with its sketch, big, about three seconds each and fading into the next, and the bar right under the words.
// It never makes loading any longer. The fades are plain CSS animations set up ahead of time, so they keep going while the page is too busy building Boston to run any code.
import{JOKES}from'./jokes.js';import{sketch,LATEST}from'./sketches.js';
const css=`#loading{--lw:min(800px,88vw,calc((100vh - 226px)*1.6));--lw:min(800px,88vw,calc((100dvh - 226px)*1.6));--tx:2.6em;gap:14px;place-content:center;justify-items:center;grid-template-columns:100%;font-size:clamp(17px,2.2vw,24px)}@media(max-width:600px){#loading{--tx:3.9em}}
#loadArt{position:relative;width:var(--lw);height:calc(var(--lw)*.625 + 14px + var(--tx))}#loadArt>div{position:absolute;inset:0;width:auto;height:auto;background:#0c0d0f;opacity:0;animation:fadeUp .5s ease-out forwards;will-change:opacity}#loadArt img{display:block;width:100%;height:auto;aspect-ratio:8/5;border-radius:12px;background:#e4dfd2}
#loadArt p{margin:14px 0 0;height:var(--tx);display:grid;align-content:center;font-weight:600;line-height:1.3;text-align:center;text-wrap:balance}#loading>#loadText{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#loading>.loadStrip{width:var(--lw);height:7px;border-radius:4px;overflow:hidden}#loadBar{transition:transform .35s}
/* something went wrong: the message, nothing else */#loading.failed>:is(#loadArt,.loadStrip,.loadDots){display:none}#loading.failed>#loadText{position:static;width:auto;height:auto;clip-path:none;text-align:center;line-height:1.4}#loading.failed>button{justify-self:center!important}
#loading>.loadDots{width:auto;height:auto;background:none;font-size:clamp(15px,1.8vw,19px);line-height:1.2;color:#b9bbc0;margin-top:-2px}.loadDots i{font-style:normal;opacity:0;animation:dotUp 1.8s linear infinite;will-change:opacity}.loadDots i:nth-child(2){animation-name:dotUp2}.loadDots i:nth-child(3){animation-name:dotUp3}
@keyframes dotUp{0%,14%{opacity:0}22%,88%{opacity:1}96%,to{opacity:0}}@keyframes dotUp2{0%,36%{opacity:0}44%,88%{opacity:1}96%,to{opacity:0}}@keyframes dotUp3{0%,58%{opacity:0}66%,88%{opacity:1}96%,to{opacity:0}}@media(prefers-reduced-motion:reduce){.loadDots i{animation:none;opacity:1}}
@keyframes fadeUp{to{opacity:1}}@media(prefers-reduced-motion:reduce){#loadArt>div{animation-duration:.01s}}`;
const AHEAD=4,mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function remarks(page){const $=i=>document.getElementById(i),box=$('loading'),text=$('loadText'),bar=$('loadBar'),KEY='drivet.load.'+page,t0=performance.now();
  // how long this page took last time says how many will fit
  let was=5e3;try{was=+localStorage.getItem(KEY)||was}catch{}
  let all=mix(JOKES.map(j=>[].concat(j)));const drawn=all.filter(s=>s.every(sketch));if(drawn.length)all=drawn;
  // the new ones first, then what you have not seen yet, then what you saw longest ago
  let seen=[];try{seen=JSON.parse(localStorage.getItem('drivet.seen'))||[]}catch{}if(!Array.isArray(seen))seen=[];
  const rank=new Map(all.map(s=>{const u=sketch(s[0]),i=seen.indexOf(u);return[s,i<0?LATEST.has(u)?-2:-1:i]}));all.sort((a,b)=>rank.get(a)-rank.get(b));
  const saw=s=>{const u=sketch(s);if(!u)return;seen=seen.filter(q=>q!=u);seen.push(u);try{localStorage.setItem('drivet.seen',JSON.stringify(seen))}catch{}};
  // remarks that belong together only go first, back to back, where all of them are sure to be seen
  const first=all.findIndex(s=>s.length*3e3-1500<was),set=all[first<0?0:first],line=[...set,...all.filter(s=>s!=set&&s.length<2).map(s=>s[0])];
  document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
  const art=document.createElement('section');art.id='loadArt';art.setAttribute('aria-hidden','true');text.before(art);
  bar.parentNode.className='loadStrip';
  // under the bar: Loading, with the three dots coming and going
  const dots=document.createElement('div');dots.className='loadDots';dots.setAttribute('aria-hidden','true');dots.innerHTML='Loading<i>.</i><i>.</i><i>.</i>';bar.parentNode.after(dots);
  for(const s of line.slice(0,6)){const u=sketch(s);if(u)new Image().src=u}/* fetched early, before the heavy work */
  const slides=[];let at=0,on={};/* at: when the next one fades in */
  const turn=()=>{const now=performance.now();if(box.classList.contains('failed'))return;if(box.hidden){if(id){clearInterval(id);id=0;art.remove();dots.remove();try{localStorage.setItem(KEY,Math.round(now-t0))}catch{}}return}
    while(line.length&&slides.filter(s=>s.t>now).length<AHEAD){const s=line.shift(),e=document.createElement('div');at=Math.max(at,now);const pic=sketch(s);e.innerHTML=(pic?`<img src="${pic}" width="1280" height="800" alt="">`:'')+'<p></p>';e.lastChild.textContent=s;e.style.animationDelay=Math.round(at-now)+'ms';art.append(e);slides.push({s,e,t:at});at+=2900+Math.random()*400}
    let i=slides.length-1;while(i>0&&slides[i].t>now)i--;const cur=slides[i];if(cur&&cur!=on){on=cur;saw(cur.s);text.textContent=cur.s}
    /* the ones already covered over */for(;i>1;i--)slides.shift().e.remove()};
  let id=setInterval(turn,150);turn();return()=>turn()}
