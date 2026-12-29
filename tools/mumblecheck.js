// plays each stop's mumble through the train's own speaker effect and counts the bumps of loudness: one per syllable
import{Sound}from '../js/audio.js';
const N={Porter:4,Harvard:3,Central:3,Kendall:6,Charles:5,Park:4,Downtown:5,South:5,Broadway:4};// js/mumble.js: NAME, and two for "next stop"
export async function check(S=Sound,fleets=[1500,1700]){const L=[];for(const fleet of fleets)for(const k in N){const c=new OfflineAudioContext(1,44100*7,44100),me={on:true,fleet,c,vo:c.createGain(),hushed(){}};me.vo.connect(c.destination);S.prototype.mumble.call(me,k,'next','',.1);
  const d=(await c.startRendering()).getChannelData(0),w=700,e=[];for(let i=0;i+w<d.length;i+=350){let q=0;for(let j=0;j<w;j++)q+=d[i+j]**2;e.push(Math.sqrt(q/w))}
  const mx=Math.max(...e);let n=0,lo=0,hi=0,up=true;for(const v of e){if(up){hi=Math.max(hi,v);if(v<hi*.7&&hi>mx*.2){n++;up=false;lo=v}}else{lo=Math.min(lo,v);if(v>lo*1.4&&v>mx*.15){up=true;hi=v}}}L.push([fleet,k,'want '+N[k],'got '+n,'loud '+mx.toFixed(2)].join(' '))}return L}
