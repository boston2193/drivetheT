// The player's own keys, on every line. Loaded before everything else that listens to the keyboard: it turns the key somebody chose
// back into the usual one, so no line has to know about it. A new line gets this for free. Arrows, Escape and Enter always stay as they are.
const KEY='drivet.keys';
// name for it, what the settings call it, the usual key ('' = none), and which lines have it, if not all
export const ACTS=[['up','More power','KeyW'],['down','Less power, then brake','KeyS'],['auto','Drive for me','KeyA'],['ack','ACK: silence the alarm','KeyK'],['pa','P.A. announcement','KeyT'],['horn','Horn','KeyH'],['gong','Gong','KeyG','Green Line'],['sand','Sand','KeyX','hold it, or tap once to keep it on'],['fog','Defogger','KeyF'],
  ['panto','Pantographs up or down','KeyU','Blue Line, at Airport'],['bat','Emergency power','KeyJ','Blue Line, in realism mode'],['door','Doors','','the door panel in the cab always works'],['cam','Camera','KeyC'],['lean','Lean out of the window','KeyL'],['wide','Door panel view','KeyV'],['rain','Rain','KeyR'],['snow','Snow','KeyN'],['mute','Sound','KeyM'],['hud','Hide the display','','the eye in the corner does it too'],['full','Fullscreen','','F11 works too'],['pause','Pause','KeyP']];
