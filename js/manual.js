// Full manual: nothing brakes for limits, signals or stations but the driver. Over the limit an alarm sounds until it is acknowledged (ACK, or K).
// Off unless switched on; one switch for the Red and the Green Line. js/drive.js does the driving (`raw`).
const KEY='drivet.manual';
export const manual={on:false,tell(){}};
export const mark=()=>{for(const b of document.querySelectorAll('[data-manual]'))b.setAttribute('aria-pressed',manual.on);for(const n of document.querySelectorAll('[data-manual-note]'))n.hidden=!manual.on};
export const setManual=on=>{manual.on=!!on;try{localStorage.setItem(KEY,on?1:0)}catch{}mark();manual.tell(manual.on)};
try{manual.on=localStorage.getItem(KEY)=='1'}catch{}
if(new URLSearchParams(location.search).has('manual'))manual.on=true;
mark();document.addEventListener('click',e=>{if(e.target.closest?.('[data-manual]'))setManual(!manual.on)});
