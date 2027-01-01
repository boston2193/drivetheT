import{put as wxPut,picked,LIVE,live}from'./weather.js';import{IN}from'./flip.js';import{BRT,END}from'./branch.js';import{NOPE,FINE,TEN}from'./satire.js';import{L,C,full,picture,route,shutOn}from'./linemap.js';import{onChange}from'./closed.js';import{real}from'./realism.js';import{setSeason,SEASONS}from'./season.js';import{setCrowd,LEVELS}from'./crowds.js';
// The main menu: the front screen over the live scene, then the map, where a trip is put together step by step: station, direction, train, day and weather.
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},on=q=>$(q)?.getAttribute('aria-pressed')=='true';
const Q=new URLSearchParams(location.search),STEPS=['Station','Direction','Train','Day and weather'],PIC={red:'menu/red.jpg',orange:'menu/orange.jpg',green:'menu/green.jpg',blue:'menu/blue.jpg'},TIMES={morning:'morning',day:'midday',sunset:'sunset',night:'night'};
// st: the name on the map. dir: 0 or 1, which end of the line. tr: the train, per colour
const P={line:'red',st:'Alewife',dir:1,ride:0,tr:{red:'1900',orange:'1400',green:'9',blue:'700'}},hue=(k=P.line)=>L[k].k||k,at=st=>Object.keys(L).filter(k=>L[k].p.some(q=>q[0]==st)),names=k=>L[k].p.map(q=>q[0]);
// under More, and never asked for: the season and how busy it is. Blank is the game as usual
const X={season:'',crowd:''},some=o=>({season:SEASONS.some(q=>q[0]==o?.season)?o.season:'',crowd:LEVELS.some(q=>q[0]==o?.crowd)?o.crowd:''});
const sane=o=>{try{if(!L[o.line]||!names(o.line).includes(o.st))return null;const tr={...P.tr};for(const k in tr)if(o.tr?.[k]&&$(`[data-fleets=${k}] [data-${ATTR[k]}="${o.tr[k]}"]`))tr[k]=''+o.tr[k];return{line:o.line,st:o.st,dir:o.dir?1:0,ride:o.ride?1:0,time:TIMES[o.time]?o.time:'day',wx:/^(clear|cloud|fog|light|rain|snow)$/.test(o.wx)?o.wx:'clear',live:o.live?1:0,...some(o),tr}}catch{return null}},ATTR={red:'fleet',orange:'of',green:'kind',blue:'bf'},SOLO=k=>k=='orange'||k=='blue'/* a page of its own, and only the operator's seat to start in */;
let last=null;try{last=sane(JSON.parse(get('drivet.trip')))}catch{}
if(last){const{time,wx,live,season,crowd,...t}=last;Object.assign(P,t)}else if(IN)P.dir=0,P.st=END,P.line=BRT?'redB':'red';if(P.tr.green=='10'&&!TEN.ok)P.tr.green='9';
// a page that starts by itself brings the trip in its address
if(Q.has('go')&&Q.get('from')){const k=BRT?'redB':'red',st=names(k).find(n=>full(n)==Q.get('from'));if(st)Object.assign(P,{line:k,st,dir:IN?0:1,ride:Q.has('ride')?1:0})}
const ends=(k=P.line,st=P.st)=>[0,1].filter(d=>L[k].ends[d]!=st);
export const riding=()=>!SOLO(P.line)&&!!P.ride,from=()=>full(P.st),covered=()=>!$('#mapScr').hidden;
const time=()=>['morning','sunset','night'].find(t=>on(`#menu [data-time=${t}]`))||'day',sky=()=>picked();
// ---- off to another page, if this one does not have the line or runs the other way. True when it left
export function leave(){const h=hue(),way=P.dir?'out':'in';last={...P,tr:{...P.tr},time:time(),wx:sky(),live:LIVE.on?1:0,...X};put('drivet.trip',JSON.stringify(last));put({red:'redline.dir',blue:'blueline.dir',orange:'orangeline.dir'}[h]||'greenline.dir',way);if(h=='green')put('greenline.type',P.tr.green);
  // north of the junction and northbound, it does not matter which of the two ends this page was built for
  const br=P.line=='redB'?'braintree':'ashmont',free=way=='in'&&names('red').includes(P.st)&&names('redB').includes(P.st);if(h=='red'&&(way=='in')==IN&&(free||(br=='braintree')==BRT)){setSeason(X.season);setCrowd(X.crowd);return false}
  const V=new URLSearchParams;for(const k of['dev','phone'])if(Q.has(k))V.set(k,Q.get(k));V.set('time',time());wxPut(V,sky());for(const k in X)if(X[k])V.set(k,X[k]);
  V.set('dir',way);if(P.line=='orange'){const N=names('orange'),i=N.indexOf(P.st);V.set('k',P.dir?i:N.length-1-i);V.set('fleet',P.tr.orange);V.set('go',1);location.href='orange.html?'+V;return true}
  if(P.line=='blue'){const N=names('blue'),i=N.indexOf(P.st);V.set('k',P.dir?i:N.length-1-i);V.set('go',1);location.href='blue.html?'+V;return true}
  V.set('from',from());
  if(h=='red'){V.set('branch',br);V.set('fleet',P.tr.red);if(riding())V.set('ride',1);V.set('go',1);location.href='index.html?'+V;return true}
  V.set('go',1);V.set('type',P.tr.green);if(riding())V.set('ride',from());location.href=({greenC:'beacon',greenE:'eline',greenB:'bline'}[P.line]||'dline')+'.html?'+V;return true}
