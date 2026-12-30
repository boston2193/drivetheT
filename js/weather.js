// The weather you can pick, for every line. The rain and the snow themselves live in js/rain.js and js/snow.js; clouds and fog are only another sky (TIMES in js/env.js).
export const SKY={v:'',light:false};// v: '', 'cloud' or 'fog'; light: the rain is a drizzle, without lightning
export const WX=[['clear','Clear'],['cloud','Cloudy'],['fog','Fog'],['light','Light rain'],['rain','Rainstorm'],['snow','Snow']];
export const RAINY=.34;// how much of the storm's water falls in a drizzle
// which sky belongs to this hour; own: the line's name for a clear one
export const skyName=(n,rain,snow,own=n)=>rain?(SKY.light?'light':'storm')+n:snow?'snow'+n:SKY.v?SKY.v+n:own;
// true when the picture's brightness comes from the sky's own table and not from the line's
export const mild=rain=>!!SKY.v||rain&&SKY.light;
const all=s=>document.querySelectorAll(s);
const now=(rain,snow)=>rain?SKY.light?'light':'rain':snow?'snow':SKY.v||'clear';
const show=k=>{for(const b of all('[data-wx]'))b.setAttribute('aria-pressed',b.dataset.wx==k);for(const s of all('[data-wxs]'))s.value=k};
export function mark(rain,snow){show(now(rain,snow))}
// what the menu has pressed, by its name, and written into the address of the next page
export const picked=()=>document.querySelector('#menu [data-wx][aria-pressed=true]')?.dataset.wx||'clear';
export function put(P,k=picked()){for(const q of['rain','snow','light','sky'])P.delete(q);if(k=='rain'||k=='snow')P.set(k,1);else if(k=='light'){P.set('rain',1);P.set('light',1)}else if(k!='clear')P.set('sky',k)}
export function read(Q){SKY.light=Q.has('light');SKY.v=!Q.has('rain')&&!Q.has('snow')&&/^(cloud|fog)$/.test(Q.get('sky')||'')?Q.get('sky'):''}
// the menu's buttons and the list in the game. rain(), snow(): is it falling; setRain, setSnow: the line's own switches; redo: set the same hour again under the new sky
export function choices({rain,snow,setRain,setSnow,redo,then}){
  const pick=k=>{if(k==now(rain(),snow()))return;const wet=k=='rain'||k=='light';SKY.light=k=='light';SKY.v=k=='cloud'||k=='fog'?k:'';
    if(wet)rain()?redo():setRain(true);else if(k=='snow')setSnow(true);else if(rain())setRain(false);else if(snow())setSnow(false);else redo();show(k);/* at once: whoever starts within the blink gets what was pressed */then?.(k)};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-wx]');if(b)pick(b.dataset.wx)});
  for(const s of all('[data-wxs]')){if(!s.options.length)for(const[k,n]of WX)if(!s.dataset.only||s.dataset.only.split(' ').includes(k))s.add(new Option(n,k));s.addEventListener('change',()=>{pick(s.value);s.blur()});s.addEventListener('keydown',e=>e.stopPropagation())}
  mark(rain(),snow());return pick}
