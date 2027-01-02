// Fullscreen, on every line: a button in the pause card and one under Settings, and a key if somebody wants one (js/keys.js). Going from one line to another loads a new page, and the browser
// leaves fullscreen for that; the next click or key brings it back. Not on an iPhone: its browser has no such thing for pages.
const R=document.documentElement,KEY='drivet.full',can=!!(R.requestFullscreen||R.webkitRequestFullscreen)&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true)&&!matchMedia('(display-mode: standalone)').matches;
export const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const want=v=>{try{v?sessionStorage.setItem(KEY,1):sessionStorage.removeItem(KEY)}catch{}};let asked=false;
async function enter(){try{await(R.requestFullscreen?R.requestFullscreen({navigationUI:'hide'}):R.webkitRequestFullscreen());want(true);/* Escape goes on meaning pause; holding it down leaves fullscreen */navigator.keyboard?.lock?.(['Escape']).catch(()=>{})}catch{}}
export const toggleFull=()=>{if(!can)return;if(isFull()){asked=true;want(false);navigator.keyboard?.unlock?.();(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else enter()};
if(can){const B=[],show=()=>{for(const b of B){b.setAttribute('aria-pressed',isFull());if(!b.classList.contains('sw'))b.textContent=isFull()?'Leave fullscreen':'Fullscreen'}};
  for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,()=>{if(!isFull()&&!asked&&document.visibilityState=='visible'&&document.hasFocus())want(false);asked=false;show()});
  const put=()=>{const r=document.querySelector('#pause .row');if(r&&!r.querySelector('.fullb')){const b=document.createElement('button');b.type='button';b.className='fullb';b.onclick=toggleFull;r.append(b);B.push(b)}
    const g=document.querySelector('#setScr .gfx');if(g&&!g.parentElement.querySelector('.fullt')){const d=document.createElement('div');d.className='tick fullt';d.innerHTML='<button type="button" class="sw" aria-pressed="false" aria-label="Fullscreen"></button><div><strong>Fullscreen</strong><small>Just the game, edge to edge. Hold Escape to leave it.</small></div>';const b=d.firstChild;b.onclick=toggleFull;g.after(d);B.push(b)}show();return!!r};
  if(!put()){const o=new MutationObserver(()=>{if(put())o.disconnect()});o.observe(document.body,{childList:true,subtree:true})}
  // it was on before this page loaded: the first click or key turns it on again
  let back=false;try{back=!!sessionStorage.getItem(KEY)}catch{}if(back&&!isFull()){const go=e=>{if(e.code=='Escape')return;for(const t of['pointerup','keydown'])removeEventListener(t,go,true);if(!isFull())enter()};for(const t of['pointerup','keydown'])addEventListener(t,go,true)}}