const usual=Object.fromEntries(ACTS.map(a=>[a[0],a[2]])),FIXED=/^(Arrow|Escape|Enter|NumpadEnter|Tab|F\d|Shift|Control|Alt|Meta|OS|Caps|ContextMenu|Unidentified|$)/;
export const free=c=>!!c&&!FIXED.test(c);
let own={};try{const o=JSON.parse(localStorage.getItem(KEY)||'{}'),seen=new Set;for(const[id]of ACTS)if(typeof o[id]=='string'&&(o[id]==''||free(o[id])))own[id]=o[id];/* two on one key, from a damaged list: back to the usual ones */for(const[id]of ACTS){const c=own[id]??usual[id];if(c&&seen.has(c)){own={};break}seen.add(c)}}catch{own={}}
const save=()=>{try{Object.keys(own).length?localStorage.setItem(KEY,JSON.stringify(own)):localStorage.removeItem(KEY)}catch{}};
export const codeOf=id=>own[id]??usual[id],actOf=c=>ACTS.find(a=>codeOf(a[0])==c)?.[0],changed=()=>Object.keys(own).length>0;
// what is printed on the key. Browsers that know the keyboard say it themselves (a French one has Z where ours has W)
let map=null;navigator.keyboard?.getLayoutMap?.().then(m=>{map=m;show()},()=>{});
const SIGN={Space:'Space',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',Backspace:'Backspace',Delete:'Delete'};
export const nice=c=>{if(!c)return'none';if(c!='Space'&&map?.get(c))return map.get(c).toUpperCase();return SIGN[c]??c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Numpad ')};
export const label=id=>nice(codeOf(id));
// give an action a key. Whoever had that key gets the old one in return, so nothing is ever left without. Answers with the one that moved
export function bind(id,code){if(!free(code)&&code!=='')return null;const was=codeOf(id),other=code?actOf(code):null;if(other==id)return null;const put=(i,c)=>{if(c===usual[i])delete own[i];else own[i]=c};put(id,code);if(other)put(other,was);save();show();return other||null}
export function reset(){own={};save();show()}
// the letters in the hints: "Hold W to go", "(K)", "C changes the view, P pauses"
const LET={W:'up',S:'down',C:'cam',P:'pause',K:'ack',T:'pa',H:'horn',X:'sand',F:'fog',L:'lean',V:'wide',A:'auto',U:'panto'};
export const letters=t=>typeof t!='string'||!changed()?t:t.replace(/\b([Hh]old|[Pp]ress|sander:|down \(or) ([WSCPKTHXFLVAU])(?![\w'])/g,(m,a,k)=>a+' '+label(LET[k])).replace(/\(([WSCPKTHXFLVAU])\)/g,(m,k)=>`(${label(LET[k])})`).replace('C changes the view, P pauses',`${label('cam')} changes the view, ${label('pause')} pauses`);

// ---- the translation itself
const FEET=/^(Key[WASDEQ]|Space|Enter)$/,afoot=()=>document.body.classList.contains('paxing')||document.querySelector('[data-view=ride]')?.getAttribute('aria-pressed')=='false'/* walking and flying have their own keys */;
const down=new Map;let ask=null;
const swap=e=>{if(!e.isTrusted||e.metaKey||e.ctrlKey||e.altKey&&e.type=='keydown')return;/* the phone buttons press the usual keys */const c=e.code;let to;/* the space bar does nothing while driving (the user: no key for the emergency brake), so it must not press the button clicked last either */if(c=='Space'&&actOf(c)==null&&!afoot()&&document.getElementById('hud')?.hidden===false&&document.getElementById('pause')?.hidden!==false&&/^(BUTTON|BODY|CANVAS)$/.test(e.target?.tagName)){e.preventDefault();return}
  if(e.type=='keyup'){if(!down.has(c))return;to=down.get(c);down.delete(c)}else if(e.repeat&&down.has(c))to=down.get(c);
  else{if(!free(c)||!changed()||afoot()&&FEET.test(c)||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName))return;const id=actOf(c);to=id=='door'||id=='full'||id=='hud'?id:id?usual[id]:'none';down.set(c,to)}
  if(to=='full'){e.preventDefault();e.stopImmediatePropagation();if(e.type=='keydown'&&!e.repeat)import('./full.js').then(m=>m.toggleFull());return}
  if(to=='hud'){e.preventDefault();e.stopImmediatePropagation();if(e.type=='keydown'&&!e.repeat)bare();return}
  if(to=='door'){e.preventDefault();e.stopImmediatePropagation();const b=document.getElementById('doorBtn');if(e.type=='keydown'&&!e.repeat&&b&&document.getElementById('hud')?.hidden===false&&document.getElementById('pause')?.hidden!==false&&!afoot())b.click();return}
  if(to!=c)Object.defineProperty(e,'code',{value:to})};
// the display away, for those who want only the cab (player, 2 Jan 2027)
export const bare=()=>{const on=document.body.classList.toggle('bare');for(const b of document.querySelectorAll('[data-f=eye]')){b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Show the display':'Hide the display')}};
// sand: held down as ever, or tapped once and it runs until the next tap (player, the same day: "I'm holding the button down constantly just to drive")
let sandAt=0,stuck=false;const sandy=e=>{if(e.code!='KeyX'||afoot()||document.getElementById('hud')?.hidden!==false||document.getElementById('pause')?.hidden===false)return;if(e.type=='keydown'){if(!e.repeat){sandAt=e.timeStamp;if(stuck){stuck=false;sandAt=-1e9}}return}
  if(e.timeStamp-sandAt<260){stuck=true;e.stopImmediatePropagation();const m=document.getElementById('msg');if(m){m.textContent=letters('The sander stays on. Press X again to shut it off');m.classList.add('on');setTimeout(()=>m.classList.remove('on'),2600)}}};
const hear=e=>{if(!ask)return;e.preventDefault();e.stopImmediatePropagation();if(e.type=='keyup'||e.repeat)return;const{id,done}=ask;if(e.code=='Escape'||e.code=='Tab'){ask=null;return done('')}if(e.code=='Backspace'&&!usual[id]){ask=null;bind(id,'');return done('No key for it any more')}
  if(!free(e.code))return done('That one is taken for good. Try another',true);ask=null;const c=e.code,o=bind(id,c),N=i=>ACTS.find(a=>a[0]==i)[1];down.clear();done(o?`${nice(c)} is now ${N(id)}. ${N(o)} moved to ${label(o)}`:`${nice(c)} is now ${N(id)}`)};
if(typeof addEventListener=='function'){for(const t of['keydown','keyup']){addEventListener(t,hear,true);addEventListener(t,swap,true);addEventListener(t,sandy,true)}addEventListener('blur',()=>{stuck=false});addEventListener('blur',()=>down.clear());
  addEventListener('storage',e=>{if(e.key!=KEY)return;try{own=JSON.parse(e.newValue||'{}')}catch{own={}}show()})}

// ---- the list in the settings and in the pause cards (js/options.js puts it there)
export const html=()=>`<div class="keyset"><p>Click a key, then press the one you want instead. Arrows, Escape and Enter stay as they are.</p><ul>${ACTS.map(([id,n,,w])=>`<li><span>${n}${w?`<small>${w}</small>`:''}</span><button type="button" data-key="${id}" aria-label="${n}"></button></li>`).join('')}</ul><p class="keysay" role="status"></p><button type="button" data-keyreset>Back to the usual keys</button></div>`;
const LIST={'W / S':['up','down'],A:['auto'],K:['ack'],T:['pa'],X:['sand'],F:['fog'],C:['cam'],L:['lean'],V:['wide'],U:['panto'],H:['horn'],G:['gong'],R:['rain'],N:['snow'],M:['mute'],P:['pause']};
export function show(){if(typeof document=='undefined')return;for(const b of document.querySelectorAll('[data-key]')){const id=b.dataset.key,on=ask?.id==id&&ask.b==b,c=codeOf(id);b.textContent=on?'Press a key':c?nice(c):'Set';b.classList.toggle('ask',on);b.classList.toggle('own',id in own);b.classList.toggle('none',!c&&!on);b.setAttribute('aria-label',`${ACTS.find(a=>a[0]==id)[1]}: ${on?'press a key now':c?nice(c):'no key'}`)}
  for(const b of document.querySelectorAll('[data-keyreset]'))b.disabled=!changed();
  // the lists of controls say what is true now
  for(const d of document.querySelectorAll('dl.keys dt')){const k=d.dataset.was??=d.textContent,l=LIST[k];if(l)d.textContent=l.map(label).join(' / ')}}
if(typeof document!='undefined'){document.addEventListener('click',e=>{const b=e.target.closest?.('[data-key],[data-keyreset]');if(!b){if(ask){ask=null;show()}return}const say=t=>{for(const p of document.querySelectorAll('.keysay'))p.textContent=t};
  if(b.dataset.key==null){ask=null;reset();return say('The usual keys are back')}
  if(ask?.b==b){ask=null;say('');return show()}ask={id:b.dataset.key,b,done:(t,again)=>{say(t);show();if(!again)b.focus({preventScroll:true})}};say(usual[ask.id]?'':codeOf(ask.id)?'Backspace takes the key away again':'');show()});
  document.addEventListener('focusin',e=>{if(ask&&e.target!=ask.b){ask=null;show()}})}
