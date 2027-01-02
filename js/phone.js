import{nap,brew,teach}from'./rest.js';import{letters}from'./keys.js';import * as T from 'three';
// Phones and tablets. The game runs whole on them; it just has to fit. Safari on an iPhone closes a page that holds about a gigabyte,
// and freezes while a surface is being prepared, so on a phone: shapes are stored in fewer bytes, pictures at half size, the main copy of
// both is let go once the graphics chip has its own, and the surfaces are prepared in the background with the loading screen still moving.
// (an iPad with a trackpad says it is a Mac with a mouse; no Mac has a touch screen)
export const PHONE=new URLSearchParams(location.search).has('phone')||!matchMedia('(hover:hover) and (pointer:fine)').matches||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
const Half=typeof Float16Array!='undefined'?Float16Array:Float32Array/* Safari before 18.2 */,by=x=>Math.max(-127,Math.min(127,Math.round(x*127)));
const gone=function(){this.array=null};
// one shape in fewer bytes. keep: rays are cast at it, so its corners stay readable
export function pack(g,keep){keep||=g.userData.keep;
  const A=g.attributes,P=A.position;if(!P||g.userData.packed||g.isInstancedBufferGeometry)return;for(const k in A)if(A[k].isInstancedBufferAttribute||A[k].isInstancedInterleavedBuffer||A[k].usage&&A[k].usage!=T.StaticDrawUsage||!A[k].isInterleavedBufferAttribute&&A[k].updateRanges?.length)return;
  g.userData.packed=true;if(!g.boundingSphere)g.computeBoundingSphere();const n=P.count,flo=k=>A[k]&&!A[k].normalized&&(A[k].isInterleavedBufferAttribute?A[k].data.array:A[k].array)instanceof Float32Array;
  const put=(list,make,conv,norm)=>{const L=list.filter(([k,c])=>flo(k)&&A[k].itemSize==c);if(!L.length)return;const w=L.length*4,a=new make(n*w);L.forEach(([k,c],j)=>{const q=A[k];for(let i=0;i<n;i++)for(let e=0;e<c;e++)a[i*w+j*4+e]=conv(q.getComponent(i,e))});const b=new T.InterleavedBuffer(a,w);b.onUpload(gone);L.forEach(([k,c],j)=>g.setAttribute(k,new T.InterleavedBufferAttribute(b,c,j*4,norm)))};
  // colours and lamp light as half numbers, directions as single bytes
  put([['color',3],['aL',3]],Half,x=>x,false);put([['normal',3],['aD',4]],Int8Array,by,true);
  for(const k in A){const q=A[k];if(q.isInterleavedBufferAttribute&&q.data.stride>8){const a=new Float32Array(n*q.itemSize);for(let i=0;i<n;i++)for(let e=0;e<q.itemSize;e++)a[i*q.itemSize+e]=q.getComponent(i,e);g.setAttribute(k,new T.BufferAttribute(a,q.itemSize))}}
  if(g.index?.array instanceof Uint32Array&&n<65535)g.setIndex(new T.BufferAttribute(new Uint16Array(g.index.array),1));
  for(const k of['position','uv','aG'])if(A[k]&&!A[k].isInterleavedBufferAttribute&&!(keep&&k!='aG'))A[k].onUpload(gone);if(g.index&&!keep)g.index.onUpload(gone)}
// one picture at half size. Pictures that are redrawn during the ride (gauges, countdown signs) say so with userData.live
const small=new Map();
function shrink(t){const c=t.image;if(!t.isCanvasTexture||t.userData.live||t.userData.small||!c?.getContext||c.width*c.height<4e4)return;t.userData.small=1;let s=small.get(c);
  if(!s){s=document.createElement('canvas');s.width=Math.max(1,c.width>>1);s.height=Math.max(1,c.height>>1);const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,s.width,s.height);small.set(c,s)}
  t.image=s;t.anisotropy=Math.min(t.anisotropy,4);t.needsUpdate=true}
