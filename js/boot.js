// Loaded first by every page, as a plain script. Phones drop downloads: this tries again before giving up.
(()=>{
const KEY='drivet.boot',TRIES=3,plain=window.fetch.bind(window),wait=ms=>new Promise(r=>setTimeout(r,ms)),$=i=>document.getElementById(i);
const online=()=>navigator.onLine!==false?wait(0):Promise.race([wait(15000),new Promise(r=>addEventListener('online',r,{once:true}))]);
// one download, whole: a file cut off halfway counts as failed too
const once=async(u,o)=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),20000);let r;try{r=await plain(u,{...o,signal:a.signal})}finally{clearTimeout(t)}
  if(!r.ok)return r;return new Response(await r.arrayBuffer(),{status:r.status,headers:r.headers})};
window.fetch=async(u,o)=>{if(typeof u!='string'||!/^(data|sounds)\//.test(u)||(o?.method??'GET')!='GET')return plain(u,o);
  let r,err;for(let i=0;i<5;i++){if(i){await wait(400*2**i);await online()}err=null;try{r=await once(u,i?{...o,cache:'reload'}:o);if(r.ok)return r}catch(e){err=e}}
  if(err){const e=Error('The connection dropped while loading.');e.net=true;e.file=u;/* everything else arrives but this one file does not: something on the device is stopping it */e.shut=await plain('phone.css',{cache:'reload'}).then(r=>r.ok,()=>false);throw e}return r};
// a page that could not start: load it again by itself a few times, the later times with fresh copies of the code
// (a device can hold half of an older version), then say what is wrong and offer a button
const seen=()=>{try{const q=JSON.parse(sessionStorage.getItem(KEY));return q&&Date.now()-q.t<18e4?q.n:0}catch{return TRIES}},mark=n=>{try{sessionStorage.setItem(KEY,JSON.stringify({n,t:Date.now()}));return true}catch{return false}};
const fresh=()=>Promise.race([wait(15000),Promise.allSettled([...new Set([...performance.getEntriesByType('resource').map(e=>e.name),...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href)])].filter(n=>n.startsWith(location.origin)&&/\.(js|css)(\?|$)/.test(n)).map(n=>plain(n,{cache:'reload'}).then(r=>r.arrayBuffer())))]);
let busy=false;
const say=(text,button)=>{const t=$('loadText');if(t){$('loading')?.classList.add('failed');t.textContent=text;t.style.maxWidth='min(420px,76vw)'}if(!button||!$('loading')||$('bootAgain'))return;const b=document.createElement('button');b.id='bootAgain';b.textContent='Try again';b.style.cssText='justify-self:start;min-height:44px;padding:10px 18px;font:inherit;color:inherit;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:4px;cursor:pointer';
  b.onclick=async()=>{b.disabled=true;b.textContent='Trying again';mark(0);await fresh();location.reload()};const f=document.createElement('a');f.href='https://forms.gle/z5cBBNgNbq1pHCj39';f.target='_blank';f.rel='noopener';f.textContent='Report this issue';f.style.cssText='justify-self:start;display:inline-flex;align-items:center;min-height:44px;color:inherit;text-underline-offset:3px';$('loading').append(b,f)};
window.startFail=async e=>{if(busy||!$('loading')||$('loading').hidden)return;busy=true;if(e)console.error(e);
  const m=String(e?.message??e??'');
  if(/webgl/i.test(m))return say('This browser could not start 3D graphics. Close other tabs, or try Chrome or Safari with graphics acceleration turned on.',true);
  const n=seen();if(n<(e?.shut?0:e?.net?1:TRIES)&&mark(n+1)){say('Signal problem. Trying again');await wait(800*(n+1));await online();if(n)await fresh();return location.reload()}
  say(e?.shut?'Something on this device is blocking part of the game ('+e.file+'). Usually that is an ad blocker: turn it off for this page.':e&&!e.net&&m?'The game could not start: '+m:'The connection keeps dropping, so the game could not finish loading'+(e?.file?' ('+e.file+')':'')+'.',true)};
addEventListener('pagehide',()=>{if($('loading')?.hidden)try{sessionStorage.removeItem(KEY)}catch{}});
// code files that never arrived, or that do not fit together. The analytics script is not ours and does not matter
addEventListener('error',e=>{const s=e.target;if(s?.tagName=='SCRIPT'){if(s.src.startsWith(location.origin))startFail()}else if(/SyntaxError|import/i.test(e.message||''))startFail(e.error||Error(e.message))},true);
})();
/* ?quiet: a silent page, for tests that run while somebody is trying to think. Everything still plays, into nothing */if(/[?&]quiet\b/.test(location.search)){const go=AudioNode.prototype.connect;AudioNode.prototype.connect=function(to,...q){if(to instanceof AudioDestinationNode){const g=this.context.createGain();g.gain.value=0;go.call(g,to);return go.call(this,g)}return go.call(this,to,...q)};Object.defineProperty(HTMLMediaElement.prototype,'volume',{get:()=>0,set(){}});addEventListener('play',e=>e.target.muted=true,true)}
