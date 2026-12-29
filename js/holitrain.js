// The Holiday train switch, one for both lines. It starts off, whatever the month, and every press moves it on: off, comes the other way, you drive it.
import{IN}from'./flip.js';
const KEY='drivet.holiday',Q=new URLSearchParams(location.search),SAY=['off','passes you','you drive it'],WHY=['No holiday lights on any train','The train with all the lights comes the other way','The lights are on your own train'];
export const holi={mode:0,tell:[],get on(){return this.mode==1},get mine(){return this.mode==2}};
try{const v=+localStorage.getItem(KEY);if(v==1||v==2)holi.mode=v}catch{}
if(Q.has('holiday'))holi.mode=Q.get('holiday')=='drive'?2:1;
export const mark=()=>{for(const b of document.querySelectorAll('[data-holi]')){b.setAttribute('aria-pressed',holi.mode>0);b.textContent='Holiday train: '+SAY[holi.mode];b.title=WHY[holi.mode]+'. Press to change'}};
export const setHoli=m=>{holi.mode=m;try{localStorage.setItem(KEY,m)}catch{}mark();for(const f of holi.tell)f(holi.on)};
mark();document.addEventListener('click',e=>{if(e.target.closest?.('[data-holi]'))setHoli((holi.mode+1)%3)});
// Green Line: one trolley is dressed up, and it changes places with whichever plain one is about to come your way. Both have to be out of sight for that.
// list = trolleys of one stretch, s = where you are on it, m.rest = seconds of peace after each meeting
const DR=IN?-1:1;export const lineUp=(m,list,s,dt,far=450)=>{const me=m.me??=list.find(t=>t.dir==-DR);if(!me)return null;m.rest=(m.rest||0)-dt;const d=(me.s-s)*DR;if(d>-60&&d<30&&!m.met){m.met=true;m.rest=150}
  if(d>=0&&d<1500){if(d>60)m.met=false;return me}if(m.rest>0||Math.abs(d)<far)return me;let b=null;for(const t of list)if(t!=me&&t.dir==-DR&&(t.s-s)*DR>far&&(!b||(t.s-b.s)*DR<0))b=t;
  if(b&&(d<0||(b.s-me.s)*DR<0)){for(const k of['s','v','wait','next']){const q=me[k];me[k]=b[k];b[k]=q}m.met=false}return me};
