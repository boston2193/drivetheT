// Records real play as an mp4 (?dev pages; click the page once first so sound is allowed). The test tab is throttled in the background, so the loop is run by hand.
// shot = {name, secs, setup, drive(t), pre: seconds to run before recording}. Saved by tools/serve.py as shots/<name>.png: rename to .mp4. No text is drawn.
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function record({name,secs,setup,drive=()=>{},pre=0,W=1920,H=1080,ends:own=null,bright=1,rate=16e6}){
  const red=!!window.K,g=red?window.G:B.G,src=(red?K.R:B.R3).domElement;if(red)K.snd.start();else await B.kit.snd.wake();const S=red?K.snd:B.kit.snd,ac=S.c;await ac.resume();if(red)g.hold=true;else g.hold3=true;
  for(let i=0;i<40&&!(red?S.hornB&&S.old:S.b&&S.hb);i++)await wait(250);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');if(bright!=1)x.filter=`brightness(${bright})`;const _=0,md=ac.createMediaStreamDestination(),ends=own?.(ac)||(red?[S.out]:S.ends);for(const e of ends)e.connect(md);
  const vt=cv.captureStream(0).getVideoTracks()[0],rec=new MediaRecorder(new MediaStream([vt,...md.stream.getAudioTracks()]),{mimeType:'video/mp4;codecs=avc1.640028,mp4a.40.2',videoBitsPerSecond:rate,audioBitsPerSecond:256000}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
  await setup();await wait(500);const mc=new MessageChannel(),turn=()=>new Promise(r=>{mc.port1.onmessage=r;mc.port2.postMessage(0)});let hud=0,t0=performance.now(),last=t0,n=0,worst=0,on=false,log=[];
  for(;;){while(performance.now()-last<32.5)await turn();const now=performance.now(),dt=Math.min(.08,(now-last)/1000);if(on)worst=Math.max(worst,now-last);last=now;let t=(now-t0)/1000-pre;if(!on&&t>=0){rec.start(500);on=true;t0=now-pre*1000}if(t>=secs)break;drive(t);
    const d=(red?K.dir:B.dir).step(dt);for(let h=d;h>1e-5;h-=.04){const q=Math.min(h,.04);red?K.tick(q):B.step(q)}if(red){if((hud-=d)<0){hud=.09;K.hud()}K.draw(d)}else B.draw(d);
    const sw=src.width,sh=src.height,w=Math.min(sw,sh*W/H),h=w*H/W;x.drawImage(src,(sw-w)/2,(sh-h)/2,w,h,0,0,W,H);if(on){vt.requestFrame();if(!(n++%30))log.push([t.toFixed(1),(red?D.s:g.s)|0,(red?D.v:g.v).toFixed(1)].join('/'))}}
  await new Promise(r=>{rec.onstop=r;rec.stop()});for(const e of ends)e.disconnect(md);vt.stop();md.stream.getTracks().forEach(q=>q.stop());md.disconnect?.();if(red)S.hush(true);const b=new Blob(ch,{type:'video/mp4'}),u=await new Promise(r=>{const q=new FileReader();q.onload=()=>r(q.result);q.readAsDataURL(b)});const p=await fetch('/shot/'+name,{method:'POST',body:u});
  return{name,fps:+(n/secs).toFixed(1),worst:worst|0,kb:b.size>>10,saved:p.status,src:[src.width,src.height],audio:ac.state,log:log.join(' ')}}
