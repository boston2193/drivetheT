// Marker numbers: where the front of your train is on the map, so that anyone can say exactly where something looks wrong ("concrete barrier across the track at C 177.5").
// One number is 10 metres and the decimal is a metre. The same place has the same number in both directions. The Green Line counts from 5000 m before its zero, so that nothing is negative:
// back to track metres: Red and Orange s = number * 10, Green s = number * 10 - 5000.
const KEY='drivet.marks',$=i=>document.getElementById(i);
export const marks={on:false};try{marks.on=localStorage.getItem(KEY)==1}catch{}
export const mark=()=>{for(const b of document.querySelectorAll('[data-marks]'))b.setAttribute('aria-pressed',marks.on)};
export const setMarks=on=>{marks.on=on;try{localStorage.setItem(KEY,on?1:0)}catch{}mark();tick()};
let from=null,box=null,was='';
const tick=()=>{if(!from)return;const t=marks.on||from.also?.()?`Marker ${from.line} ${((from.s()+(from.zero||0))/10).toFixed(1)}`:'';if(t==was)return;was=t;if(!box){const c=document.createElement('style');c.textContent='#marker{position:fixed;right:16px;top:134px;padding:7px 13px;font-size:19px;white-space:nowrap;color:#ffd23f;background:rgba(14,15,17,.86);border-radius:4px;font-variant-numeric:tabular-nums;pointer-events:none}@media(max-width:820px){#marker{top:264px;right:12px;font-size:17px}}';document.head.append(c);box=document.createElement('b');box.id='marker';$('hud').append(box)}box.hidden=!t;box.textContent=t+(t?', '+from.way:'');/* the pause card can lie over it, so it says it too */const h=document.querySelector('#pause h2');if(h)h.textContent=t?'Paused at marker '+box.textContent.slice(7):'Paused'};
// line = its letter, s = () => metres on the map, zero = what is added to them, way = the direction in words, also = () => shown for another reason
export function track(o){from=o;tick();setInterval(tick,100)}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-marks]'))setMarks(!marks.on)});
