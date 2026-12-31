// The weather you can pick, for every line. The rain and the snow themselves live in js/rain.js and js/snow.js; clouds and fog are only another sky (TIMES in js/env.js).
import{blow,calmDown,windWords,WIND}from'./wind.js';import{liveSeason,SEASON}from'./season.js';export const SKY={v:'',light:false};// v: '', 'cloud' or 'fog'; light: the rain is a drizzle, without lightning
export const WX=[['clear','Clear'],['cloud','Cloudy'],['fog','Fog'],['light','Light rain'],['rain','Rainstorm'],['snow','Snow']];
export const RAINY=.34;// how much of the storm's water falls in a drizzle
// which sky belongs to this hour; own: the line's name for a clear one
export const skyName=(n,rain,snow,own=n)=>rain?(SKY.light?'light':'storm')+n:snow?'snow'+n:SKY.v?SKY.v+n:own;
// true when the picture's brightness comes from the sky's own table and not from the line's
export const mild=rain=>!!SKY.v||rain&&SKY.light;
const all=s=>document.querySelectorAll(s);
const now=(rain,snow)=>rain?SKY.light?'light':'rain':snow?'snow':SKY.v||'clear';
const show=k=>{for(const b of all('[data-wx]'))b.setAttribute('aria-pressed',b.dataset.wx==k);for(const b of all('[data-live]'))b.setAttribute('aria-pressed',LIVE.on);for(const s of all('[data-wxs]')){const o=s.querySelector('[value=live]');if(o)o.textContent=LIVE.on?'Live: '+WX.find(q=>q[0]==k)[1].toLowerCase():'Live Boston';s.value=LIVE.on?'live':k}};
export function mark(rain,snow){const k=now(rain,snow);if(LIVE.on&&LIVE.k&&k!=LIVE.k&&performance.now()>quiet){LIVE.on=false;liveSeason(false);calmDown()}/* someone chose another one */show(k)}
// ---- live: the weather and the hour in Boston right now, from Open-Meteo. The question names the city and nothing about the player
export const LIVE={on:false,k:'',dry:()=>false,say:''};let quiet=0,go=null,clock=0;
// the clock in the cab: Boston's own while the weather is live, else nothing and the line uses its own hour. Seconds since midnight
const HMS=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'numeric',minute:'numeric',second:'numeric'});let off=null;
export const nowBoston=()=>{if(!LIVE.on||!LIVE.k)return null;if(off==null){const p=Object.fromEntries(HMS.formatToParts(new Date()).map(q=>[q.type,+q.value]));off=p.hour*3600+p.minute*60+p.second-Date.now()/1000}return((Date.now()/1000+off)%86400+86400)%86400};
const WHERE='https://api.open-meteo.com/v1/forecast?latitude=42.36&longitude=-71.06&current=weather_code,cloud_cover,visibility,temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m&wind_speed_unit=mph&daily=sunrise,sunset&timezone=America%2FNew_York&timeformat=unixtime&temperature_unit=fahrenheit&forecast_days=1';
// the weather service's number for the sky, in our words. dry: a line without rain or snow yet gets the clouds
export const kindOf=(c,cover=0,see=2e4)=>c>=71&&c<=77||c==85||c==86?'snow':c>=51?[51,53,55,56,57,61,66,80].includes(c)?'light':'rain':c==45||c==48||see<1200?'fog':c==3||c==2&&cover>45?'cloud':'clear';
// the sun low over the houses: from half an hour before it is up to an hour after, and the same in the evening
export const hourOf=(t,up,down)=>t<up-1800||t>down+1500?'night':t<up+9e3?'morning':t>down-4200?'sunset':'day';
let asked=null;
export function boston(){const S='drivet.sky2';if(asked&&Date.now()-asked.at<6e5)return asked.p;let d=null;try{d=JSON.parse(sessionStorage.getItem(S))}catch{}
  const p=d&&Date.now()-d.at<6e5?Promise.resolve(d):fetch(WHERE,{signal:AbortSignal.timeout?.(6000),referrerPolicy:'no-referrer'}).then(r=>r.ok?r.json():null).then(j=>{const c=j.current,o={at:Date.now(),wx:kindOf(c.weather_code,c.cloud_cover,c.visibility),f:Math.round(c.temperature_2m),w:[c.wind_speed_10m,c.wind_gusts_10m,c.wind_direction_10m],up:j.daily.sunrise[0],down:j.daily.sunset[0]};if(!isFinite(o.f+o.up+o.down))return null;try{sessionStorage.setItem(S,JSON.stringify(o))}catch{}return o}).catch(()=>null);
  asked={at:Date.now(),p};p.then(o=>{if(!o)asked=null});return p}
