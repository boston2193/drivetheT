// The holiday train, on every line: nothing to switch on. From the first of December to the middle of January (Boston's date) every ride has a chance that you drive it or that it comes the other way.
// ?holiday=drive or ?holiday=1 asks for it, for testing.
import{IN}from'./flip.js';import{PA}from'./pavol.js';
const Q=new URLSearchParams(location.search);
export const holi={mode:0,tell:[],get on(){return this.mode==1},get mine(){return this.mode==2}};
export const festal=(d=new Date())=>{const[m,a]=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'numeric',day:'numeric'}).format(d).split('/').map(Number);return m==12||m==1&&a<=15};
const toss=()=>{if(Q.has('holiday'))return Q.get('holiday')=='drive'?2:1;if(!festal())return 0;const r=Math.random();return r<.16?2:r<.60?1:0};
holi.mode=toss();let first=true;try{localStorage.removeItem('drivet.holiday')}catch{}
// a new ride, a new chance. The first ride has the one from when the page opened
export const newRide=()=>{PA.fresh();holi.met=0;if(first){first=false;return}const m=toss();if(m==holi.mode)return;holi.mode=m;for(const f of holi.tell)f(holi.on)};
// Green Line: one trolley is dressed up, and it changes places with whichever plain one is about to come your way. Both have to be out of sight for that.
// list = trolleys of one stretch, s = where you are on it, m.rest = seconds of peace after each meeting
const old=t=>t.types.every(k=>k<9);const DR=IN?-1:1;export const lineUp=(m,list,s,dt,far=450)=>{const me=m.me??=list.find(t=>t.dir==-DR&&old(t));/* only a 7 or an 8 wears it (the user, 1 Jan) */if(!me)return null;me.keep=true;m.rest=(m.rest||0)-dt;const d=(me.s-s)*DR;if(d>-60&&d<30&&!m.met){m.met=true;m.rest=150}if(d<-140&&m.met)holi.met=1;/* once a ride, and that was it */
  if(d>=0&&d<1500){if(d>60)m.met=false;return me}if(m.rest>0||Math.abs(d)<far)return me;let b=null;for(const t of list)if(t!=me&&t.dir==-DR&&old(t)&&(t.s-s)*DR>far&&(!b||(t.s-b.s)*DR<0))b=t;
  if(b&&(d<0||(b.s-me.s)*DR<0)){for(const k of['s','v','wait','next']){const q=me[k];me[k]=b[k];b[k]=q}m.met=false}return me};
