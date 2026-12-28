// The Holiday train switch, one for both lines: on, the lit-up train comes the other way whenever you are not the one driving it, whatever the month or the weather.
// Until it is touched it follows the calendar: on from late November to January 2nd.
const KEY='drivet.holidaytrain',Q=new URLSearchParams(location.search);
export const holidaySeason=(d=new Date())=>d.getMonth()==11||d.getMonth()==10&&d.getDate()>=27||d.getMonth()==0&&d.getDate()<=2;
export const holi={on:holidaySeason(),tell:[]};
try{const v=localStorage.getItem(KEY);if(v!=null)holi.on=v=='1'}catch{}
if(Q.has('holiday'))holi.on=true;
const mark=()=>{for(const b of document.querySelectorAll('[data-holi]'))b.setAttribute('aria-pressed',holi.on)};
mark();document.addEventListener('click',e=>{if(!e.target.closest?.('[data-holi]'))return;holi.on=!holi.on;try{localStorage.setItem(KEY,holi.on?1:0)}catch{}mark();for(const f of holi.tell)f(holi.on)});
// Green Line: one trolley is dressed up, and it changes places with whichever plain one is about to come your way. Both have to be out of sight for that.
// list = trolleys of one stretch, s = where you are on it, m.rest = seconds of peace after each meeting
export const lineUp=(m,list,s,dt,far=450)=>{const me=m.me??=list.find(t=>t.dir<0);if(!me)return null;m.rest=(m.rest||0)-dt;const d=me.s-s;if(d>-60&&d<30&&!m.met){m.met=true;m.rest=150}
  if(d>=0&&d<1500){if(d>60)m.met=false;return me}if(m.rest>0||Math.abs(d)<far)return me;let b=null;for(const t of list)if(t!=me&&t.dir<0&&t.s-s>far&&(!b||t.s<b.s))b=t;
  if(b&&(d<0||b.s<me.s)){for(const k of['s','v','wait','next']){const q=me[k];me[k]=b[k];b[k]=q}m.met=false}return me};