const HOURS={morning:'morning light',day:'daylight',sunset:'low sun',night:'night'},tell=t=>{LIVE.say=t;for(const e of all('[data-livesay]'))e.textContent=t};
export async function live(on=true){LIVE.on=on;clearInterval(clock);if(!on){LIVE.k='';liveSeason(false);tell('');calmDown();go?.(null);return false}
  if(!LIVE.say)tell('Looking out of the window...');go?.(null);const d=await boston();if(!LIVE.on)return false;
  if(!d){if(LIVE.k){/* it was there a moment ago: keep that sky and ask again later */clock=setInterval(()=>{if(!document.hidden&&LIVE.on)live()},3e5);return true}LIVE.on=false;liveSeason(false);calmDown();tell('No answer from the weather. Pick your own.');go?.(null);return false}
  const t=hourOf(Date.now()/1000,d.up,d.down),k=LIVE.dry()&&!/clear|cloud|fog/.test(d.wx)?'cloud':d.wx;quiet=performance.now()+1500;LIVE.k=k;liveSeason(true);if(d.w)blow(...d.w);tell(`${d.f}°F, ${WX.find(q=>q[0]==d.wx)[1].toLowerCase()}, ${HOURS[t]}${{winter:', bare trees',spring:', everything is budding',fall:', leaves on the line'}[SEASON.v]||''}${d.w?', '+windWords():''}${WIND.gust>=40?'. The ferry has given up':''}`);
  const b=document.querySelector(`[data-time=${t}]`);if(b&&b.getAttribute('aria-pressed')!='true'){own=true;b.click();own=false}go?.(k);
  clock=setInterval(()=>{if(!document.hidden&&LIVE.on)live()},3e5);return true}
let own=false;
// what the menu has pressed, by its name, and written into the address of the next page
export const picked=()=>document.querySelector('#menu [data-wx][aria-pressed=true]')?.dataset.wx||'clear';
export function put(P,k=picked()){for(const q of['rain','snow','light','sky','live'])P.delete(q);if(LIVE.on)P.set('live',1);if(k=='rain'||k=='snow')P.set(k,1);else if(k=='light'){P.set('rain',1);P.set('light',1)}else if(k!='clear')P.set('sky',k)}
export function read(Q){SKY.light=Q.has('light');SKY.v=!Q.has('rain')&&!Q.has('snow')&&/^(cloud|fog)$/.test(Q.get('sky')||'')?Q.get('sky'):''}
// the menu's buttons and the list in the game. rain(), snow(): is it falling; setRain, setSnow: the line's own switches; redo: set the same hour again under the new sky
export function choices({rain,snow,setRain,setSnow,redo,then}){
  const pick=k=>{if(k==now(rain(),snow()))return;const wet=k=='rain'||k=='light';SKY.light=k=='light';SKY.v=k=='cloud'||k=='fog'?k:'';
    if(wet)rain()?redo():setRain(true);else if(k=='snow')setSnow(true);else if(rain())setRain(false);else if(snow())setSnow(false);else redo();show(k);/* at once: whoever starts within the blink gets what was pressed */then?.(k)};
  go=k=>k?pick(k)||show(k):mark(rain(),snow());
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-wx],[data-time],[data-live]');if(!b||own)return;if(b.dataset.live!=null){live(!LIVE.on);return}if(LIVE.on)live(false);if(b.dataset.wx)pick(b.dataset.wx)},true);
  for(const s of all('[data-wxs]')){if(!s.options.length){s.add(new Option('Live Boston','live'));for(const[k,n]of WX)if(!s.dataset.only||s.dataset.only.split(' ').includes(k))s.add(new Option(n,k))}s.addEventListener('change',()=>{const k=s.value;s.blur();if(k=='live'){live();return}if(LIVE.on)live(false);pick(k);show(k)});s.addEventListener('keydown',e=>e.stopPropagation())}
  mark(rain(),snow());
  // only for a trip that was started with it: nothing is chosen for the player (user, 30 Dec)
  if(new URLSearchParams(location.search).has('live'))live();return pick}
