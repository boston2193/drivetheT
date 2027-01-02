// Marker numbers: where the front of your train is on the map, so that anyone can say exactly where something looks wrong ("concrete barrier across the track at GL-C 177.5").
// One number is 10 metres and the decimal is a metre. The same place has the same number in both directions. The Green Line counts from 5000 m before its zero, so that nothing is negative:
// back to track metres: Red and Orange s = number * 10, Green s = number * 10 - 5000.
const KEY='drivet.marks',$=i=>document.getElementById(i);
export const marks={on:false};try{marks.on=localStorage.getItem(KEY)==1}catch{}
export const mark=()=>{for(const b of document.querySelectorAll('[data-marks]'))b.setAttribute('aria-pressed',marks.on)};
export const setMarks=on=>{marks.on=on;try{localStorage.setItem(KEY,on?1:0)}catch{}mark();tick()};
let from=null,box=null,num=null,was='';
const SHORT={northbound:'NB',southbound:'SB',inbound:'IB',outbound:'OB'};
/* the Green Line's branches say so, or its B and the Blue Line would share their numbers (the user, 1 Jan 2027) */const NAME={BL:'BL',R:'R',O:'O'},at=()=>`${NAME[from.line]||'GL-'+from.line} ${((from.s()+(from.zero||0))/10).toFixed(1)} ${SHORT[from.way]||''}`;
// the same words for js/flag.js, whether or not the number is on the screen
export const where=()=>from?{spot:at(),train:from.train?.()||''}:{spot:'Main menu',train:''};
// what the address needs to start again at the last stop (js/phone.js)
export const place=()=>from?.again?.()||null,riding=()=>!!(from?.D&&from.live?.());
// ---- ten seconds back: the train is put where it was, doing what it did (speed, lever, doors, how far along the stop was), and rolls on from there
const OWN=/^(t|stops|codes|ev|log|start|len|raw|real|doorDelay|travel|block|solid|free|onward|slick|sand|away)$/,T=[],BACK=10;
const keep=()=>{const D=from?.D;if(!D||!from.live())return;const n=T[T.length-1];if(n&&D.clock==n.clock)return;if(n&&(D.clock<n.clock||D.clock-n.clock>3||Math.abs(D.s-n.d.s)>8+60*(D.clock-n.clock)))T.length=0;else if(n&&D.clock-n.clock<.25)return;
  const d={};for(const k in D){const v=D[k];if(!OWN.test(k)&&(v===null||typeof v!='object'&&typeof v!='function'))d[k]=v}T.push({clock:D.clock,d,log:D.log.length,spot:at(),more:from.more?.()});if(T.length>280)T.shift();if(box?.classList.contains('open'))label()};
const past=()=>{const D=from?.D;if(!D||!T.length||!from.live())return-1;let i=T.length-1;while(i>0&&T[i].clock>D.clock-BACK)i--;return D.clock-T[i].clock>1?i:-1};
export const back=()=>{const i=past();if(i<0)return false;const D=from.D,q=T[i],loud=D.alarm;for(const k in D)if(!OWN.test(k)&&(D[k]===null||typeof D[k]!='object'&&typeof D[k]!='function')&&!(k in q.d))delete D[k];Object.assign(D,q.d);D.log.length=Math.min(D.log.length,q.log);D.ev.length=0;q.more?.();if(loud!=D.alarm)D.emit('alarm',D.alarm);T.length=i+1;tick();label();return true};
let btn=null;const label=()=>{if(!btn)return;const i=past();btn.disabled=i<0;btn.title=i<0?'Nothing to go back to yet':'Back 10 seconds';btn.setAttribute('aria-label',btn.title)};
const make=()=>{box=document.createElement('b');box.id='marker';num=document.createElement('span');box.append(num);$('hud').append(box);if(!from.D)return;const w=document.createElement('div');w.className='back';btn=document.createElement('button');btn.type='button';btn.innerHTML='<svg viewBox="0 0 14 11" aria-hidden="true"><path d="M7 0v11L0 5.5zM14 0v11L7 5.5z" fill="currentColor"/></svg>';w.append(btn);box.append(w);
  const open=on=>{if(on)label();box.classList.toggle('open',on)};box.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')open(true)});box.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')open(false)});box.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType!='mouse'&&!btn.contains(e.target))open(!box.classList.contains('open'))});document.addEventListener('pointerdown',()=>open(false));
  /* the keys belong to the train, so the button never keeps them */btn.onclick=()=>{back();btn.blur()}};
const tick=()=>{if(!from)return;const t=marks.on||from.also?.()?at():'';if(t==was)return;was=t;if(!box){const c=document.createElement('style');c.textContent='body:has(#pause:not([hidden])) #marker{display:none}#marker{position:fixed;right:16px;top:134px;padding:7px 13px;font-size:19px;white-space:nowrap;color:#ffd23f;background:rgba(14,15,17,.86);border-radius:4px;font-variant-numeric:tabular-nums;pointer-events:auto;cursor:default;z-index:2}#marker .back{position:absolute;right:100%;top:50%;transform:translateY(-50%);padding:8px 6px 8px 14px;display:none}#marker.open .back{display:block}#marker .back button{display:grid;place-items:center;width:30px;height:24px;padding:0;border:0;border-radius:999px;background:#2b2f34;color:#ffe08a;cursor:pointer}#marker .back button:hover{background:#454b53}#marker .back button:disabled{color:#6d737a;cursor:default}#marker .back svg{width:14px;height:11px;display:block}@media(max-width:820px){#marker{top:264px;right:12px;font-size:17px}}';document.head.append(c);make()}box.hidden=!t;num.textContent=t;/* the pause card can lie over it, so it says it too */const h=document.querySelector('#pause h2');if(h)h.textContent=t?'Paused at '+t:'Paused'};
// line = its letter, s = () => metres on the map, zero = what is added to them, way = the direction in words, also = () => shown for another reason.
// D = the train itself (js/drive.js), live = () => it is being driven right now, more = () => a function that puts back whatever else belongs to that moment
export function track(o){from=o;tick();setInterval(()=>{tick();keep()},100)}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-marks]'))setMarks(!marks.on)});
