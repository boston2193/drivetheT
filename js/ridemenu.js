// The first question in the menu: drive, or ride? Riding asks which station you want to wait at.
const RED=['Porter','Harvard','Central','Kendall/MIT','Charles/MGH','Park Street','Downtown Crossing','South Station'];
const SUB=['Government Center','Park Street','Boylston','Arlington','Copley','Hynes','Kenmore'];
const C=['St. Mary’s Street','Hawes Street','Saint Paul Street','Coolidge Corner','Summit Avenue','Brandon Hall','Washington Square','Tappan Street','Dean Road','Englewood Avenue'],D=['Fenway','Longwood','Brookline Village','Brookline Hills','Beaconsfield','Reservoir','Chestnut Hill','Newton Centre','Newton Highlands','Eliot','Waban','Woodland'];
export const LISTS={RED,SUB,C,D};
const get=(k,d)=>{try{return localStorage.getItem(k)||d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};let on=get('drivet.ride','0')=='1';
export const riding=()=>on;
const opt=(L,l)=>`<optgroup label="${l}">${L.map(n=>`<option>${n}</option>`).join('')}</optgroup>`,$=q=>document.querySelector(q);
export const station=l=>$(l=='red'?'#waitRed':'#waitGreen').value;
const set=v=>{on=v;put('drivet.ride',v?1:0);document.body.classList.toggle('rider',v);for(const b of document.querySelectorAll('[data-ride]'))b.setAttribute('aria-pressed',(b.dataset.ride=='1')==v);$('#go').textContent=v?'Go to the platform':'Take the controls';links()};
// a stop on Beacon Street has no D trains, and the other way round
const links=()=>{const n=station('green');for(const a of document.querySelectorAll('a.ride')){const c=/beacon/.test(a.getAttribute('href')||a.href),ok=!on||SUB.includes(n)||(c?C:D).includes(n);a.hidden=!ok;a.firstChild.textContent=(on?'Wait for the ':'Drive the ')+(c?'C ':'D ')}};
const fill=()=>{$('#waitRed').innerHTML=RED.map(n=>`<option>${n}</option>`).join('');$('#waitGreen').innerHTML=opt(SUB,'Underground: C and D')+opt(C,'C: Beacon Street')+opt(D,'D: Brookline and Newton');for(const[i,k,d]of[['#waitRed','redline.wait','Central'],['#waitGreen','greenline.wait','Coolidge Corner']]){const e=$(i);e.value=get(k,d);if(!e.value)e.value=d;e.addEventListener('change',()=>{put(k,e.value);links()})}
  for(const b of document.querySelectorAll('[data-ride]'))b.addEventListener('click',()=>set(b.dataset.ride=='1'));
  document.addEventListener('click',e=>{const a=e.target.closest?.('a.ride');if(!a)return;const u=new URL(a.href);on?u.searchParams.set('ride',station('green')):u.searchParams.delete('ride');a.href=u},true);set(on)};
if($('#waitRed'))fill();
