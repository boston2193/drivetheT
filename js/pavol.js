// The P.A. volume switch, a knob with three stops in every cab: default, loud, deafening (the user, 31 Dec). What you turn it to lasts for that ride; the next one starts
// where the settings say. Everything the train says to its passengers goes through out(): the dings, the recorded voices, the mumbling operator.
const KEY='drivet.pavol',NAME=['default','loud','deafening'],bad=()=>document.body.classList.contains('realism');
const saved=()=>{try{const v=+localStorage.getItem(KEY);return v==1||v==2?v:0}catch{return 0}};
const SAY=[['Back to what the T calls audible','The mumbling is safe again','Default: you can hear that something was said'],['Loud. The front half of the car looked up','Loud. Now they can hear that nobody knows what was said','Loud. Someone took one earbud out'],['Deafening. A dog in Quincy sat up','Deafening. The next train heard that too','Deafening. The last stop now knows the next stop','Deafening. Finally, an announcement nobody can blame on the speakers']];
const nodes=[],V=[1,1.8,.7],D=[0,.4,1.45],turn=[0,0,0];let k=saved();
const lay=()=>{for(const q of nodes){const t=q.c.currentTime;q.a.gain.setTargetAtTime(V[k],t,.02);q.b.gain.setTargetAtTime(D[k],t,.02)}};
export const PA={get k(){return k},get name(){return NAME[k]},get tip(){return'P.A. volume: '+NAME[k]},set(v){k=v;lay()},fresh(){k=saved();lay()},
  // one stop further, and after the last one back to the first
  turn(say){k=(k+1)%3;lay();const L=SAY[k];say?.(bad()?'P.A. volume: '+NAME[k]:`P.A. volume: ${NAME[k]}. ${L[turn[k]++%L.length].replace(/^(Loud|Deafening|Default)[.:] /,'').replace(/^./,m=>m.toUpperCase())}`,3000)}};
// where an announcement goes on its way to `to`: straight through, and beside it a ceiling speaker that is given more than it can take
export function out(c,to){let q=nodes.find(n=>n.c==c&&n.to==to);if(q)return q.i;const i=c.createGain(),a=c.createGain(),b=c.createGain(),d=c.createGain(),s=c.createWaveShaper(),h=c.createBiquadFilter(),p=c.createBiquadFilter();
  a.gain.value=V[k];b.gain.value=D[k];d.gain.value=5;s.curve=Float32Array.from({length:1025},(_,n)=>Math.tanh((n/512-1)*3)*.5);h.type='highpass';h.frequency.value=420;p.type='peaking';p.frequency.value=2100;p.Q.value=1.1;p.gain.value=7;
  i.connect(a).connect(to);i.connect(d).connect(s).connect(h).connect(p).connect(b).connect(to);nodes.push({c,to,i,a,b});return i}
// the choice in the settings and on the pause cards
export const html=()=>`<div class="pav"><strong>P.A. volume at the start</strong><div class="seg" role="group" aria-label="P.A. volume at the start of a ride">${NAME.map((n,i)=>`<button type="button" data-pavol="${i}">${n[0].toUpperCase()+n.slice(1)}</button>`).join('')}</div><small>Every ride begins with this. The P.A. knob in the cab changes it for that ride only.</small></div>`;
export const show=()=>{for(const b of document.querySelectorAll('[data-pavol]'))b.setAttribute('aria-pressed',+b.dataset.pavol==saved())};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-pavol]');if(!b)return;const v=+b.dataset.pavol;try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}PA.set(v);show()});
