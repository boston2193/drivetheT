// Green pages with ?dev, started one or two stops before the last one: rides itself to the last stop, does the trolley check, drives on and turns. Writes down what held it up. ends() -> report
export async function ends(maxS=500){const K=B.kit,R=K.run,D=R.D,C=R.check,G=B.G,log=[],add=(t,x)=>{if(log.at(-1)?.[1]!=x)log.push([+t.toFixed(0),x,+D.s.toFixed(0)])};let t=0,gone=0,still=0,clear=0;const href0=location.href,fd=document.getElementById('fade');if(!D.auto)R.act.auto();let n=0;
  while(t<maxS&&!gone){B.step(.05);t+=.05;if(++n%160==0)await new Promise(r=>setTimeout(r));
    if(C.mode=='ask'){add(t,'asked');C.yes();await new Promise(r=>setTimeout(r,320))}if(C.cur)C.act();
    if(C.mode=='clear'&&!clear){clear=t;add(t,'clear');await new Promise(r=>setTimeout(r,320));if(!D.auto)R.act.auto()}
    still=D.v<.05&&D.at==null?still+.05:0;if(still>6)add(t,'standing: '+(G.why||'')+' | '+(R.D.why||'')+' | block '+(D.block!=null?(D.block-D.s).toFixed(0):'-')+' solid '+(D.solid!=null&&D.solid<1e8?(D.solid-D.s).toFixed(0):'-')+' dist '+D.dist().toFixed(0));
    if(clear&&(fd?.classList.contains('on')||R.off||D.done)){add(t,'turning or done');gone=1}}
  return{end:D.stops.at(-1).name,t:+t.toFixed(0),s:+D.s.toFixed(0),at:D.at,k:D.k+'/'+(D.stops.length-1),mode:C.mode,log:log.slice(-14)}}
