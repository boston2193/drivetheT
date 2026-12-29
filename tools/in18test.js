// Test helper for the 1800s' doors and inside sound. On index.html?dev, nothing is heard.
const z=ms=>new Promise(r=>setTimeout(r,ms));
// slam(): when the loudest moment of the closing comes, against when the leaves meet in the game (both in seconds after the button), and how loud the car is standing and running
export async function slam(){const I=await import('/js/in1800.js'),S=await import('/js/doorsound.js'),c=new OfflineAudioContext(1,20*24000,24000),i=I.inside18(c,c.destination);for(let n=0;n<60&&!i.ready;n++)await z(100);i.door('shut',S.DELAY[1800],1);
  c.suspend(6).then(()=>{i.tick(6,0,true,1);c.resume()});c.suspend(12).then(()=>{i.tick(12,18,true,1);c.resume()});const x=(await c.startRendering()).getChannelData(0),rms=(a,b)=>{let s=0;for(let k=a*24000|0;k<b*24000;k++)s+=x[k]*x[k];return +Math.sqrt(s/((b-a)*24000)).toFixed(4)};let m=0,at=0;for(let k=0;k<5*24000;k++)if(Math.abs(x[k])>m){m=Math.abs(x[k]);at=k/24000}
  return{slam:+at.toFixed(2),peak:+m.toFixed(2),rattle:rms(at+.1,at+.6),after:rms(4,5.5),stand:rms(8,11),run:rms(14,19)}}
// travel(fleet): seconds from the button to shut, and from opening to open, in the game itself
export async function travel(f){K.choose(f);K.setFrom(0);K.start();G.autoDoor=false;K.snd.hush?.(true);const log={};let t=0,step=()=>{K.sim(1/60);K.events();K.hud();t+=1/60};while(D.door<1&&t<20)step();for(let k=0;k<1800&&(D.want||!log.t0);k++){step();D.doors(false);if(!D.want)log.t0=t}while(D.door>0&&t<90)step();log.shut=+(t-log.t0).toFixed(2);log.set=JSON.stringify([D.doorDelay,D.travel]);return log}
