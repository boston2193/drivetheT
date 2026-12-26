// How loud the 1500s are against another copy of the sound file, rolling and stopping, in dB. worse('/js/oldtrain.js')
const SR=44100,rms=x=>+(10*Math.log10(x.reduce((a,v)=>a+v*v,0)/x.length+1e-12)).toFixed(1);
export async function worse(url,fleet=1500){const{oldTrain}=await import(url),c=new OfflineAudioContext(1,SR*24,SR),o=oldTrain(c,c.destination);o.use(await c.decodeAudioData(await(await fetch('/sounds/real1700.wav')).arrayBuffer()));
  let v=0;const L={roll:[8,13],brake:[14.5,20]};for(let i=0;i<23.5*30;i++){const t=.05+i/30,on=t<14,a=on?(v<13?1.6:0):(v>0?-1.7:0);v=Math.max(0,v+a/30);await 0;o.tick(t,v,on?3:-3,a,fleet,1,0);o.brakes(t,v,on?3:-3,a,fleet,1)}
  const x=(await c.startRendering()).getChannelData(0),q={};for(const k in L)q[k]=rms(x.subarray(L[k][0]*SR,L[k][1]*SR));q.peak=+x.reduce((m,v)=>Math.max(m,Math.abs(v)),0).toFixed(2);q.n=o.log.filter(e=>e[1]=='shake').length;return q}
