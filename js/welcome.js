import{PHONE}from'./phone.js';import{levels}from'./lighter.js';import{gfx,LEVELS}from'./gfx.js';import{max,setMax,onMax,fresh}from'./maxgfx.js';
// Settings: the graphics as one list, Max right under the others. It works the slider and the switch that were there before, which stay in the page unseen
{const host=document.querySelector('#setScr .gfx'),slider=document.getElementById('gfx');if(host&&slider){
  host.classList.add('listed');host.prepend(levels())}}
// The very first visit on a device: one card over the main menu with the settings that matter most, so nobody has to go and look for them. Once closed it never comes back.
// It works the same switches as Settings do; the driving help inside it is filled in by js/options.js.
const KEY='drivet.hello',has=k=>{try{return localStorage.getItem(k)!=null}catch{return true}},box=document.getElementById('hello'),menu=document.getElementById('menu'),Q=new URLSearchParams(location.search);
const known=()=>[KEY,'redline.graphics','redline.max','drivet.trip'].some(has);
if(box&&menu&&(Q.has('hello')||!known()&&!Q.has('scene')&&!Q.has('dev'))){
  const seg=box.querySelector('.seg'),note=box.querySelector('.say'),slider=document.getElementById('gfx');
  const LIST=[[-1,'Potato'],[0,'Saver'],[1,'Low'],[2,'Medium'],[3,'Full'],...(PHONE?[]:[['max','Max'],['ultra','Ultra']])],BEST=PHONE?1:2;
  seg.innerHTML=LIST.map(([k,n])=>`<button type="button" data-q="${k}">${n}</button>`).join('');
  const show=()=>{for(const b of seg.children)b.setAttribute('aria-pressed',max.ultra?b.dataset.q=='ultra':max.on?b.dataset.q=='max':+b.dataset.q===gfx.level);
    note.textContent=max.ultra?'For a gaming PC: everything from Max, plus sunbeams, dust in the headlights, real glare, clouds you can almost touch and a longer view. Still too much for an ordinary computer. If it does, or crashes, the game goes back to Max. It opens again with it when you close this card.':max.on?'Everything the game can do: real reflections, bounced light, the sharpest shadows. Only for a good computer with strong graphics. If it crashes or crawls, it turns itself off again.':LEVELS[gfx.level].note+(gfx.level==BEST?` The usual choice for a ${PHONE?'phone':'computer'}.`:'')};
  seg.addEventListener('click',e=>{const q=e.target.closest('button')?.dataset.q;if(!q)return;if(q=='max')setMax(true);else if(q=='ultra')setMax('ultra');else{if(max.on)setMax(false);slider.value=q;slider.dispatchEvent(new Event('input',{bubbles:true}));slider.dispatchEvent(new Event('change',{bubbles:true}))}show()});
  onMax(()=>show());
  const open=()=>{if(box.open||menu.hidden)return;show();box.showModal();box.scrollTop=0;box.querySelector('h2').focus();eye.disconnect()},eye=new MutationObserver(open);eye.observe(menu,{attributes:true,attributeFilter:['hidden']});open();
  box.addEventListener('close',()=>{try{localStorage.setItem(KEY,1)}catch{}{const f=document.getElementById('front');if(f){f.tabIndex=-1;f.style.outline='none';f.focus({preventScroll:true})}}if(fresh())location.reload()});
  document.getElementById('helloGo').onclick=()=>box.close()}