// the screen stays on while the game is open: an iPad that locks itself throws the graphics away
if(PHONE&&navigator.wakeLock){let held=null;const go=()=>{if(document.visibilityState=='visible'&&!(held&&!held.released))navigator.wakeLock.request('screen').then(l=>held=l,()=>{})};addEventListener('pointerdown',go);document.addEventListener('visibilitychange',go)}
export function lean(root,{keep=false,pics=true}={}){if(!PHONE)return root;root.traverse(o=>{if(!o.isMesh)return;if(!o.isInstancedMesh)pack(o.geometry,keep);if(pics)for(const m of[].concat(o.material||[]))if(m)for(const k in m)if(m[k]?.isTexture)shrink(m[k])});return root}
// cabs: their gauges are redrawn all the time and fingers are matched against their buttons
export function live(root){if(PHONE)root.traverse(o=>{if(o.geometry)o.geometry.userData.keep=true;for(const m of[].concat(o.material||[]))if(m)for(const k in m)if(m[k]?.isTexture)m[k].userData.live=true});return root}
// the big originals can go once every texture that used them has its small copy
export const letGo=()=>{for(const c of small.keys())c.width=c.height=0;small.clear()};
// prepare every surface without freezing the page. `look` sets the scene up the way it will be drawn, one call for each different set of lights
export async function ready(R,scene,cam,target,looks,sun/* the light that stops throwing shadows under ground */){R.debug.checkShaderErrors=new URLSearchParams(location.search).has('dev');
  if(!PHONE){const at=on=>()=>{const was=sun.castShadow;sun.castShadow=on;return()=>sun.castShadow=was};const L=sun?.castShadow?[at(true),at(false)]:looks,n=await brew(R,scene,cam,target,L);teach(o=>brew(R,scene,cam,target,L,4e3,o,1));return n}const tell=()=>{};
  for(const look of looks){look();R.setRenderTarget(target);R.compile(scene,cam);R.setRenderTarget(null);await settled(R);tell()}}
// wait until the chip has every surface ready. Safari on an iPad sometimes never says so for a few of them: once nothing has moved for a while, go on without waiting for those
async function settled(R){const t0=performance.now();let was=1e9,since=t0;for(;;){const L=(R.info.programs||[]).filter(p=>!p.isReady()),t=performance.now();if(!L.length)return;if(L.length<was){was=L.length;since=t}if(t-since>2500||t-t0>45e3){window.slowOnes=[L.length,R.info.programs.length,Math.round(t-t0),[...new Set(L.map(p=>p.name))].join()];return}await new Promise(r=>setTimeout(r,40))}}
export const breathe=()=>PHONE?new Promise(r=>{requestAnimationFrame(()=>setTimeout(r));setTimeout(r,120)}):nap();
// sound: decoded at a lower rate, which is a third to a half of the memory
export function dec(c,b,rate=32000){if(PHONE)try{return new OfflineAudioContext(1,1,rate).decodeAudioData(b)}catch{}return c.decodeAudioData(b)}
// play even when the ringer switch is off, like a video does
export const loud=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}};
// Safari takes the graphics away from a page that has been in the background too long, or that holds too much. Start again at the last stop instead of showing a black screen,
// and if it was not in the background, offer lighter graphics first (js/lighter.js)
/* and from js/lighter.js, when Ultra graphics needs a page of its own */const where=async()=>{const u=new URL(location.href),q=u.searchParams;try{const[{place},w]=await Promise.all([import('./marks.js'),import('./weather.js')]),o=place();if(o){for(const k in o)if(o[k]!=null)q.set(k,o[k]);const t=document.querySelector('[data-time][aria-pressed=true]')?.dataset.time;if(t)q.set('time',t);w.put(q,w.picked());q.set('go',1)}}catch{}return u};export const resume=async()=>{gone_=true;try{sessionStorage.removeItem('drivet.ride')}catch{}location.href=await where()};
// a note of where you are, for a page that is thrown away whole (js/boot.js reads it)
let gone_=false;{const K='drivet.ride',off=()=>{gone_=true;try{sessionStorage.removeItem(K)}catch{}};addEventListener('pagehide',off);addEventListener('pageshow',()=>{gone_=false});setInterval(async()=>{if(gone_||document.hidden&&!PHONE)return;try{const{riding}=await import('./marks.js');if(!riding()){sessionStorage.removeItem(K);return}const u=await where();if(!gone_&&u.searchParams.has('go'))sessionStorage.setItem(K,JSON.stringify({t:Date.now(),u:u.pathname+u.search,less:PHONE}))}catch{}},4e3);
}
let back_=0;document.addEventListener('visibilitychange',()=>{back_=performance.now()});
export function guard(canvas){canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(document.getElementById('asleep')||document.getElementById('heavy'))return;const d=document.createElement('section');d.id='asleep';d.className='card';d.style.zIndex=9;for(const q of document.querySelectorAll('.card'))q.hidden=true;const slept=document.hidden||performance.now()-back_<4e3&&back_;if(!slept){import('./lighter.js').then(m=>m.heavy({dead:true,go:resume}));return}d.innerHTML=`<h2>This train has been taken out of service</h2><p>Your device put the game to sleep while you were away. Start it again and you are back at the last stop.</p><div class="row"><button class="go big">Start it again</button></div>`;d.querySelector('button').onclick=e=>{e.target.disabled=true;resume()};document.body.append(d)});
  if(!PHONE)return;for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault(),{passive:false})}