// ---- the screens
let step=0,back=null;const SCR=['front','mapScr','setScr','ctlScr'];
const screen=id=>{for(const s of SCR)$('#'+s).hidden=s!=id;document.body.classList.toggle('menu-in',id!='front');if(id!='front')$('#'+id+' h2').focus({preventScroll:true})};
// nothing is lit up until you point at it (the user, 31 Dec); Tab still starts at Play
const calm=()=>{const f=$('#front');f.tabIndex=-1;f.style.outline='none';f.focus({preventScroll:true})};
export function front(){screen('front');again();calm()}
const home=()=>{const b=back;back=null;screen('front');b&&b.isConnected?b.focus({preventScroll:true}):calm()};
const train=(t=P)=>{const k=hue(t.line);return $(`[data-fleets=${k}] [data-${ATTR[k]}="${t.tr[k]}"]`)?.firstChild.textContent||''};
const again=()=>{const b=$('#last');b.hidden=!last;if(!last)return;b.style.setProperty('--c',C[hue(last.line)]);b.firstChild.textContent=last.ride&&!SOLO(last.line)?'Ride again':'Drive again';b.lastChild.textContent=`${L[last.line].opt||L[last.line].n}, ${full(last.st).replace('/West End','')}, ${L[last.line].way[last.dir].toLowerCase()}, ${train(last)}`};
// ---- the map and the steps
// what has been picked on this visit. Nothing is filled in from the last trip (the user, 30 Dec: let them pick it each time); "Drive again" on the front is there for that
const ch={line:false,dir:false,tr:false,ride:true/* the operator is the one thing picked beforehand (the user, 30 Dec) */,time:false,wx:false};
// the hour and the weather too: the scene behind the menu has some, but no button is lit until it has been pressed. Live weather brings both
const AT=[['time','[data-time]'],['wx','[data-wx]']],blank=()=>{if(!covered())return;for(const[k,q]of AT)if(!ch[k])for(const b of all('#step '+q))if(b.getAttribute('aria-pressed')=='true')b.setAttribute('aria-pressed',false);ready()};
const ready=()=>{const g=$('#go'),miss=!SOLO(hue())&&!ch.ride?'Operator or passenger?':LIVE.on||ch.time&&ch.wx?'':ch.time?'Pick the weather':ch.wx?'Pick a time of day':'Pick a time and weather',t=miss||(riding()?'Go to the platform':'Take the controls');if(g.disabled!=!!miss)g.disabled=!!miss;if(g.textContent!=t)g.textContent=t};
const svg=$('#mapBox svg'),wide=()=>matchMedia('(min-width:821px)').matches;
const draw=()=>{svg.innerHTML=picture(step&&ch.dir?P.line:null,step?P.st:null,step&&ch.line&&!ch.dir?P.line:null);if(step&&ch.dir)route(svg,P.line,P.st,L[P.line].ends[P.dir]);shutOn(svg)};onChange(()=>draw());real.tell.push(()=>draw());
const centre=(st,quick)=>{if(wide())return;const g=svg.querySelector(`[data-s="${CSS.escape(st)}"]`);if(!g)return;const b=$('#mapBox'),r=g.getBoundingClientRect(),o=b.getBoundingClientRect();b.scrollBy({left:r.x+r.width/2-o.x-o.width/2,top:r.y+r.height/2-o.y-o.height/2,behavior:quick||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const mark=()=>{const h=hue();for(const k in ATTR)for(const b of all(`[data-fleets=${k}] button`))b.setAttribute('aria-pressed',(ch.tr||!covered())&&b.dataset[ATTR[k]]==P.tr[k]);for(const b of all('[data-ride]'))b.setAttribute('aria-pressed',(ch.ride||!covered())&&+b.dataset.ride==(riding()?1:0));
  $('#rideAsk').hidden=SOLO(h);blank();ready()};
function show(n,focus=true){step=n;if(n>1)ch.dir=true;if(n>2)ch.tr=true;const h=hue(),S=$('#mapScr'),lines=at(P.st);S.style.setProperty('--c',C[h]);S.classList.toggle('or',h=='orange');S.classList.toggle('deep',n>0);
  if(n){if(!ends().includes(P.dir))P.dir=ends()[0]??1}
  for(const e of all('#step [data-step]'))e.hidden=e.dataset.step!=n;for(const e of all('[data-fleets]'))e.hidden=e.dataset.fleets!=h;$('#go').hidden=n!=3;if(n!=2&&n!=3)$('#nope').hidden=true;
  $('#step h2').textContent=n?full(P.st).replace('/West End',''):'Pick a station';$('#stepPic').style.backgroundImage=n?`url(${PIC[h]})`:`url(${PIC.red})`;
  $('#crumb').replaceChildren(...STEPS.flatMap((s,i)=>{const e=document.createElement(i==n?'b':i<n?'button':'i');e.textContent=s;if(i<n)e.onclick=()=>show(i);if(i==n)e.setAttribute('aria-current','step');const g=document.createElement('i');g.textContent='›';g.setAttribute('aria-hidden','true');return i?[g,e]:[e]}));
  if(n==1){$('#lineAsk').hidden=lines.length<2;$('#lineOpts').replaceChildren(...lines.map(k=>{const b=document.createElement('button');b.className='opt';b.style.setProperty('--c',C[hue(k)]);b.textContent=L[k].opt||L[k].n;b.setAttribute('aria-pressed',ch.line&&k==P.line);b.onmouseenter=b.onfocus=()=>{svg.innerHTML=picture(null,P.st,k);shutOn(svg)};b.onmouseleave=b.onblur=()=>draw();b.onclick=()=>{P.line=k;ch.line=true;ch.dir=ch.tr=false;show(1,false);all('#lineOpts button').find(q=>q.getAttribute('aria-pressed')=='true')?.focus()};return b}));
    const E=ends(),ask=lines.length>1&&!ch.line;$('#dirAsk').hidden=ask;$('#dirOpts').replaceChildren(...E.map(d=>{const b=document.createElement('button');b.className='opt';b.textContent=L[P.line].way[d];if(L[P.line].real[d]){const s=document.createElement('small');s.textContent='to '+full(L[P.line].ends[d]);b.append(s)}b.onmouseenter=b.onfocus=()=>{if(P.dir!=d||!ch.dir){P.dir=d;ch.dir=true;draw()}};b.onclick=()=>{P.dir=d;show(2)};return b}));}
  if(n==3){if(LIVE.on)live();else if(ch.wx&&sky()!=picked())ch.wx=false/* no rain on this line yet: ask again */}
  mark();draw();$('#step').scrollTop=0;if(n)centre(P.st);if(focus)(n?$('#step h2'):svg).focus({preventScroll:true})}
const pick=(st,l)=>{P.st=st;ch.line=ch.dir=ch.tr=false;P.ride=0;if(!at(st).includes(P.line))P.line=l;show(1)};
const extras=()=>{for(const k in X)for(const b of all(`#moreOpts [data-${k}]`))b.setAttribute('aria-pressed',b.dataset[k]==X[k]);const n=Object.keys(X).map(k=>$(`#moreOpts [data-${k}="${X[k]}"]`)?.textContent).filter(Boolean);$('#moreOpts summary span').textContent=n.length?n.join(', '):'season, how busy'};
for(const k in X)for(const b of all(`#moreOpts [data-${k}]`))b.onclick=()=>{X[k]=X[k]==b.dataset[k]?'':b.dataset[k];extras()};extras();
const open=()=>{X.season=X.crowd='';extras();$('#moreOpts').open=false;ch.time=ch.wx=false;ch.ride=true;P.ride=0;if(LIVE.on)live(false);screen('mapScr');show(0);centre(P.st,true)};
const press=q=>{const b=$(q);if(b&&b.getAttribute('aria-pressed')!='true')b.click()};
$('#play').onclick=e=>{back=e.currentTarget;open()};
for(const[k,q]of AT)for(const b of all('#step '+q))b.addEventListener('click',()=>{ch[k]=true;mark()});
{const o=new MutationObserver(blank);for(const b of all('#step :is([data-time],[data-wx],[data-live])'))o.observe(b,{attributes:true,attributeFilter:['aria-pressed']})}
$('#last').onclick=async()=>{const{time:t,wx,live:lv,season,crowd,...o}=last;Object.assign(X,{season,crowd});extras();ch.ride=ch.time=ch.wx=true;Object.assign(P,o,{tr:{...last.tr}});if(hue()=='red')$(`#menu [data-fleet="${P.tr.red}"]`).click();if(lv){$('#last').disabled=true;const ok=await Promise.race([live(),new Promise(r=>setTimeout(r,2500))]);$('#last').disabled=false;if(!ok&&!LIVE.on)press(`#menu [data-time=${t}]`),press(`#menu [data-wx=${wx}]`)}else{press(`#menu [data-time=${t}]`);press(`#menu [data-wx=${wx}]`)}mark();$('#go').click()};
for(const b of all('[data-scr]'))b.onclick=()=>{back=b;screen(b.dataset.scr)};for(const b of all('.sheet .back'))b.onclick=home;$('#stepBack').onclick=()=>step?show(step-1):home();
svg.addEventListener('click',e=>{const g=e.target.closest('.s');if(g)pick(g.dataset.s,g.dataset.l)});
// arrows go to the next station that way
svg.addEventListener('keydown',e=>{const g=e.target.closest('.s');if(!g)return;if(e.key=='Enter'||e.key==' '){e.preventDefault();pick(g.dataset.s,g.dataset.l);return}const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d)return;e.preventDefault();const c=q=>{const k=q.querySelector('circle');return[+k.getAttribute('cx'),+k.getAttribute('cy')]},a=c(g);let b=null,m=1e9;for(const q of svg.querySelectorAll('.s')){const p=c(q),x=p[0]-a[0],y=p[1]-a[1],f=x*d[0]+y*d[1],s=Math.abs(x*d[1])+Math.abs(y*d[0]);if(f<2||s>f*1.6)continue;const w=f+s*1.5;if(w<m){m=w;b=q}}if(b){b.focus({preventScroll:true});centre(b.dataset.s)}});
for(const b of all('[data-jump]'))b.onclick=()=>centre({red:'Park St',orange:'Haymarket',greenC:'Coolidge Corner',greenD:'Reservoir',greenE:'Brigham Circle',greenB:'Harvard Ave',blue:'Wood Island'}[b.dataset.jump]);
for(const b of all('[data-fleet]'))b.addEventListener('click',()=>{P.tr.red=b.dataset.fleet;if(covered()&&step==2)show(3)});
for(const b of all('[data-bf]'))b.addEventListener('click',()=>{P.tr.blue=b.dataset.bf;show(3)});
for(const b of all('[data-of]'))b.addEventListener('click',()=>{P.tr.orange=b.dataset.of;show(3)});
// the Type 10 says no once, then gives in
let no=0;for(const b of all('[data-kind]'))b.addEventListener('click',()=>{const k=b.dataset.kind,n=$('#nope');n.hidden=true;if(k=='10'&&!TEN.ok){n.hidden=false;if(!no++){n.textContent=NOPE[Math.random()*NOPE.length|0];return}TEN.ok=true;n.textContent=FINE}P.tr.green=k;show(3)});
for(const b of all('[data-ride]'))b.addEventListener('click',()=>{P.ride=+b.dataset.ride;ch.ride=true;mark()});
addEventListener('keydown',e=>{if(e.key!='Escape'||$('#menu').hidden||document.querySelector('dialog[open],#roll'))return;if(!$('#mapScr').hidden)$('#stepBack').click();else if($('#front').hidden)home()});
// Back can bring this page out of the browser's memory just as it was left: start at the front again
addEventListener('pageshow',e=>{if(e.persisted&&!$('#menu').hidden)front()});
// here with a trip already picked on the page before: nothing left to ask, or the ride would never start (its button would still be grey)
if(Q.has('go'))ch.ride=ch.time=ch.wx=true;again();mark();
