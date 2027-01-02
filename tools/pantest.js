// At Airport the doors stay shut until the pantographs are changed over: by hand, with automatic doors, and self-driving
const wait=ms=>new Promise(r=>setTimeout(r,ms));
export async function pan(AS){const O=window.O,{D,G}=O,out=[];O.start?.();G.hold=1;G.mode='run';for(let i=0;i<60;i++)O.ride(.1);const K=O.stops.findIndex(q=>q.name=='Airport');
  for(const mode of['hand','autodoor','auto']){D.at=null;D.want=0;D.door=0;D.done=false;D.k=K-1;D.s=O.stops[K].s+(D.sf?D.sf(O.stops[K]):0);D.v=0;D.setNotch(-4);G.auto=mode=='auto';G.autoDoor=mode=='autodoor';G.panTo=G.pan=O.IN?1:0;G.chg=0;G.flip=null;const log=[];let t=0,did=false;
    for(;t<16;t+=.1){O.ride(.1);O.draw(.1);if(mode=='auto'&&!log.a&&G.chg>0){log.a=1;log.push('switched by itself at '+t.toFixed(1))}if(mode=='hand'&&Math.abs(t-2)<.06)O.act?.door();if(mode!='auto'&&!did&&t>5){did=true;log.push('before switch: door '+D.door.toFixed(2)+' want '+D.want);O.act?.panto()}if(mode=='hand'&&t>6&&!D.want&&(t*10|0)%5==0)O.act?.door();if(D.want&&!log.open){log.open=1;log.push('opens at '+t.toFixed(1)+' pan '+G.pan.toFixed(2)+' (to '+G.panTo+')')}}
    out.push(mode+': '+log.join('; ')+' | '+document.getElementById('msg').textContent)}
  return out.join('\n')}