// Power and Brake keep going while they are held, one step at a time, like the W and S keys
if(PHONE){let t=0,b=null,n=0;const stop=()=>{clearInterval(t);b=null},of=e=>e.target.closest?.('[data-act=up],[data-act=down]');
  document.addEventListener('pointerdown',e=>{const q=of(e);if(!q)return;stop();b=q;n=0;let k=0;t=setInterval(()=>{if(++k>2&&b){n++;b.dispatchEvent(new CustomEvent('click',{bubbles:true}))}},150)});
  for(const v of['pointerup','pointercancel'])document.addEventListener(v,stop);addEventListener('blur',stop);
  document.addEventListener('click',e=>{if(e.isTrusted&&n&&of(e)){n=0;e.stopPropagation();e.preventDefault()}},true)}
export const words=t=>PHONE&&typeof t=='string'?t.replace(/hold W\b/g,'hold Power').replace(/Hold W\b/g,'Hold Power').replace('C changes the view, P pauses','Camera changes the view, Pause pauses').replace('Press P and','Press Pause and').replace('Press H to','Press Horn to').replace('Hold the sander: X, or the SAND button','Hold for sand').replace(/Turn on the def(?:ogg|rost)er \(F\)/,'Press Defrost'):letters(t);
// the thin row of buttons keeps the ones you need; More shows the others and the weather until you pick one
if(PHONE){const row=document.getElementById('btns'),B=document.body.classList;if(row){const m=document.createElement('button');m.type='button';m.textContent='More';m.setAttribute('aria-expanded','false');row.append(m);
    const set=on=>{B.toggle('more',on);m.textContent=on?'Less':'More';m.setAttribute('aria-expanded',on)};m.addEventListener('click',()=>set(!B.contains('more')));
    document.addEventListener('click',e=>{if(e.target!=m&&B.contains('more')&&e.target.closest?.('#btns,#sky'))set(false)});document.getElementById('c')?.addEventListener('pointerdown',()=>set(false))}
  const t=document.createElement('div');t.id='turn';t.setAttribute('role','status');t.innerHTML='<b>Turn your phone upright</b>Only the Type 8s run sideways.';document.body.append(t);
  // the train waits while the phone is on its side
  matchMedia('(orientation:landscape) and (max-height:520px)').addEventListener('change',e=>{const h=document.getElementById('hud');if(e.matches&&h&&!h.hidden&&document.getElementById('pause')?.hidden)document.querySelector('[data-act=pause]')?.click()})}
// sand and defrost get a row of their own, but only while the weather makes them useful. They press the X and F keys
let S=null,F=null,A=null,was='';
if(PHONE){const row=document.getElementById('btns');if(row){const box=document.createElement('div');box.id='wx';row.prepend(box);const mk=(t,l)=>{const b=document.createElement('button');b.type='button';b.className='wx';b.textContent=t;b.setAttribute('aria-label',l);b.hidden=true;box.prepend(b);return b},key=(c,n)=>dispatchEvent(new KeyboardEvent(n,{code:c}));
  A=mk('ACK: silence the alarm','Acknowledge the overspeed alarm');A.classList.add('hot');A.addEventListener('click',()=>key('KeyK','keydown'));F=mk('Defrost','Defroster on or off');S=mk('Hold for sand','Sander: hold it down');F.addEventListener('click',()=>key('KeyF','keydown'));
  const off=()=>key('KeyX','keyup');S.addEventListener('pointerdown',e=>{try{S.setPointerCapture(e.pointerId)}catch{}key('KeyX','keydown')});for(const n of['pointerup','pointercancel','lostpointercapture'])S.addEventListener(n,off)}}
// the ACK button, there only while the overspeed alarm sounds
let wet_=false,ackOn=false;export function ackBtn(on){on=!!on;if(!A||on==ackOn)return;ackOn=on;A.hidden=!on;document.body.classList.toggle('wx',wet_||on)}
export function weather(wet,cold,sand,fan,slip){if(!S)return;const k=[wet,cold,sand,fan,slip].map(x=>x?1:0).join('');if(k==was)return;was=k;S.hidden=!wet;F.hidden=!cold;S.setAttribute('aria-pressed',!!sand);F.setAttribute('aria-pressed',!!fan);S.classList.toggle('hot',!!slip&&!sand);wet_=!!(wet||cold);document.body.classList.toggle('wx',wet_||ackOn)}
// upright, the picture is tall and narrow: stand back a little so the track, the windshield and the desk all fit
export function wide(cam){if(!PHONE)return cam;const up=cam.updateProjectionMatrix;cam.updateProjectionMatrix=function(){const f=this.fov;if(this.aspect<.8)this.fov=Math.min(98,2*Math.atan(1.3*Math.tan(f*Math.PI/360))*180/Math.PI);up.call(this);this.fov=f};cam.updateProjectionMatrix();return cam}
