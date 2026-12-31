// The round speed dial and the little train on the trip card. They read the numbers the page writes into the display anyway, so every line gets them for nothing.
const $=id=>document.getElementById(id),speed=$('speed'),trip=$('trip'),TOP=55,TURN=270;
if(speed&&!speed.querySelector('svg')){
  const at=(a,r)=>{const t=(a+135)*Math.PI/180;return(67+r*Math.cos(t)).toFixed(2)+' '+(67+r*Math.sin(t)).toFixed(2)},arc=`M${at(0,58)}A58 58 0 1 1 ${at(TURN,58)}`;
  speed.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 134 134" aria-hidden="true"><path class="rim" d="${arc}"/><path class="run" d="${arc}" pathLength="100" stroke-dasharray="0 200"/><path class="cap" d="M${at(0,50)}L${at(0,43)}"/></svg>`);
  const run=speed.querySelector('.run'),cap=speed.querySelector('.cap'),part=v=>Math.min(1,Math.max(0,v/TOP));let was='';
  const turn=()=>{const v=parseFloat($('mph').textContent)||0,l=parseFloat($('lim').textContent)||0,k=v+' '+l;if(k==was)return;was=k;run.style.visibility=v?'':'hidden';run.setAttribute('stroke-dasharray',(part(v)*100).toFixed(1)+' 200');cap.style.transform=`rotate(${(part(l)*TURN).toFixed(1)}deg)`};
  new MutationObserver(turn).observe(speed,{subtree:true,childList:true,characterData:true});turn()}
if(trip&&!$('way')){
  trip.insertAdjacentHTML('beforeend','<div id="way" aria-hidden="true"><i></i><b></b></div>');const way=$('way');let name='',far=1,was=-1;
  const feet=t=>{const m=/(-?[\d.,]+)\s*(ft|mi)/.exec(t);return m?parseFloat(m[1].replace(',',''))*(m[2]=='mi'?5280:1):null};
  const go=()=>{const n=$('next').textContent+$('nextLab').textContent,d=feet($('dist').textContent);if(n!=name){name=n;far=Math.max(300,d||0)}let p;if(d==null)p=1;else{far=Math.max(far,d);p=1-Math.max(0,d)/far}p=Math.round(p*400)/400;if(p!=was)way.style.setProperty('--p',was=p)};
  new MutationObserver(go).observe(trip,{subtree:true,childList:true,characterData:true});go()}
for(const b of document.querySelectorAll('#sky [data-time]'))b.title=b.textContent;
