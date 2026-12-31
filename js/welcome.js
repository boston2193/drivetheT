import{PHONE}from'./phone.js';import{gfx,LEVELS}from'./gfx.js';import{max,setMax,onMax}from'./maxgfx.js';
// Settings: the graphics as one list, Max right under the others. It works the slider and the switch that were there before, which stay in the page unseen
{const host=document.querySelector('#setScr .gfx'),slider=document.getElementById('gfx');if(host&&slider){
  const L=[[-1,'Potato','The cab and the track. For slow computers'],[0,'Saver','Simple light, easy on the battery'],[1,'Low','Soft shadows, no glow'],[2,'Medium','All the textures, sun shafts, shiny floors'],[3,'Full','Sharper, and you see further'],['max','Max',PHONE?'Not for phones: it gets hot and may well crash':'Real reflections, bounced light. Good computers only']],box=document.createElement('div');let ask=false;box.className='levels';box.setAttribute('role','group');box.setAttribute('aria-label','Graphics');host.classList.add('listed');host.prepend(box);
  box.innerHTML=L.map(([k,n,t])=>`<button type="button" data-q="${k}"><i></i><strong>${n}</strong><small>${t}</small></button>`).join('');
  const draw=()=>{for(const b of box.children){const m=b.dataset.q=='max';b.setAttribute('aria-pressed',max.on?m:+b.dataset.q===gfx.level);if(m)b.querySelector('small').textContent=ask?'Expect fans and heat. If the game crashes or crawls, this turns itself off. Press again to turn it on.':max.why=='slow'&&!max.on?'It was too much last time, so it turned itself off':max.crashed?'The game stopped while this was on, so it is off again':L.at(-1)[2]}};
  box.addEventListener('click',e=>{const q=e.target.closest('button')?.dataset.q;if(!q)return;if(q=='max'){if(max.on)return;if(!ask){ask=true;return draw()}ask=false;setMax(true)}else{ask=false;if(max.on)setMax(false);slider.value=q;slider.dispatchEvent(new Event('input',{bubbles:true}));slider.dispatchEvent(new Event('change',{bubbles:true}))}draw()});
  slider.addEventListener('input',()=>queueMicrotask(draw));onMax(()=>queueMicrotask(draw));draw()}}
// The very first visit on a device: one card over the main menu with the settings that matter most, so nobody has to go and look for them. Once closed it never comes back.
// It works the same switches as Settings do; the driving help inside it is filled in by js/options.js.
const KEY='drivet.hello',has=k=>{try{return localStorage.getItem(k)!=null}catch{return true}},box=document.getElementById('hello'),menu=document.getElementById('menu'),Q=new URLSearchParams(location.search);
const known=()=>[KEY,'redline.graphics','redline.max','drivet.trip'].some(has);
if(box&&menu&&(Q.has('hello')||!known()&&!Q.has('scene')&&!Q.has('dev'))){
  const seg=box.querySelector('.seg'),note=box.querySelector('.say'),slider=document.getElementById('gfx');
  const LIST=[[-1,'Potato'],[0,'Saver'],[1,'Low'],[2,'Medium'],[3,'Full'],...(PHONE?[]:[['max','Max']])],BEST=PHONE?1:2;
  seg.innerHTML=LIST.map(([k,n])=>`<button type="button" data-q="${k}">${n}</button>`).join('');
  const show=()=>{for(const b of seg.children)b.setAttribute('aria-pressed',max.on?b.dataset.q=='max':+b.dataset.q===gfx.level);
    note.textContent=max.on?'Everything the game can do: real reflections, bounced light, the sharpest shadows. Only for a good computer with strong graphics. If it crashes or crawls, it turns itself off again.':LEVELS[gfx.level].note+(gfx.level==BEST?` The usual choice for a ${PHONE?'phone':'computer'}.`:'')};
  seg.addEventListener('click',e=>{const q=e.target.closest('button')?.dataset.q;if(!q)return;if(q=='max')setMax(true);else{if(max.on)setMax(false);slider.value=q;slider.dispatchEvent(new Event('input',{bubbles:true}));slider.dispatchEvent(new Event('change',{bubbles:true}))}show()});
  onMax(()=>show());
  const open=()=>{if(box.open||menu.hidden)return;show();box.showModal();box.scrollTop=0;box.querySelector('h2').focus();eye.disconnect()},eye=new MutationObserver(open);eye.observe(menu,{attributes:true,attributeFilter:['hidden']});open();
  box.addEventListener('close',()=>{try{localStorage.setItem(KEY,1)}catch{}{const f=document.getElementById('front');if(f){f.tabIndex=-1;f.style.outline='none';f.focus({preventScroll:true})}}});
  document.getElementById('helloGo').onclick=()=>box.close()}
