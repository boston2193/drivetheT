// on a real game page: press H like a player would and see which horn answers
export async function press(snd){const w=ms=>new Promise(r=>setTimeout(r,ms)),k=(t)=>dispatchEvent(new KeyboardEvent(t,{code:'KeyH',bubbles:true})),log=[],hr=snd.hr,o=hr.blow;hr.blow=(...a)=>{const r=o(...a);log.push([a[0],!!r]);return r};
  for(let i=0;i<3;i++){k('keydown');await w(70);k('keyup');await w(90)}k('keydown');await w(500);const held=!!snd.hs;k('keyup');await w(60);hr.blow=o;return{on:snd.on,fleet:snd.fleet??snd.type,log,held,after:!!snd.hs,ctx:snd.c?.state}}
